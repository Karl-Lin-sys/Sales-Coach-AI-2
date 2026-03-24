import React from 'react';
import { CoachingAnalysis } from '../services/geminiService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CheckCircle2, XCircle, User, Mic, TrendingUp } from 'lucide-react';

interface DashboardProps {
  data: CoachingAnalysis;
  onReset: () => void;
}

export function Dashboard({ data, onReset }: DashboardProps) {
  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sales Intelligence Dashboard</h1>
          <p className="text-gray-500 mt-1">{data.summary}</p>
        </div>
        <button
          onClick={onReset}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
        >
          Analyze Another
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Transcript */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border p-6 flex flex-col h-[600px]">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Mic className="w-5 h-5 text-blue-500" />
            Diarized Transcript
          </h2>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {data.transcript.map((turn, idx) => {
              const isRep = turn.speaker.toLowerCase().includes('rep') || turn.speaker.toLowerCase().includes('sales');
              return (
                <div key={idx} className={`flex flex-col ${isRep ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-gray-500">{turn.speaker}</span>
                    <span className="text-xs text-gray-400">{turn.timestamp}</span>
                  </div>
                  <div
                    className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm ${
                      isRep
                        ? 'bg-blue-500 text-white rounded-tr-none'
                        : 'bg-gray-100 text-gray-800 rounded-tl-none'
                    }`}
                  >
                    {turn.text}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Graph & Coaching Card */}
        <div className="lg:col-span-2 space-y-8">
          {/* Sentiment Graph */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-500" />
              Engagement & Sentiment
            </h2>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.sentimentData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="engagement"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ r: 4, strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Coaching Card */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-emerald-500" />
              AI Coaching Card
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pros */}
              <div className="bg-emerald-50/50 rounded-lg p-5 border border-emerald-100">
                <h3 className="font-medium text-emerald-800 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  What went well
                </h3>
                <ul className="space-y-3">
                  {data.coachingCard.pros.map((pro, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-emerald-900">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cons */}
              <div className="bg-rose-50/50 rounded-lg p-5 border border-rose-100">
                <h3 className="font-medium text-rose-800 mb-4 flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-rose-600" />
                  Missed Opportunities
                </h3>
                <ul className="space-y-3">
                  {data.coachingCard.cons.map((con, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-rose-900">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
