
import { DeploymentTarget } from '../types';

type Templates = Record<string, string>;

export const deploymentTemplates: Record<DeploymentTarget, Templates> = {
  [DeploymentTarget.Container_Docker]: {
    'Dockerfile': `
# Use an official Python runtime as a parent image
FROM python:3.9-slim

# Set the working directory in the container
WORKDIR /app

# Copy the current directory contents into the container at /app
COPY . /app

# Install any needed packages specified in requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Make port 80 available to the world outside this container
EXPOSE 80

# Define environment variable
ENV NAME World

# Run app.py when the container launches
CMD ["python", "app.py"]
`,
    'docker-compose.yml': `
version: '3.8'

services:
  web:
    build: .
    ports:
      - "8000:80"
    volumes:
      - .:/app
    environment:
      - FLASK_ENV=production
`,
    'requirements.txt': `
flask
numpy
tensorflowjs
`,
    'app.py': `
from flask import Flask, request, jsonify
import numpy as np
# In a real scenario, you would load your trained model here
# Example: import tensorflow as tf
# model = tf.keras.models.load_model('my_model.h5')

app = Flask(__name__)

@app.route('/')
def home():
    return "ML Inference Server is running!"

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json(force=True)
    # Preprocess the data to match model input
    # features = np.array(data['features'])
    # prediction = model.predict(features)
    # For demonstration purposes:
    prediction = [np.random.rand()]
    
    return jsonify({'prediction': prediction[0]})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=80)
`
  },
  [DeploymentTarget.Container_K8s]: {
    'deployment.yaml': `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ml-inference-deployment
  labels:
    app: ml-inference
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ml-inference
  template:
    metadata:
      labels:
        app: ml-inference
    spec:
      containers:
      - name: ml-inference-container
        image: your-repo/ml-inference-image:latest # Replace with your container image
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
`,
    'service.yaml': `
apiVersion: v1
kind: Service
metadata:
  name: ml-inference-service
spec:
  selector:
    app: ml-inference
  ports:
    - protocol: TCP
      port: 80
      targetPort: 80
  type: LoadBalancer # Or ClusterIP for internal traffic
`,
    'hpa.yaml': `
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ml-inference-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ml-inference-deployment
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 80
`
  },
  [DeploymentTarget.Edge_TF_Lite]: {
    'convert_to_tflite.py': `
import tensorflow as tf

# Load the trained Keras model
# This could be a .h5 file or a SavedModel directory
try:
    model = tf.keras.models.load_model('path/to/your/model.h5')
    print("Successfully loaded Keras model.")
except Exception as e:
    print(f"Error loading model: {e}")
    # Create a dummy model for demonstration if loading fails
    model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(10,)),
        tf.keras.layers.Dense(5, activation='relu'),
        tf.keras.layers.Dense(1, activation='sigmoid')
    ])
    print("Created a dummy model for conversion demonstration.")


# Create a TFLiteConverter object from the Keras model
converter = tf.lite.TFLiteConverter.from_keras_model(model)

# Optional: Apply optimizations (e.g., quantization)
# converter.optimizations = [tf.lite.Optimize.DEFAULT]

# Convert the model
tflite_model = converter.convert()

# Save the converted model to a .tflite file
with open('model.tflite', 'wb') as f:
    f.write(tflite_model)

print("Model successfully converted and saved as model.tflite")
`
  },
  [DeploymentTarget.Edge_ONNX]: {
    'convert_to_onnx.py': `
import torch
import torch.nn as nn

# 1. Define or load your PyTorch model
# For demonstration, we define a simple model
class SimpleModel(nn.Module):
    def __init__(self):
        super(SimpleModel, self).__init__()
        self.linear = nn.Linear(10, 1)

    def forward(self, x):
        return self.linear(x)

model = SimpleModel()
model.eval() # Set model to evaluation mode

# 2. Create a dummy input tensor with the correct shape
# The batch size can be dynamic
dummy_input = torch.randn(1, 10)

# 3. Specify input and output names for clarity
input_names = [ "input" ]
output_names = [ "output" ]

# 4. Export the model to ONNX format
torch.onnx.export(model, 
                  dummy_input, 
                  "model.onnx", 
                  verbose=True, 
                  input_names=input_names, 
                  output_names=output_names,
                  dynamic_axes={'input' : {0 : 'batch_size'},    # variable length axes
                                'output' : {0 : 'batch_size'}})

print("Model successfully converted and saved as model.onnx")
`
  },
  [DeploymentTarget.Cloud_AWS]: {
    'main.py': `
import os
import joblib
import json
import numpy as np

# Called when the container is loaded
def model_fn(model_dir):
    """
    Loads the model from the model_dir.
    """
    model_path = os.path.join(model_dir, "model.joblib")
    model = joblib.load(model_path)
    return model

# Called for inference
def input_fn(request_body, request_content_type):
    """
    Deserializes the prediction input.
    """
    if request_content_type == 'application/json':
        input_data = json.loads(request_body)
        return np.array(input_data['features'])
    raise ValueError(f"Unsupported content type: {request_content_type}")

def predict_fn(input_data, model):
    """
    Generates predictions from the input data.
    """
    prediction = model.predict(input_data)
    return prediction

def output_fn(prediction, response_content_type):
    """
    Serializes the prediction result.
    """
    if response_content_type == 'application/json':
        return json.dumps({'prediction': prediction.tolist()})
    raise ValueError(f"Unsupported content type: {response_content_type}")
`
  },
  [DeploymentTarget.Cloud_GCP]: {
    'main.py': `
import os
import joblib
from google.cloud import storage

class MyPredictor(object):
    def __init__(self, model):
        self._model = model

    def predict(self, instances, **kwargs):
        """
        Perform prediction.
        Instances is a list of prediction input instances.
        """
        inputs = np.asarray(instances)
        outputs = self._model.predict(inputs)
        return outputs.tolist()

    @classmethod
    def from_path(cls, model_dir):
        """
        Creates an instance of MyPredictor.
        This method is used by AI Platform Prediction to load the model.
        """
        model_path = os.path.join(model_dir, 'model.joblib')
        
        # In a real scenario, you might download the model from GCS
        # client = storage.Client()
        # bucket = client.get_bucket('your-bucket-name')
        # blob = bucket.blob(model_path)
        # blob.download_to_filename('local_model.joblib')
        # model = joblib.load('local_model.joblib')
        
        model = joblib.load(model_path)
        return cls(model)
`
  }
};
