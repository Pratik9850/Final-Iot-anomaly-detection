import React from 'react';
import { Card } from '../components/Card';
import { MetricCard } from '../components/MetricCard';
import type { MetricCardData, Anomaly, TrafficDataPoint } from '../types';
import { Wifi, AlertTriangle, ShieldCheck, Cpu } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Plotly from 'plotly.js-dist-min';

const metricData: MetricCardData[] = [
  { title: 'Active Devices', value: '1,428', change: '2.1%', changeType: 'increase', icon: Wifi },
  { title: 'Anomalies Detected (24h)', value: '73', change: '15.3%', changeType: 'increase', icon: AlertTriangle },
  { title: 'Model Accuracy', value: '99.2%', change: '0.1%', changeType: 'decrease', icon: ShieldCheck },
  { title: 'Avg. Packet Throughput', value: '1.2 Gbps', change: '5.8%', changeType: 'increase', icon: Cpu },
];

const generateTrafficData = (): TrafficDataPoint[] => {
    const data: TrafficDataPoint[] = [];
    for (let i = 23; i >= 0; i--) {
        const hour = `${(24 - i).toString().padStart(2, '0')}:00`;
        const normal = Math.floor(Math.random() * (1000 - 500 + 1) + 500) + Math.sin(i / 3) * 200;
        const anomalies = Math.floor(Math.random() * (i > 18 && i < 22 ? 80 : 20));
        data.push({ time: hour, normal: Math.max(0, Math.round(normal)), anomalies });
    }
    return data;
};
function renderTrendGraph(data: any) {
  Plotly.newPlot('graphDiv', [{
    x: data.map((d: any) => d.timestamp), 
    y: data.map((d: any) => d.anomalyScore),
    mode: 'lines+markers', type: 'scatter', name: 'Anomaly Score'
  }], { title: { text: 'Anomaly Scores Over Time' } });
}
// Call renderTrendGraph when your data is ready.

const recentAnomalies: Anomaly[] = [
  { id: 'ANM-001', timestamp: '2 mins ago', severity: 'Critical', type: 'DDoS Attempt', sourceIp: '192.168.1.105', details: 'Unusual volume of inbound traffic.' },
  { id: 'ANM-002', timestamp: '5 mins ago', severity: 'High', type: 'Port Scan', sourceIp: '10.0.0.23', details: 'Sequential port probing detected.' },
  { id: 'ANM-003', timestamp: '12 mins ago', severity: 'Medium', type: 'Malware Signature', sourceIp: '192.168.2.40', details: 'Known malware signature detected in packet.' },
  { id: 'ANM-004', timestamp: '28 mins ago', severity: 'Low', type: 'Unusual Protocol', sourceIp: '172.16.0.15', details: 'Non-standard protocol usage from IoT device.' },
];

const severityColorMap = {
  Critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  High: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Low: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
};

export const Dashboard: React.FC = () => {
    const trafficData = generateTrafficData();
    return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metricData.map((data) => <MetricCard key={data.title} data={data} />)}
        </div>

        <Card title="Network Traffic Overview (Last 24 Hours)">
             <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trafficData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorNormal" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorAnomalies" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#f87171" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                        <XAxis dataKey="time" stroke="#a0aec0" fontSize={12} />
                        <YAxis stroke="#a0aec0" fontSize={12} />
                        <Tooltip contentStyle={{ backgroundColor: '#1a202c', border: '1px solid #4a5568' }} />
                        <Legend />
                        <Area type="monotone" dataKey="normal" stroke="#22d3ee" fillOpacity={1} fill="url(#colorNormal)" name="Normal Traffic" />
                        <Area type="monotone" dataKey="anomalies" stroke="#f87171" fillOpacity={1} fill="url(#colorAnomalies)" name="Anomalies" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Card>

        <Card title="Recent Anomalies">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-700/30">
                        <tr>
                            <th scope="col" className="px-4 py-3">Timestamp</th>
                            <th scope="col" className="px-4 py-3">Severity</th>
                            <th scope="col" className="px-4 py-3">Type</th>
                            <th scope="col" className="px-4 py-3">Source IP</th>
                            <th scope="col" className="px-4 py-3">Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recentAnomalies.map(anomaly => (
                            <tr key={anomaly.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                                <td className="px-4 py-3">{anomaly.timestamp}</td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${severityColorMap[anomaly.severity]}`}>{anomaly.severity}</span>
                                </td>
                                <td className="px-4 py-3">{anomaly.type}</td>
                                <td className="px-4 py-3 font-mono">{anomaly.sourceIp}</td>
                                <td className="px-4 py-3">{anomaly.details}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    </div>
    );
};