
import React, { useState, useCallback, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { SentimentType, AnalysisModel, AnalysisResult } from './types';
import { ICONS, BASELINE_METRICS, ADVANCED_METRICS } from './constants';
import { analyzeSentiment, batchAnalyze } from './services/geminiService';
import SentimentBadge from './components/SentimentBadge';
import ConfidenceBar from './components/ConfidenceBar';
import MetricCard from './components/MetricCard';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [modelType, setModelType] = useState<AnalysisModel>(AnalysisModel.TRANSFORMER);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeSentiment(inputText, modelType);
      setHistory(prev => [result, ...prev]);
      setInputText('');
    } catch (err) {
      console.error(err);
      setError('Analysis failed. Check your API key or connection.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').filter(l => l.trim().length > 5);
      
      if (lines.length === 0) {
        setError("File seems empty or formatted incorrectly.");
        return;
      }

      setIsAnalyzing(true);
      try {
        const results = await batchAnalyze(lines.slice(0, 10), modelType); // Limit to 10 for demo speed
        setHistory(prev => [...results, ...prev]);
      } catch (err) {
        setError("Batch analysis failed.");
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsText(file);
  };

  const clearHistory = () => setHistory([]);

  // Data for visualisations
  const sentimentDistribution = useMemo(() => {
    const counts = history.reduce((acc, curr) => {
      acc[curr.sentiment]++;
      return acc;
    }, { [SentimentType.POSITIVE]: 0, [SentimentType.NEGATIVE]: 0, [SentimentType.NEUTRAL]: 0 });

    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [history]);

  const COLORS = {
    [SentimentType.POSITIVE]: '#10b981',
    [SentimentType.NEGATIVE]: '#f43f5e',
    [SentimentType.NEUTRAL]: '#94a3b8',
  };

  const activeMetrics = modelType === AnalysisModel.BASELINE ? BASELINE_METRICS : ADVANCED_METRICS;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-indigo-200 shadow-lg">
              {ICONS.SPARKLE}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">SentiMind AI</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">Sentiment Intelligence Hub</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button 
                onClick={() => setModelType(AnalysisModel.BASELINE)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${modelType === AnalysisModel.BASELINE ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Baseline (TF-IDF)
              </button>
              <button 
                onClick={() => setModelType(AnalysisModel.TRANSFORMER)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${modelType === AnalysisModel.TRANSFORMER ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Advanced (Transformer)
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Input & Results */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Input Section */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                {ICONS.SEARCH} Analyze Context
              </h2>
              <label className="cursor-pointer group flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-indigo-600">
                {ICONS.UPLOAD}
                <span>Batch Process (.csv/.txt)</span>
                <input type="file" className="hidden" accept=".txt,.csv" onChange={handleBatchUpload} />
              </label>
            </div>
            
            <div className="relative">
              <textarea 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter a product review or tweet to analyze sentiment..."
                className="w-full h-32 p-4 text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none resize-none placeholder:text-slate-400"
              />
              <button 
                onClick={handleAnalyze}
                disabled={isAnalyzing || !inputText.trim()}
                className="absolute bottom-4 right-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-6 py-2 rounded-lg font-bold text-sm shadow-lg shadow-indigo-100 transition-all flex items-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>Analyze Text</>
                )}
              </button>
            </div>
            {error && <p className="text-rose-500 text-xs font-medium">{error}</p>}
          </section>

          {/* Performance Dashboard */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              {ICONS.CHART} Model Benchmarks ({modelType === AnalysisModel.BASELINE ? 'Baseline' : 'Transformer'})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <MetricCard label="Accuracy" value={activeMetrics.accuracy} description="Total correct predictions / Total samples" />
              <MetricCard label="Precision" value={activeMetrics.precision} description="Quality of positive predictions" />
              <MetricCard label="Recall" value={activeMetrics.recall} description="Ability to find all positives" />
              <MetricCard label="F1 Score" value={activeMetrics.f1Score} description="Harmonic mean of precision & recall" />
            </div>
          </section>

          {/* History List */}
          <section className="space-y-4 pb-12">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800">Inference History</h2>
              {history.length > 0 && (
                <button onClick={clearHistory} className="text-xs text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1 uppercase tracking-wider">
                  {ICONS.TRASH} Clear All
                </button>
              )}
            </div>
            
            {history.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                <p className="text-slate-400 text-sm">No analysis history yet. Try typing something above!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item) => (
                  <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-indigo-200 transition-all group">
                    <div className="flex justify-between items-start mb-3">
                      <SentimentBadge sentiment={item.sentiment} />
                      <span className="text-[10px] text-slate-400 font-mono">{new Date(item.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-slate-700 text-sm mb-4 italic leading-relaxed">"{item.text}"</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                      <ConfidenceBar confidence={item.confidence} sentiment={item.sentiment} />
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Contextual Reasoning</span>
                        <p className="text-xs text-slate-600 leading-snug">{item.reasoning}</p>
                      </div>
                    </div>
                    
                    <div className="mt-3 flex flex-wrap gap-1">
                      {item.features?.map((f, i) => (
                        <span key={i} className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Analytics & Stats */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Sentiment Distribution Chart */}
          <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
            <h2 className="text-lg font-bold text-slate-800 mb-6">Distribution</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sentimentDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {sentimentDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name as SentimentType]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="mt-8 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Session Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Total Analyzed</span>
                  <span className="font-bold text-slate-900">{history.length}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Average Confidence</span>
                  <span className="font-bold text-slate-900">
                    {history.length > 0 
                      ? `${(history.reduce((a, b) => a + b.confidence, 0) / history.length * 100).toFixed(1)}%`
                      : 'N/A'}
                  </span>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs text-slate-400 leading-relaxed italic">
                    "This system simulates a hybrid approach where users can toggle between fast keyword-based analysis (Baseline) and deep transformer-level inference (Advanced)."
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

      </main>

      <footer className="bg-white border-t border-slate-200 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-xs">
          <p>© 2024 SentiMind Intelligence System. Powered by Gemini Pro.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-indigo-600">Model Docs</a>
            <a href="#" className="hover:text-indigo-600">API Reference</a>
            <a href="#" className="hover:text-indigo-600">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
