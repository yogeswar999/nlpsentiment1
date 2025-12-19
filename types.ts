
export enum SentimentType {
  POSITIVE = 'POSITIVE',
  NEGATIVE = 'NEGATIVE',
  NEUTRAL = 'NEUTRAL'
}

export enum AnalysisModel {
  BASELINE = 'BASELINE', // Simulated TF-IDF + Logistic Regression
  TRANSFORMER = 'TRANSFORMER' // Gemini-powered BERT/DistilBERT equivalent
}

export interface AnalysisResult {
  id: string;
  text: string;
  sentiment: SentimentType;
  confidence: number;
  model: AnalysisModel;
  timestamp: number;
  reasoning?: string;
  features?: string[]; // Extracted tokens/features
}

export interface PerformanceMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
}
