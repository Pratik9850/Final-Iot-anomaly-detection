
import * as tf from '@tensorflow/tfjs';

// A small, inline sample dataset for demonstration
export const sampleIoTData = {
    featureNames: ['temperature', 'humidity', 'pressure', 'vibration'],
    data: [
        // Normal data
        [25.1, 60.2, 1012.5, 0.01], [25.0, 60.5, 1012.6, 0.012], [25.2, 60.3, 1012.4, 0.011],
        [24.9, 60.8, 1012.7, 0.009], [25.3, 60.1, 1012.5, 0.013], [25.1, 60.4, 1012.6, 0.01],
        // Anomalous data
        [35.8, 45.1, 1012.5, 0.54], // High temp, high vibration
        [25.0, 60.3, 980.0, 0.01], // Low pressure
        [25.2, 85.9, 1012.4, 0.011], // High humidity
        [15.2, 60.1, 1012.7, 0.88], // Low temp, high vibration
    ],
    labels: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1], // 0 for normal, 1 for anomaly
};

/**
 * Generates synthetic time-series data for IoT anomaly detection.
 * @param numSamples - The total number of data points to generate.
 * @param numFeatures - The number of sensor readings per data point.
 * @param anomalyRate - The approximate percentage of anomalies to inject.
 * @returns An object with features, labels, and feature names.
 */
export const generateTestData = (numSamples = 1000, numFeatures = 5, anomalyRate = 0.05) => {
    const featureNames = Array.from({ length: numFeatures }, (_, i) => `sensor_${i + 1}`);
    const data = [];
    const labels = [];

    for (let i = 0; i < numSamples; i++) {
        const isAnomaly = Math.random() < anomalyRate;
        const features = [];
        for (let j = 0; j < numFeatures; j++) {
            // Base cyclical pattern
            let value = 50 + 30 * Math.sin((i / 50) * Math.PI + j * Math.PI);
            // Add some noise
            value += (Math.random() - 0.5) * 5;

            if (isAnomaly) {
                // Inject a significant deviation for the anomaly
                const anomalyMagnitude = (Math.random() * 40 + 20) * (Math.random() > 0.5 ? 1 : -1);
                value += anomalyMagnitude;
            }
            features.push(parseFloat(value.toFixed(3)));
        }
        data.push(features);
        labels.push(isAnomaly ? 1 : 0);
    }

    return {
        featureNames,
        data,
        labels,
    };
};
