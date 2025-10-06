import * as tf from '@tensorflow/tfjs';
import { ModelType, TrainingConfig, MahalanobisDetector } from '../types';

const MODEL_DB_NAME = 'iot-anomaly-models-db';
const MODEL_STORE_NAME = 'models';

// --- Database Utilities for Model Persistence ---

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(MODEL_DB_NAME, 1);
    request.onerror = () => reject("Error opening IndexedDB.");
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      db.createObjectStore(MODEL_STORE_NAME, { keyPath: 'modelId' });
    };
  });
};

export const saveModelToDB = async (model: tf.LayersModel, modelId: string) => {
    const db = await openDB();
    const transaction = db.transaction(MODEL_STORE_NAME, 'readwrite');
    const store = transaction.objectStore(MODEL_STORE_NAME);
    
    // Use the built-in TF.js IndexedDB handler
    await model.save(`indexeddb://${modelId}`);
    
    // Store metadata
    store.put({ modelId, savedAt: new Date() });

    return new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject('Failed to save model metadata.');
    });
};


export const loadModelFromDB = async (modelId: string): Promise<tf.LayersModel> => {
    // This will throw an error if the model doesn't exist, which is desired.
    const model = await tf.loadLayersModel(`indexeddb://${modelId}`);
    return model as tf.LayersModel;
};

export const listModelsFromDB = async (): Promise<string[]> => {
    const db = await openDB();
    const transaction = db.transaction(MODEL_STORE_NAME, 'readonly');
    const store = transaction.objectStore(MODEL_STORE_NAME);
    const allKeys = store.getAllKeys();
    
    return new Promise((resolve, reject) => {
        allKeys.onsuccess = () => resolve(allKeys.result as string[]);
        allKeys.onerror = () => reject('Failed to list models.');
    });
};

export const exportModelToFile = async (model: tf.LayersModel, modelName: string) => {
    await model.save(`downloads://${modelName}`);
};


// --- Model Training Functions ---

export const trainLSTM = async (
    features: tf.Tensor, 
    labels: tf.Tensor, 
    config: TrainingConfig, 
    onLog: (log: string) => void
) => {
    const [samples, timeSteps, numFeatures] = features.shape;
    
    onLog('[INFO] Building LSTM model...');
    const model = tf.sequential();
    model.add(tf.layers.lstm({
        units: 50,
        inputShape: [timeSteps, numFeatures],
        returnSequences: true
    }));
    model.add(tf.layers.lstm({ units: 25, returnSequences: false }));
    model.add(tf.layers.dense({ units: 1, activation: 'sigmoid' }));

    model.compile({
        optimizer: tf.train.adam(config.learningRate),
        loss: 'binaryCrossentropy',
        metrics: ['accuracy']
    });
    onLog('[INFO] Model built. Starting training...');

    await model.fit(features, labels, {
        epochs: config.epochs,
        batchSize: 32,
        validationSplit: 0.2,
        callbacks: {
            onEpochEnd: (epoch, logs) => {
                const logMsg = `[EPOCH ${epoch + 1}/${config.epochs}] Loss: ${logs?.loss.toFixed(4)}, Acc: ${logs?.acc.toFixed(4)}, Val Loss: ${logs?.val_loss.toFixed(4)}, Val Acc: ${logs?.val_acc.toFixed(4)}`;
                onLog(logMsg);
            }
        }
    });
    
    onLog('[INFO] LSTM model training finished.');
    return model;
};

