import React, { useState, useEffect } from 'react';
import { Heart, Activity, ShieldCheck, Users, LayoutDashboard, History as HistoryIcon, Settings } from 'lucide-react';
import PredictionForm from './components/PredictionForm';
import ResultCard from './components/ResultCard';
import HistoryTable from './components/HistoryTable';
import { PredictionResult, HistoryRecord } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [stats, setStats] = useState({ total: 0, avg_prob: 0, high_risk_count: 0 });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');

  const fetchData = async () => {
    try {
      const [historyRes, statsRes] = await Promise.all([
        fetch('/api/history'),
        fetch('/api/stats')
      ]);
      const historyData = await historyRes.json();
      const statsData = await statsRes.json();
      
      setHistory(Array.isArray(historyData) ? historyData : []);
      setStats(statsData && typeof statsData === 'object' ? statsData : { total: 0, avg_prob: 0, high_risk_count: 0 });
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePrediction = (newResult: PredictionResult) => {
    setResult(newResult);
    fetchData();
  };

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-400 flex flex-col shrink-0">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <Heart className="w-6 h-6 text-white fill-white" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">CardioGuard</span>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'history' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'
            }`}
          >
            <HistoryIcon className="w-5 h-5" />
            <span className="font-medium">History</span>
          </button>
          <div className="pt-4 mt-4 border-t border-slate-800">
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-all">
              <Users className="w-5 h-5" />
              <span className="font-medium">Patients</span>
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-all">
              <Settings className="w-5 h-5" />
              <span className="font-medium">Settings</span>
            </button>
          </div>
        </nav>

        <div className="p-6">
          <div className="bg-slate-800 rounded-2xl p-4">
            <div className="text-xs font-bold text-slate-500 uppercase mb-2">System Status</div>
            <div className="flex items-center gap-2 text-emerald-500 text-sm font-bold">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              AI Model Online
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 lg:p-12">
        <header className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {activeTab === 'dashboard' ? 'Medical Dashboard' : 'Patient History'}
            </h1>
            <p className="text-slate-500 mt-1">
              Welcome back, Dr. Soni. Here's your clinical overview.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-bold text-slate-900">Shiv Soni</div>
              <div className="text-xs text-slate-500">Chief Cardiologist</div>
            </div>
            <div className="w-12 h-12 rounded-full bg-indigo-100 border-2 border-white shadow-sm flex items-center justify-center">
              <Users className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' ? (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-card p-6 flex items-center gap-4">
                <div className="p-3 bg-indigo-100 rounded-xl">
                  <Activity className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-500">Total Assessments</div>
                  <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
                </div>
              </div>
              <div className="glass-card p-6 flex items-center gap-4">
                <div className="p-3 bg-rose-100 rounded-xl">
                  <ShieldCheck className="w-6 h-6 text-rose-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-500">High Risk Cases</div>
                  <div className="text-2xl font-bold text-slate-900">{stats.high_risk_count}</div>
                </div>
              </div>
              <div className="glass-card p-6 flex items-center gap-4">
                <div className="p-3 bg-emerald-100 rounded-xl">
                  <Activity className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-500">Avg. Risk Score</div>
                  <div className="text-2xl font-bold text-slate-900">{(stats.avg_prob * 100).toFixed(1)}%</div>
                </div>
              </div>
            </div>

            {/* Main Action Area */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <PredictionForm onResult={handlePrediction} />
              <AnimatePresence mode="wait">
                {result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="h-full"
                  >
                    <ResultCard result={result} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="glass-card p-8 flex flex-col items-center justify-center text-center space-y-4 border-dashed border-2"
                  >
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                      <Activity className="w-8 h-8 text-slate-300" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">No Active Analysis</h3>
                      <p className="text-slate-500 max-w-xs mx-auto">
                        Enter patient clinical data on the left to generate an AI-powered risk assessment.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick History Preview */}
            <HistoryTable history={history.slice(0, 5)} />
          </div>
        ) : (
          <HistoryTable history={history} />
        )}
      </main>
    </div>
  );
}
