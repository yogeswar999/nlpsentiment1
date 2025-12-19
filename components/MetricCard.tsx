
import React from 'react';

interface MetricCardProps {
  label: string;
  value: number;
  description: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, description }) => {
  const percentage = (value * 100).toFixed(1);
  
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <div className="text-sm font-medium text-slate-500 mb-1 uppercase tracking-tight">{label}</div>
      <div className="text-2xl font-bold text-indigo-600 mb-1">{percentage}%</div>
      <div className="text-[10px] text-slate-400 leading-tight">{description}</div>
    </div>
  );
};

export default MetricCard;
