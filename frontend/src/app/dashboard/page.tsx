'use client';

import React, { useEffect, useState } from 'react';
import { AnalyticsSummary, DefectTrend, SeverityDistribution } from '@/types';
import { getAnalyticsSummary, getDefectTrends, getSeverityDistribution } from '@/lib/api';
import { DashboardCharts } from '@/components/DashboardCharts';
import { CheckCircle2, AlertTriangle, Clock, RefreshCw, BarChart2 } from 'lucide-react';

export default function DashboardPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [trends, setTrends] = useState<DefectTrend[]>([]);
  const [severityDist, setSeverityDist] = useState<SeverityDistribution[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = () => {
    setIsLoading(true);
    Promise.all([
      getAnalyticsSummary(),
      getDefectTrends(30),
      getSeverityDistribution(),
    ])
      .then(([sData, tData, sdData]) => {
        setSummary(sData);
        setTrends(tData);
        setSeverityDist(sdData);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Analytics Dashboard</h1>
          <p className="text-xs text-slate-500">Real-time quality metrics and defect distribution insights</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-sm"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Scans */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Inspections</span>
            <BarChart2 className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {summary ? summary.total_inspections : '—'}
          </p>
          <span className="text-[11px] text-slate-400">Total PCB boards scanned</span>
        </div>

        {/* Defect Rate */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Defect Rate</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {summary ? `${summary.defect_rate}%` : '—'}
          </p>
          <span className="text-[11px] text-slate-400">Boards with at least 1 defect</span>
        </div>

        {/* Avg Inference Speed */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Avg Inference Time</span>
            <Clock className="h-4 w-4 text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {summary ? `${summary.avg_inference_time_ms} ms` : '—'}
          </p>
          <span className="text-[11px] text-slate-400">Model response speed</span>
        </div>

        {/* Review Correction Rate */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Review Correction Rate</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {summary ? `${summary.review_correction_rate}%` : '—'}
          </p>
          <span className="text-[11px] text-slate-400">Inspector overrides</span>
        </div>
      </div>

      {/* Visual Charts */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-slate-200 bg-white">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      ) : (
        <DashboardCharts trends={trends} severityDist={severityDist} />
      )}
    </div>
  );
}
