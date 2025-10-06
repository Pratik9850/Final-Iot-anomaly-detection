
import React from 'react';
import type { MetricCardData } from '../types';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card } from './Card';

interface MetricCardProps {
  data: MetricCardData;
}

export const MetricCard: React.FC<MetricCardProps> = ({ data }) => {
  const { title, value, change, changeType, icon: Icon } = data;
  const isIncrease = changeType === 'increase';

  return (
    <Card className="flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <span className="text-sm font-medium text-gray-400">{title}</span>
        <Icon className="w-6 h-6 text-gray-500" />
      </div>
      <div>
        <p className="text-3xl font-bold text-gray-50 mt-2">{value}</p>
        <div className="flex items-center mt-1 text-sm">
          <span className={`flex items-center ${isIncrease ? 'text-green-400' : 'text-red-400'}`}>
            {isIncrease ? <ArrowUpRight size={16} className="mr-1" /> : <ArrowDownRight size={16} className="mr-1" />}
            {change}
          </span>
          <span className="text-gray-400 ml-2">vs last 24h</span>
        </div>
      </div>
    </Card>
  );
};
