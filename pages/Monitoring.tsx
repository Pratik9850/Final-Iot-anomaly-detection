
import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../components/Card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Zap, AlertCircle, Cpu, Shield } from 'lucide-react';

interface LiveData {
  time: string;
  latency: number;
  throughput: number;
  cpu: number;
}

const MAX_DATA_POINTS = 50;

export const Monitoring: React.FC = () => {
  const [liveData, setLiveData] = useState<LiveData[]>([]);
  const [isLive, setIsLive] = useState(true);

  const generateDataPoint = useCallback(() => {
    const now = new Date();
    const time = now.toLocaleTimeString();
    
    // Simulate a recurring anomaly spike
    const isAnomalySpike = now.getSeconds() % 20 > 15;
    
    const latency = 20 + Math.random() * 10 + (isAnomalySpike ? Math.random() * 30 : 0);
    const throughput = 800 + Math.random() * 100 - (isAnomalySpike ? Math.random() * 200 : 0);
    const cpu = 40 + Math.random() * 15 + (isAnomalySpike ? Math.random() * 25 : 0);
    
    return { time, latency, throughput, cpu: Math.min(100, cpu) };
  }, []);

  useEffect(() => {
    const initialData = Array.from({ length: MAX_DATA_POINTS }, (_, i) => {
        const d = new Date(Date.now() - (MAX_DATA_POINTS - i) * 2000);
        const baseLatency = 20 + Math.random() * 10;
        const baseThroughput = 800 + Math.random() * 100;
        const baseCpu = 40 + Math.random() * 15;
        return { time: d.toLocaleTimeString(), latency: baseLatency, throughput: baseThroughput, cpu: baseCpu };
    });
    setLiveData(initialData);
  }, []);

  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      setLiveData(prevData => {
        const newData = [...prevData, generateDataPoint()];
        if (newData.length > MAX_DATA_POINTS) {
          return newData.slice(newData.length - MAX_DATA_POINTS);
        }
        return newData;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isLive, generateDataPoint]);

  const lastDataPoint = liveData[liveData.length - 1] || { latency: 0, throughput: 0, cpu: 0};
  const isAnomaly = lastDataPoint.latency > 40 || lastDataPoint.throughput < 700 || lastDataPoint.cpu > 80;

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Real-time System Monitoring</h2>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsLive(!isLive)}
              className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-colors ${
                isLive
                  ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                  : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
              }`}
            >
              {isLive ? 'Pause Live Feed' : 'Resume Live Feed'}
            </button>
            <div className={`flex items-center gap-2 p-2 rounded-lg ${isLive ? 'bg-green-500/20 text-green-400' : 'bg-gray-600 text-gray-400'}`}>
                <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
                <span>{isLive ? 'LIVE' : 'PAUSED'}</span>
            </div>
          </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
            <div className="flex items-center gap-4">
                <Zap className="w-8 h-8 text-yellow-400" />
                <div>
                    <p className="text-sm text-gray-400">Latency</p>
                    <p className="text-2xl font-bold">{lastDataPoint.latency.toFixed(2)} ms</p>
                </div>
            </div>
        </Card>
        <Card>
            <div className="flex items-center gap-4">
                <Cpu className="w-8 h-8 text-cyan-400" />
                <div>
                    <p className="text-sm text-gray-400">Model CPU Usage</p>
                    <p className="text-2xl font-bold">{lastDataPoint.cpu.toFixed(2)} %</p>
                </div>
            </div>
        </Card>
        <Card>
            <div className="flex items-center gap-4">
                <Shield className="w-8 h-8 text-indigo-400" />
                <div>
                    <p className="text-sm text-gray-400">Throughput</p>
                    <p className="text-2xl font-bold">{lastDataPoint.throughput.toFixed(2)} Mbps</p>
                </div>
            </div>
        </Card>
        <Card className={isAnomaly ? 'bg-red-500/20 border-red-500/50' : ''}>
             <div className="flex items-center gap-4">
                <AlertCircle className={`w-8 h-8 ${isAnomaly ? 'text-red-400' : 'text-green-400'}`} />
                <div>
                    <p className="text-sm text-gray-400">System Status</p>
                    <p className={`text-2xl font-bold ${isAnomaly ? 'text-red-400' : 'text-green-400'}`}>{isAnomaly ? 'Anomaly Detected' : 'Normal'}</p>
                </div>
            </div>
        </Card>
      </div>

      <Card title="Live Metrics">
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={liveData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis dataKey="time" stroke="#a0aec0" fontSize={12} />
              <YAxis stroke="#a0aec0" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: '1px solid #4a5568' }} />
              <Legend />
              <Line type="monotone" dataKey="latency" name="Latency (ms)" stroke="#facc15" dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="throughput" name="Throughput (Mbps)" stroke="#818cf8" dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="cpu" name="CPU Usage (%)" stroke="#22d3ee" dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};
