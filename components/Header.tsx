
import React from 'react';
import { Bell, User, Settings } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="flex-shrink-0 h-16 bg-gray-900/50 backdrop-blur-sm border-b border-gray-700/50 flex items-center justify-end px-6 lg:px-8">
      <div className="flex items-center space-x-4">
        <button className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white">
          <Bell size={20} />
        </button>
        <button className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white">
          <Settings size={20} />
        </button>
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
             <User size={20} className="text-gray-300" />
          </div>
          <span className="text-sm font-medium text-gray-300">Admin User</span>
        </div>
      </div>
    </header>
  );
};