export const trainAutoencoder = async (
    features: tf.Tensor, 
    labels: tf.Tensor,
    config: TrainingConfig, 
    onLog: (log: string) => void
) => {
    const numFeatures = features.shape[1];
    const encodingDim = Math.max(2, Math.floor(numFeatures / 2));

    onLog('[INFO] Building Autoencoder model...');
    const model = tf.sequential();
    // Encoder
    model.add(tf.layers.dense({ units: encodingDim, activation: 'relu', inputShape: [numFeatures] }));
    // Decoder
    model.add(tf.layers.dense({ units: numFeatures, activation: 'sigmoid' }));

    model.compile({
        optimizer: tf.train.adam(config.learningRate),
        loss: 'meanSquaredError'
    });
    onLog('[INFO] Model built. Starting training...');
    
    // For autoencoders, we train only on normal data (labels === 0)
    // FIX: Replaced tf.where with a synchronous method to get indices of normal data, avoiding potential tfjs version/typing issues.
    const labelValues = labels.dataSync();
    const indices: number[] = [];
    for (let i = 0; i < labelValues.length; i++) {
        if (labelValues[i] === 0) {
            indices.push(i);
        }
    }
    const normalDataIndices = tf.tensor1d(indices, 'int32');
    const normalTensor = features.gather(normalDataIndices);


    await model.fit(normalTensor, normalTensor, {
        epochs: config.epochs,
        batchSize: 32,
        validationSplit: 0.2,
        callbacks: {
            onEpochEnd: (epoch, logs) => {
                onLog(`[EPOCH ${epoch + 1}/${config.epochs}] Loss: ${logs?.loss.toFixed(4)}, Val Loss: ${logs?.val_loss.toFixed(4)}`);
            }
        }
    });

    onLog('[INFO] Autoencoder model training finished.');
    tf.dispose([normalDataIndices, normalTensor]);
    return model;
};
// Advanced Model API Endpoint (add after last export)
export async function runAdvancedModel(input: any) {
  const response = await fetch('https://your-xgboost-model-endpoint', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return await response.json();
}

export const trainMahalanobisDetector = async (
    features: tf.Tensor,
    labels: tf.Tensor,
    onLog: (log: string) => void
): Promise<MahalanobisDetector> => {
    onLog('[INFO] Training Mahalanobis Detector...');
    return tf.tidy(() => {
        // We only use normal data (label=0) to calculate statistics
        // FIX: Replaced tf.where with a synchronous method to get indices of normal data, avoiding potential tfjs version/typing issues.
        const labelValues = labels.dataSync();
        const indices: number[] = [];
        for (let i = 0; i < labelValues.length; i++) {
            if (labelValues[i] === 0) {
                indices.push(i);
            }
        }
        const normalDataIndices = tf.tensor1d(indices, 'int32');
        const normalData = features.gather(normalDataIndices) as tf.Tensor2D;

        onLog(`[INFO] Using ${normalData.shape[0]} normal samples to calculate statistics.`);
        
        // Step 1: Calculate the mean vector
        const mean = normalData.mean(0);
        
        // Step 2: Calculate the covariance matrix
        const centeredData = normalData.sub(mean);
        const covariance = centeredData.transpose().matMul(centeredData).div(tf.scalar(normalData.shape[0]));
        
        // Step 3: Calculate the inverse of the covariance matrix
        // Adding a small identity matrix for numerical stability (regularization)
        const identity = tf.eye(covariance.shape[0]).mul(tf.scalar(1e-6));
        // FIX: tf.inv is deprecated, using tf.linalg.inv instead.
        const invCovariance = tf.linalg.inv(covariance.add(identity));

        // Step 4: Calculate Mahalanobis distance for all normal data points to find a threshold
        const diff = normalData.sub(mean);
        const distances = diff.matMul(invCovariance).mul(diff).sum(1).sqrt();
        
        // Step 5: Set threshold (e.g., mean + 3 * std_dev of distances, or a percentile)
        const meanDist = distances.mean();
        const stdDist = tf.sqrt(distances.sub(meanDist).square().mean());
        const threshold = meanDist.add(stdDist.mul(tf.scalar(3))); // 3 standard deviations
        
        onLog(`[INFO] Calculated threshold: ${threshold.dataSync()[0].toFixed(4)}`);
        onLog('[INFO] Mahalanobis Detector training finished.');

        return {
            mean: mean.clone(),
            invCovariance: invCovariance.clone(),
            threshold: threshold.dataSync()[0]
        };
    });
};