
import React from 'react';
import { NavLink } from 'react-router-dom';
import type { NavItem } from '../types';
import { LayoutDashboard, Database, BrainCircuit, BarChart3, Cloud, Cpu, ChevronsLeft, ChevronsRight, ShieldAlert } from 'lucide-react';

const navItems: NavItem[] = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Data Management', path: '/data', icon: Database },
  { name: 'Model Training', path: '/training', icon: BrainCircuit },
  { name: 'Evaluation', path: '/evaluation', icon: BarChart3 },
  { name: 'Real-time Monitoring', path: '/monitoring', icon: Cpu },
  { name: 'Deployment', path: '/deployment', icon: Cloud },
];

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  return (
    <div className={`fixed top-0 left-0 h-full bg-gray-900 border-r border-gray-700/50 transition-all duration-300 z-50 ${isOpen ? 'w-64' : 'w-16'}`}>
      <div className="flex flex-col h-full">
        <div className={`flex items-center justify-between h-16 border-b border-gray-700/50 px-4`}>
          {isOpen && <ShieldAlert className="w-8 h-8 text-cyan-400" />}
          {isOpen && <h1 className="text-xl font-bold text-gray-100">IoT Anomaly</h1>}
          <button onClick={() => setIsOpen(!isOpen)} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none">
            {isOpen ? <ChevronsLeft size={20} /> : <ChevronsRight size={20} />}
          </button>
        </div>
        <nav className="flex-1 mt-6">
          <ul>
            {navItems.map((item) => (
              <li key={item.name} className="px-4 mb-2">
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center p-2 rounded-lg transition-colors duration-200 ${
                      isActive ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:bg-gray-700 hover:text-gray-100'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  {isOpen && <span className="ml-4 font-medium">{item.name}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
};
