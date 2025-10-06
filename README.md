
# IoT Anomaly Detection Dashboard

A comprehensive, production-ready, real-time IoT network anomaly detection dashboard. This application provides a sophisticated user interface to simulate data collection, model training, real-time monitoring, and deployment of machine learning models for identifying network anomalies, all running entirely in the browser using TensorFlow.js.

## Features

- **Real-time Dashboard**: Visualize key metrics like active devices, detected anomalies, and network throughput.
- **Data Management**: Use pre-loaded sample datasets or generate synthetic test data for experiments.
- **In-Browser Model Training**: Train three different types of anomaly detection models directly in your browser using TensorFlow.js:
    - **LSTM (Long Short-Term Memory)**: For capturing temporal patterns in time-series data.
    - **Autoencoder**: An unsupervised neural network for learning data representations and identifying anomalies via reconstruction error.
    - **Mahalanobis Detector**: A statistical model for detecting multivariate outliers.
- **Model Evaluation**: Compare model performance using standard metrics like Precision, Recall, F1-Score, and visualize confusion matrices.
- **Model Persistence**: Save trained models to your browser's IndexedDB and export them as files for later use.
- **Real-time Monitoring**: A live dashboard simulating a real-time data feed to monitor model performance, latency, and system status, complete with a mock WebSocket and alert system.
- **Deployment Blueprints**: Access a library of production-ready, static configuration files for various deployment targets, including Docker, Kubernetes, AWS SageMaker, and more.

## Architecture Overview

This project is a single-page application (SPA) built with React and TypeScript. It leverages modern web technologies to deliver a powerful ML experience without requiring a server backend.

- **Frontend**: React, TypeScript, Tailwind CSS, Recharts for charting.
- **ML Engine**: TensorFlow.js for all model training, evaluation, and inference.
- **State Management**: React Context API for global state management (e.g., sharing the trained model between pages).
- **Execution Environment**: Runs entirely in the web browser. No server-side components are needed for the core application to function.

## Getting Started

This project is designed to run in a static environment and uses an `importmap` for dependency management, so there's no build step required.

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge).
- A local web server to serve the files. The `serve` package is a simple option.

### Installation & Running

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd iot-anomaly-dashboard
    ```

2.  **Set up the API Key (Optional):**
    The application is designed to be fully functional without an API key. The original Gemini-based deployment generator has been replaced with static templates. If you wish to re-integrate any API-based services, you can do so by creating an environment configuration.

    Create a `.env` file in the root of the project (though it won't be read by the static server, this is for documenting the key). The `process.env.API_KEY` is a placeholder for environments where this variable can be injected.
    ```
    API_KEY="YOUR_GOOGLE_API_KEY"
    ```

3.  **Serve the application:**
    If you have Node.js installed, you can use `serve`:
    ```bash
    npx serve .
    ```
    This will start a local server, typically at `http://localhost:3000`.

4.  **Open in browser:**
    Navigate to the URL provided by your web server to use the application.

## Project Structure

```
/
├── public/
│   └── vite.svg        # Favicon
├── src/
│   ├── components/     # Reusable React components (Card, Sidebar, etc.)
│   ├── contexts/       # React Context for global state
│   ├── data/           # Sample datasets
│   ├── hooks/          # Custom React hooks
│   ├── pages/          # Top-level page components for each route
│   ├── services/       # Core logic (data processing, model training, etc.)
│   ├── config/         # Application configuration files (deployment templates)
│   ├── App.tsx         # Main application component with routing
│   ├── index.tsx       # Application entry point
│   └── types.ts        # TypeScript type definitions
├── .env.example        # Example environment file
├── index.html          # Main HTML file
├── metadata.json       # Application metadata
├── package.json        # Project dependencies (for reference)
├── README.md           # This file
└── tsconfig.json       # TypeScript configuration
```

## How It Works

1.  **Data Processing**: On the "Data Management" page, you can generate a dataset. This data is processed, normalized, and converted into TensorFlow.js tensors. This processed data is then stored in the global application state.

2.  **Model Training**: On the "Model Training" page, you select a model type and configure its hyperparameters. Clicking "Train" initiates the training process using TensorFlow.js, which runs on the browser's main thread (for simplicity) or in a Web Worker in more advanced setups. Training progress and logs are streamed to the UI.

3.  **Evaluation**: Once a model is trained, the "Evaluation" page becomes active. It uses the trained model to make predictions on a test set and calculates performance metrics, which are then visualized.

4.  **Monitoring**: The "Monitoring" page simulates a live stream of data, runs inference with the trained model in real-time, and updates charts to show performance. An alert system flags potential anomalies based on model output and system metrics.
