
import React, { useState } from 'react';
import { Card } from '../components/Card';
import { CodeBlock } from '../components/CodeBlock';
import { DeploymentTarget } from '../types';
import { deploymentTemplates } from '../config/deploymentTemplates';

const languageMap: Record<DeploymentTarget, string> = {
    [DeploymentTarget.Edge_TF_Lite]: 'python',
    [DeploymentTarget.Edge_ONNX]: 'python',
    [DeploymentTarget.Cloud_AWS]: 'python',
    [DeploymentTarget.Cloud_GCP]: 'python',
    [DeploymentTarget.Container_Docker]: 'dockerfile',
    [DeploymentTarget.Container_K8s]: 'yaml'
};

export const Deployment: React.FC = () => {
    const [selectedTarget, setSelectedTarget] = useState<DeploymentTarget>(DeploymentTarget.Container_Docker);
    const [activeTab, setActiveTab] = useState<string>(Object.keys(deploymentTemplates[selectedTarget])[0]);

    const handleTargetChange = (target: DeploymentTarget) => {
        setSelectedTarget(target);
        setActiveTab(Object.keys(deploymentTemplates[target])[0]);
    };
    
    const templates = deploymentTemplates[selectedTarget];
    const fileNames = Object.keys(templates);

    return (
        <div className="space-y-8">
            <Card title="Deployment Blueprints">
                <div className="flex flex-col">
                    <label htmlFor="deployment-target" className="block mb-2 text-sm font-medium text-gray-300">Select Deployment Target</label>
                    <select
                        id="deployment-target"
                        value={selectedTarget}
                        onChange={(e) => handleTargetChange(e.target.value as DeploymentTarget)}
                        className="w-full bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block p-2.5"
                    >
                        {Object.values(DeploymentTarget).map(target => (
                            <option key={target} value={target}>{target}</option>
                        ))}
                    </select>
                    <p className="mt-2 text-xs text-gray-400">
                        Select a target platform to view the corresponding production-ready deployment scripts and configuration files.
                    </p>
                </div>
            </Card>

            <Card>
                <div className="border-b border-gray-700">
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        {fileNames.map((fileName) => (
                            <button
                                key={fileName}
                                onClick={() => setActiveTab(fileName)}
                                className={`${
                                    activeTab === fileName
                                        ? 'border-cyan-500 text-cyan-400'
                                        : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                            >
                                {fileName}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="mt-6">
                    <CodeBlock code={templates[activeTab]} language={languageMap[selectedTarget]} />
                </div>
            </Card>
        </div>
    );
};
