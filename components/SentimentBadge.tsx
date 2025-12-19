
import React from 'react';
import { SentimentType } from '../types';

interface SentimentBadgeProps {
  sentiment: SentimentType;
  size?: 'sm' | 'md' | 'lg';
}

const SentimentBadge: React.FC<SentimentBadgeProps> = ({ sentiment, size = 'md' }) => {
  const styles = {
    [SentimentType.POSITIVE]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    [SentimentType.NEGATIVE]: 'bg-rose-100 text-rose-700 border-rose-200',
    [SentimentType.NEUTRAL]: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const textStyles = {
    sm: 'text-[10px] px-1.5 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-4 py-1.5',
  };

  return (
    <span className={`inline-flex items-center font-bold uppercase tracking-wider border rounded-full ${styles[sentiment]} ${textStyles[size]}`}>
      {sentiment}
    </span>
  );
};

export default SentimentBadge;
