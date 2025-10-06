import React from 'react';
import { Card } from '../components/Card';
import { ModelType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const comparisonData = [
  { name: 'Precision', [ModelType.LSTM]: 0.98, [ModelType.Autoencoder]: 0.95, [ModelType.Mahalanobis]: 0.92 },
  { name: 'Recall', [ModelType.LSTM]: 0.96, [ModelType.Autoencoder]: 0.97, [ModelType.Mahalanobis]: 0.94 },
  { name: 'F1-Score', [ModelType.LSTM]: 0.97, [ModelType.Autoencoder]: 0.96, [ModelType.Mahalanobis]: 0.93 },
  { name: 'ROC-AUC', [ModelType.LSTM]: 0.99, [ModelType.Autoencoder]: 0.98, [ModelType.Mahalanobis]: 0.95 },
];

const confusionMatrixData = {
  [ModelType.LSTM]: [[10245, 55], [45, 850]],
  [ModelType.Autoencoder]: [[10200, 100], [30, 865]],
  [ModelType.Mahalanobis]: [[10150, 150], [60, 835]],
};

const ConfusionMatrix: React.FC<{ data: number[][] }> = ({ data }) => (
  <div className="flex flex-col items-center">
    <div className="flex items-center">
      <div className="transform -rotate-90 whitespace-nowrap text-sm text-gray-400">Predicted Class</div>
      <div className="flex flex-col">
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="p-4 bg-gray-700 rounded font-semibold">Normal</div>
          <div className="p-4 bg-gray-700 rounded font-semibold">Anomaly</div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center mt-2">
          <div className="p-6 bg-green-500/20 text-green-300 rounded text-xl font-bold">{data[0][0]}</div>
          <div className="p-6 bg-red-500/20 text-red-300 rounded text-xl font-bold">{data[0][1]}</div>
          <div className="p-6 bg-orange-500/20 text-orange-300 rounded text-xl font-bold">{data[1][0]}</div>
          <div className="p-6 bg-green-500/20 text-green-300 rounded text-xl font-bold">{data[1][1]}</div>
        </div>
      </div>
      <div className="flex flex-col ml-4 text-sm text-gray-400 space-y-16">
        <span>Normal</span>
        <span>Anomaly</span>
      </div>
    </div>
    <div className="mt-2 text-sm text-gray-400">Actual Class</div>
  </div>
);


export const Evaluation: React.FC = () => {
    return (
        <div className="space-y-8">
            <Card title="Model Performance Comparison">
                <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={comparisonData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                            <XAxis dataKey="name" stroke="#a0aec0" />
                            <YAxis stroke="#a0aec0" />
                            <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: '1px solid #4a5568' }} />
                            <Legend />
                            <Bar dataKey={ModelType.LSTM} fill="#22d3ee" />
                            <Bar dataKey={ModelType.Autoencoder} fill="#818cf8" />
                            <Bar dataKey={ModelType.Mahalanobis} fill="#f472b6" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {Object.values(ModelType).map(model => (
                     <Card key={model} title={`Confusion Matrix: ${model}`}>
                         <ConfusionMatrix data={confusionMatrixData[model]} />
                     </Card>
                ))}
            </div>
        </div>
    );
};