import * as tf from '@tensorflow/tfjs';

/**
 * Normalizes a 2D tensor using Min-Max scaling.
 * @param data - The input tensor to normalize.
 * @returns An object containing the normalized tensor, min values, and max values.
 */
export const normalizeMinMax = (data: tf.Tensor2D) => {
  const min = data.min(0);
  const max = data.max(0);
  const normalizedData = data.sub(min).div(max.sub(min));
  return { normalizedData, min, max };
};

/**
 * Denormalizes a 2D tensor using the original min and max values.
 * @param data - The normalized tensor.
 * @param min - The original minimum values.
 * @param max - The original maximum values.
 * @returns The denormalized tensor.
 */
export const denormalizeMinMax = (data: tf.Tensor2D, min: tf.Tensor, max: tf.Tensor) => {
  return data.mul(max.sub(min)).add(min);
};

// Data Validation Pipeline
export function validateSensorData(data: any[]) {
  return data.filter(d => d.value !== null && d.value >= 0 && d.value <= 100);
}

// Data Encryption Function (add above or below validation)
import CryptoJS from 'crypto-js';
export function encryptData(data: any) {
  return CryptoJS.AES.encrypt(JSON.stringify(data), 'your-secret-key').toString();
}

export const createSequences = (data: tf.Tensor, labels: tf.Tensor, timeSteps: number) => {
    return tf.tidy(() => {
        const xs = [];
        const ys = [];
        const dataArray = data.arraySync() as number[][];
        const labelsArray = labels.arraySync() as number[];

        for (let i = 0; i <= dataArray.length - timeSteps; i++) {
            const sequence = dataArray.slice(i, i + timeSteps);
            const label = labelsArray[i + timeSteps - 1]; // Label corresponds to the end of the sequence
            xs.push(sequence);
            ys.push(label);
        }
        
        return {
            features: tf.tensor3d(xs),
            labels: tf.tensor1d(ys, 'int32')
        };
    });
};

/**
 * Prepares raw data for model training.
 * @param data - A 2D array of feature data.
 * @param labels - A 1D array of labels.
 * @returns An object containing processed tensors and feature names.
 */
export const processData = (data: number[][], labels: number[]) => {
    return tf.tidy(() => {
        const featuresTensor = tf.tensor2d(data);
        const labelsTensor = tf.tensor1d(labels, 'int32');
        
        const { normalizedData } = normalizeMinMax(featuresTensor);
        
        return {
            features: normalizedData,
            labels: labelsTensor
        };
    });
};

/**
 * Splits data into training and testing sets.
 * @param features - The feature tensor.
 * @param labels - The label tensor.
 * @param splitRatio - The ratio for the training set size (e.g., 0.8 for 80%).
 * @returns An object containing train and test tensors for features and labels.
 */
export const splitData = (features: tf.Tensor, labels: tf.Tensor, splitRatio: number) => {
    return tf.tidy(() => {
        const numSamples = features.shape[0];
        const numTrainSamples = Math.round(numSamples * splitRatio);

        const xTrain = features.slice([0, 0], [numTrainSamples, -1]);
        const xTest = features.slice([numTrainSamples, 0], [-1, -1]);
        const yTrain = labels.slice([0], [numTrainSamples]);
        const yTest = labels.slice([numTrainSamples], [-1]);
        
        return { xTrain, yTrain, xTest, yTest };

    });
};