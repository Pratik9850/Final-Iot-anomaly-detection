import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { ModelType } from '../types';
import { BrainCircuit, Play, Zap, FileJson } from 'lucide-react';

const modelDescriptions = {
  [ModelType.LSTM]: 'A type of Recurrent Neural Network (RNN) well-suited for sequence data, capturing temporal patterns in network traffic.',
  [ModelType.Autoencoder]: 'An unsupervised neural network that learns efficient data codings. Anomalies are detected as high reconstruction errors.',
  [ModelType.Mahalanobis]: 'An unsupervised algorithm that identifies outliers by measuring the statistical distance from the center of a distribution.',
};

export const ModelTraining: React.FC = () => {
    const [selectedModel, setSelectedModel] = useState<ModelType>(ModelType.LSTM);
    const [isTraining, setIsTraining] = useState(false);
    const [progress, setProgress] = useState(0);
    const [logs, setLogs] = useState<string[]>([]);

    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;
        if (isTraining) {
            interval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        clearInterval(interval!);
                        setIsTraining(false);
                        setLogs(prevLogs => [...prevLogs, `[INFO] Model training finished with 99.2% validation accuracy.`]);
                        return 100;
                    }
                    if(Math.random() > 0.8) {
                        setLogs(prevLogs => [...prevLogs, `[EPOCH ${Math.ceil(prev/10)}/10] Loss: ${ (1 - prev/100).toFixed(4)}`]);
                    }
                    return prev + 2;
                });
            }, 300);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isTraining]);
    
    const handleStartTraining = () => {
        setProgress(0);
        setLogs([`[INFO] Starting training for ${selectedModel} model...`, '[INFO] Preprocessing data...']);
        setIsTraining(true);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2">
                <Card title="Model Configuration">
                    <div className="space-y-6">
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-300">Select Model</label>
                            <div className="space-y-2">
                                {Object.values(ModelType).map(model => (
                                    <div
                                        key={model}
                                        onClick={() => !isTraining && setSelectedModel(model)}
                                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${selectedModel === model ? 'border-cyan-500 bg-cyan-500/10' : 'border-gray-600 hover:border-gray-500'}`}
                                    >
                                        <h4 className="font-semibold text-gray-100">{model}</h4>
                                        <p className="text-xs text-gray-400 mt-1">{modelDescriptions[model]}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-300">Learning Rate</label>
                            <select disabled={isTraining} className="w-full bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block p-2.5">
                                <option>0.001 (Default)</option>
                                <option>0.01</option>
                                <option>0.0005</option>
                            </select>
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-300">Epochs</label>
                            <input type="number" defaultValue="10" min="1" step="1" disabled={isTraining} className="w-full bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block p-2.5" />
                        </div>
                        <div className="pt-4 border-t border-gray-700/50 space-y-3">
                             <button
                                onClick={handleStartTraining}
                                disabled={isTraining}
                                className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-500 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                            >
                                <BrainCircuit size={18} /> {isTraining ? `Training ${selectedModel}...` : `Train ${selectedModel} Model`}
                            </button>
                            <div className="flex space-x-3">
                                <button disabled={isTraining} className="w-full flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"><Zap size={16}/> Quick Train</button>
                                <button disabled={isTraining} className="w-full flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"><FileJson size={16}/> Export Config</button>
                            </div>
                        </div>

                    </div>
                </Card>
            </div>
            <div className="lg:col-span-3">
                 <Card title="Training Progress">
                    <div className="space-y-4">
                        <div className="w-full bg-gray-700 rounded-full h-4">
                            <div className="bg-cyan-500 h-4 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                        </div>
                        <div className="text-center text-sm font-medium text-gray-300">{progress}% Complete</div>
                        <div className="h-96 bg-gray-900/80 border border-gray-700 rounded-lg p-4 font-mono text-xs text-gray-300 overflow-y-auto">
                           {logs.map((log, index) => (
                               <p key={index} className="whitespace-pre-wrap">{log}</p>
                           ))}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};