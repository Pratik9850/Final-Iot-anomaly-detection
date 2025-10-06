import { makePredictions } from './evaluationService';
import type { TrainedModel, ModelType } from '../types';
import * as tf from '@tensorflow/tfjs';

export interface LiveDataPoint {
  time: string;
  latency: number;
  throughput: number;
  cpu: number;
  isAnomaly: boolean;
  featureValues: number[];
}

type MessageCallback = (data: LiveDataPoint) => void;
type ErrorCallback = (error: Error) => void;
type CloseCallback = () => void;

export class MonitoringService {
  private intervalId: number | null = null;
  private onMessage: MessageCallback = () => {};
  private onError: ErrorCallback = () => {};
  private onClose: CloseCallback = () => {};
  private model: TrainedModel | null;
  private modelType: ModelType | null;
  private numFeatures: number;
  
  constructor(model: TrainedModel, modelType: ModelType, numFeatures: number) {
      this.model = model;
      this.modelType = modelType;
      this.numFeatures = numFeatures;
  }

  // Simulate WebSocket connection
  connect() {
    this.intervalId = window.setInterval(this.generateAndProcessData, 2000);
  }

  // Simulate WebSocket disconnection
  disconnect() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.onClose();
    }
  }
  
  public on(event: 'message' | 'error' | 'close', callback: MessageCallback | ErrorCallback | CloseCallback) {
    if (event === 'message') this.onMessage = callback as MessageCallback;
    if (event === 'error') this.onError = callback as ErrorCallback;
    if (event === 'close') this.onClose = callback as CloseCallback;
  }

  private generateAndProcessData = () => {
    try {
        const now = new Date();
        const time = now.toLocaleTimeString();
        
        // Simulate a recurring anomaly spike
        const shouldBeAnomaly = now.getSeconds() % 20 > 15;

        const featureValues = Array.from({ length: this.numFeatures }, () => {
            const baseValue = 50 + 30 * Math.sin(now.getTime() / 50000);
            const noise = (Math.random() - 0.5) * 5;
            let finalValue = baseValue + noise;
            if(shouldBeAnomaly) {
                finalValue += (Math.random() * 40 + 20) * (Math.random() > 0.5 ? 1 : -1);
            }
            return finalValue;
        });

        // Run inference
        let isAnomaly = false;
        if(this.model && this.modelType) {
            const dataTensor = tf.tensor2d([featureValues]);
            const prediction = makePredictions(this.model, this.modelType, dataTensor);
            isAnomaly = prediction.dataSync()[0] === 1;
            tf.dispose([dataTensor, prediction]);
        }

        const latency = 20 + Math.random() * 10 + (isAnomaly ? Math.random() * 30 : 0);
        const throughput = 800 + Math.random() * 100 - (isAnomaly ? Math.random() * 200 : 0);
        const cpu = 40 + Math.random() * 15 + (isAnomaly ? Math.random() * 25 : 0);

        const dataPoint: LiveDataPoint = {
            time,
            latency: parseFloat(latency.toFixed(2)),
            throughput: parseFloat(throughput.toFixed(2)),
            cpu: parseFloat(Math.min(100, cpu).toFixed(2)),
            isAnomaly,
            featureValues
        };

        this.onMessage(dataPoint);

    } catch (e) {
        this.onError(e as Error);
        this.disconnect();
    }
  };
}

export function notifyAdmins(anomaly: any) {
  fetch('https://your-webhook-url', {
    method: 'POST',
    body: JSON.stringify({ anomaly }),
    headers: { 'Content-Type': 'application/json' }
  });
}