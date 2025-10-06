import * as tf from '@tensorflow/tfjs';
import { ModelType, TrainedModel, MahalanobisDetector } from '../types';

/**
 * Makes predictions with a trained model.
 * @param model - The trained model (tf.LayersModel or MahalanobisDetector).
 * @param modelType - The type of the model.
 * @param testData - The input data for prediction.
 * @returns A tensor of predicted labels (0 or 1).
 */
export const makePredictions = (model: TrainedModel, modelType: ModelType, testData: tf.Tensor): tf.Tensor1D => {
    return tf.tidy(() => {
        if (modelType === ModelType.LSTM || modelType === ModelType.Autoencoder) {
            const tfModel = model as tf.LayersModel;
            if (modelType === ModelType.LSTM) {
                // For LSTM, predictions are straightforward classification
                const predictions = tfModel.predict(testData) as tf.Tensor;
                // FIX: Replaced reshape([-1]) with flatten() to ensure a Tensor1D return type and fix type error.
                return predictions.greater(0.5).asType('int32').flatten();
            } else {
                // For Autoencoder, anomaly is based on reconstruction error
                const predictions = tfModel.predict(testData) as tf.Tensor;
                const mse = tf.mean(tf.square(testData.sub(predictions)), 1);
                
                // Determine threshold (e.g., 95th percentile of errors on normal data)
                // In a real scenario, this threshold would be determined on a validation set.
                // Here we use a heuristic.
                const mseValues = mse.dataSync();
                const sortedMse = Array.from(mseValues).sort((a, b) => a - b);
                const threshold = sortedMse[Math.floor(sortedMse.length * 0.95)];
                return mse.greater(threshold).asType('int32');
            }
        } else if (modelType === ModelType.Mahalanobis) {
            const detector = model as MahalanobisDetector;
            const diff = (testData as tf.Tensor2D).sub(detector.mean);
            const distances = diff.matMul(detector.invCovariance).mul(diff).sum(1).sqrt();
            return distances.greater(detector.threshold).asType('int32');
        }
        return tf.tensor1d([], 'int32'); // Should not be reached
    });
};


/**
 * Calculates a 2x2 confusion matrix.
 * @param trueLabels - A 1D tensor of true labels.
 * @param predLabels - A 1D tensor of predicted labels.
 * @returns A 2x2 tensor representing the confusion matrix [[TN, FP], [FN, TP]].
 */
export const calculateConfusionMatrix = async (trueLabels: tf.Tensor1D, predLabels: tf.Tensor1D): Promise<tf.Tensor2D> => {
    const confusionMatrix = await tf.math.confusionMatrix(trueLabels, predLabels, 2);
    return confusionMatrix;
};

/**
 * Calculates precision, recall, and F1-score from a confusion matrix.
 * @param confusionMatrix - A 2x2 confusion matrix tensor [[TN, FP], [FN, TP]].
 * @returns An object with precision, recall, and F1-score.
 */
export const calculateMetrics = (confusionMatrix: tf.Tensor2D) => {
    const matrix = confusionMatrix.arraySync();
    const tn = matrix[0][0]; // True Negatives
    const fp = matrix[0][1]; // False Positives
    const fn = matrix[1][0]; // False Negatives
    const tp = matrix[1][1]; // True Positives

    const precision = tp / (tp + fp) || 0;
    const recall = tp / (tp + fn) || 0;
    const f1 = 2 * (precision * recall) / (precision + recall) || 0;

    return {
        precision: parseFloat(precision.toFixed(3)),
        recall: parseFloat(recall.toFixed(3)),
        f1Score: parseFloat(f1.toFixed(3)),
    };
};