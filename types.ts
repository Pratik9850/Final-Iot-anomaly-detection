
import React from 'react';
import * as tf from '@tensorflow/tfjs';

export interface NavItem {
  name: string;
  path: string;
  // FIX: Added React import to define JSX.Element
  icon: (props: React.SVGProps<SVGSVGElement>) => JSX.Element;
}

export interface MetricCardData {
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease';
  // FIX: Added React import to define JSX.Element
  icon: (props: React.SVGProps<SVGSVGElement>) => JSX.Element;
}

export interface Anomaly {
  id: string;
  timestamp: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  type: string;
  sourceIp: string;
  details: string;
}

export interface TrafficDataPoint {
  time: string;
  normal: number;
  anomalies: number;
}

export enum ModelType {
  LSTM = 'LSTM',
  Autoencoder = 'Autoencoder',
  Mahalanobis = 'Mahalanobis Detector'
}

export interface TrainingConfig {
    modelType: ModelType;
    learningRate: number;
    epochs: number;
}

export interface MahalanobisDetector {
    mean: tf.Tensor;
    invCovariance: tf.Tensor;
    threshold: number;
}

export type TrainedModel = tf.LayersModel | MahalanobisDetector;

export enum Dataset {
    TON_IoT = 'TON_IoT',
    UNSW_NB15 = 'UNSW-NB15',
    IoT_23 = 'IoT-23',
    Generated = 'Generated Test Data'
}

export enum DeploymentTarget {
    Edge_TF_Lite = "Edge (TensorFlow Lite)",
    Edge_ONNX = "Edge (ONNX)",
    Cloud_AWS = "Cloud (AWS SageMaker)",
    Cloud_GCP = "Cloud (GCP AI Platform)",
    Container_Docker = "Container (Docker)",
    Container_K8s = "Container (Kubernetes)"
}

export type Toast = {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
};

export interface AppState {
  isDataProcessed: boolean;
  processedData: {
    features: tf.Tensor;
    labels: tf.Tensor;
    featureNames: string[];
  } | null;
  isModelTrained: boolean;
  trainedModel: TrainedModel | null;
  modelType: ModelType | null;
  toasts: Toast[];
}

export interface AppContextType extends AppState {
  setData: (data: AppState['processedData']) => void;
  setModel: (model: TrainedModel | null, type: ModelType | null) => void;
  addToast: (message: string, type: Toast['type']) => void;
  removeToast: (id: number) => void;
}