import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, TrendingUp } from 'lucide-react';
import { PredictionResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface Props {
  result: PredictionResult;
}

export default function ResultCard({ result }: Props) {
  const data = [
    { name: 'Risk', value: result.probability * 100 },
    { name: 'Safe', value: (1 - result.probability) * 100 },
  ];

  const COLORS = {
    Low: '#10B981',
    Medium: '#F59E0B',
    High: '#EF4444',
  };

  const color = COLORS[result.risk_level];

  return (
    <div className="glass-card p-8 h-full">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-slate-800">AI Analysis Result</h2>
        <div className={`px-4 py-1 rounded-full text-sm font-bold flex items-center gap-2 ${
          result.risk_level === 'Low' ? 'bg-emerald-100 text-emerald-700' :
          result.risk_level === 'Medium' ? 'bg-amber-100 text-amber-700' :
          'bg-rose-100 text-rose-700'
        }`}>
          {result.risk_level === 'High' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {result.risk_level} Risk
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="relative h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                startAngle={90}
                endAngle={-270}
              >
                <Cell fill={color} />
                <Cell fill="#E2E8F0" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-slate-800">{(result.probability * 100).toFixed(1)}%</span>
            <span className="text-xs text-slate-500 uppercase font-semibold">Probability</span>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Key Risk Factors
          </h3>
          <ul className="space-y-2">
            {(result.factors || []).map((factor, i) => (
              <li key={i} className="flex items-start gap-3 text-slate-700">
                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                <span className="text-sm leading-relaxed">{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-100">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-600 mt-0.5" />
          <div>
            <h4 className="font-bold text-slate-800 mb-1">Clinical Recommendation</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              {result.recommendation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
