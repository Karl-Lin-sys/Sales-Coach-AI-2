import React, { useState } from 'react';
import { Uploader } from './components/Uploader';
import { Dashboard } from './components/Dashboard';
import { analyzeSalesCall, CoachingAnalysis } from './services/geminiService';

export default function App() {
  const [analysisData, setAnalysisData] = useState<CoachingAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (base64: string, mimeType: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await analyzeSalesCall(base64, mimeType);
      setAnalysisData(data);
    } catch (err) {
      console.error("Analysis failed:", err);
      setError("Failed to analyze audio. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAnalysisData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-bold text-xl tracking-tight">SalesCoach AI</span>
          </div>
        </div>
      </header>

      <main className="py-12 px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="max-w-3xl mx-auto mb-8 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {!analysisData ? (
          <Uploader onAnalyze={handleAnalyze} isLoading={isLoading} />
        ) : (
          <Dashboard data={analysisData} onReset={handleReset} />
        )}
      </main>
    </div>
  );
}
