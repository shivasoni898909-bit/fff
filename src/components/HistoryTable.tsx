import React from 'react';
import { HistoryRecord } from '../types';
import { Calendar, User, Activity, ShieldAlert } from 'lucide-react';

interface Props {
  history: HistoryRecord[];
}

export default function HistoryTable({ history }: Props) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-800">Recent Assessments</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 text-slate-500 text-xs uppercase font-bold">
            <tr>
              <th className="px-6 py-4">Patient Info</th>
              <th className="px-6 py-4">Clinical Data</th>
              <th className="px-6 py-4">Risk Analysis</th>
              <th className="px-6 py-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.map((record) => (
              <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                      <User className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-800">Age: {record.age}</div>
                      <div className="text-xs text-slate-500">{record.sex === 1 ? 'Male' : 'Female'}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-[10px] font-bold">BP: {record.trestbps}</span>
                    <span className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-[10px] font-bold">CHOL: {record.chol}</span>
                    <span className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded text-[10px] font-bold">HR: {record.thalach}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      record.risk_level === 'Low' ? 'bg-emerald-500' :
                      record.risk_level === 'Medium' ? 'bg-amber-500' :
                      'bg-rose-500'
                    }`} />
                    <span className="text-sm font-semibold text-slate-700">{record.risk_level} Risk</span>
                    <span className="text-xs text-slate-400">({(record.probability * 100).toFixed(0)}%)</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar className="w-3 h-3" />
                    {new Date(record.created_at).toLocaleDateString()}
                  </div>
                </td>
              </tr>
            ))}
            {history.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                  No records found. Complete an assessment to see results here.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
