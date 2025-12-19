
import React from 'react';
import { SentimentType } from '../types';

interface ConfidenceBarProps {
  confidence: number;
  sentiment: SentimentType;
}

const ConfidenceBar: React.FC<ConfidenceBarProps> = ({ confidence, sentiment }) => {
  const percentage = Math.round(confidence * 100);
  
  const colors = {
    [SentimentType.POSITIVE]: 'bg-emerald-500',
    [SentimentType.NEGATIVE]: 'bg-rose-500',
    [SentimentType.NEUTRAL]: 'bg-slate-400',
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-medium text-slate-500">Confidence</span>
        <span className="text-xs font-bold text-slate-700">{percentage}%</span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-700 ease-out ${colors[sentiment]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default ConfidenceBar;
