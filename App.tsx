
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { DataManagement } from './pages/DataManagement';
import { ModelTraining } from './pages/ModelTraining';
import { Evaluation } from './pages/Evaluation';
import { Deployment } from './pages/Deployment';
import { Monitoring } from './pages/Monitoring';
import { ToastContainer } from './components/Toast';

const App: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <HashRouter>
      <div className="flex h-screen bg-gray-900 text-gray-100">
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
        <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
          <Header />
          <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/data" element={<DataManagement />} />
              <Route path="/training" element={<ModelTraining />} />
              <Route path="/evaluation" element={<Evaluation />} />
              <Route path="/monitoring" element={<Monitoring />} />
              <Route path="/deployment" element={<Deployment />} />
            </Routes>
          </main>
        </div>
        <ToastContainer />
      </div>
    </HashRouter>
  );
};

export default App;
