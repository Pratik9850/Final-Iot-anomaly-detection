
import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Dataset } from '../types';
import { UploadCloud, PlayCircle, Settings, FileText } from 'lucide-react';

export const DataManagement: React.FC = () => {
    const [selectedDataset, setSelectedDataset] = useState<Dataset>(Dataset.TON_IoT);
    const [fileName, setFileName] = useState<string | null>(null);
    const [isSimulating, setIsSimulating] = useState<boolean>(false);
    const [messageRate, setMessageRate] = useState<number>(100);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            setFileName(event.target.files[0].name);
        }
    };
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card title="Dataset Management">
                <div className="space-y-6">
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-300">Select Public Dataset</label>
                        <select
                            value={selectedDataset}
                            onChange={(e) => setSelectedDataset(e.target.value as Dataset)}
                            className="w-full bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block p-2.5"
                        >
                            {Object.values(Dataset).map(ds => <option key={ds} value={ds}>{ds}</option>)}
                        </select>
                        <p className="mt-2 text-xs text-gray-400">Select a pre-loaded public dataset for model training and evaluation.</p>
                    </div>
                    <div className="relative border-t border-gray-700 my-4">
                        <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 px-2 text-xs text-gray-500">OR</span>
                    </div>
                    <div>
                        <label className="block mb-2 text-sm font-medium text-gray-300">Upload Custom Dataset</label>
                        <div className="flex items-center justify-center w-full">
                            <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-700/50 hover:bg-gray-700">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <UploadCloud className="w-8 h-8 mb-3 text-gray-400" />
                                    {fileName ? (
                                        <p className="text-sm text-gray-300"><span className="font-semibold">{fileName}</span></p>
                                    ) : (
                                        <>
                                            <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                            <p className="text-xs text-gray-500">CSV, PCAP, or JSON files</p>
                                        </>
                                    )}
                                </div>
                                <input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} />
                            </label>
                        </div>
                    </div>
                     <button className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        <FileText size={18} /> Process Data
                    </button>
                </div>
            </Card>

            <Card title="MQTT Traffic Simulation">
                <div className="space-y-6">
                    <p className="text-sm text-gray-400">
                        Simulate real-time MQTT traffic to test the model's live performance. Configure the parameters below.
                    </p>
                    <div>
                        <label htmlFor="message-rate" className="block mb-2 text-sm font-medium text-gray-300">Messages per second</label>
                        <div className="flex items-center gap-4">
                            <input
                                id="message-rate"
                                type="range"
                                min="10"
                                max="1000"
                                step="10"
                                value={messageRate}
                                onChange={(e) => setMessageRate(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                                disabled={isSimulating}
                            />
                            <span className="font-mono text-cyan-400 w-16 text-center">{messageRate}</span>
                        </div>
                    </div>
                     <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-gray-300">Anomaly Injection Rate</label>
                         <span className="text-sm text-gray-400">5%</span>
                    </div>
                     <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-gray-300">Number of Simulated Devices</label>
                         <span className="text-sm text-gray-400">50</span>
                    </div>

                    <div className="pt-4 border-t border-gray-700/50 flex space-x-4">
                        <button
                            onClick={() => setIsSimulating(!isSimulating)}
                            className={`w-full flex items-center justify-center gap-2 text-white font-bold py-2 px-4 rounded-lg transition-colors ${isSimulating ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                        >
                            <PlayCircle size={18} /> {isSimulating ? 'Stop Simulation' : 'Start Simulation'}
                        </button>
                        <button className="flex-shrink-0 flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                            <Settings size={18} />
                        </button>
                    </div>
                </div>
            </Card>
        </div>
    );
};
