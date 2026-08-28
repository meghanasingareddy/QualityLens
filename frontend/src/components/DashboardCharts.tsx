'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { DefectTrend, SeverityDistribution } from '@/types';
import { defectTypeLabel } from '@/lib/utils';

const SEVERITY_COLORS = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#ef4444',
};

interface DashboardChartsProps {
  trends: DefectTrend[];
  severityDist: SeverityDistribution[];
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  trends,
  severityDist,
}) => {
  // Process defect type aggregation for BarChart
  const defectCountsMap: Record<string, number> = {};
  trends.forEach((t) => {
    const label = defectTypeLabel(t.defect_type);
    defectCountsMap[label] = (defectCountsMap[label] || 0) + t.count;
  });

  const barChartData = Object.keys(defectCountsMap).map((key) => ({
    name: key,
    count: defectCountsMap[key],
  }));

  const pieChartData = severityDist.map((item) => ({
    name: item.severity.toUpperCase(),
    value: item.count,
    color: SEVERITY_COLORS[item.severity as keyof typeof SEVERITY_COLORS] || '#6366f1',
  }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Defect Type Bar Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800">Defect Distribution by Type</h3>
        <p className="text-xs text-slate-500 mb-4">Total detected defects categorized by class</p>
        <div className="h-64 w-full">
          {barChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} angle={-20} textAnchor="end" />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">No defect trend data available</div>
          )}
        </div>
      </div>

      {/* Severity Pie Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800">Severity Breakdown</h3>
        <p className="text-xs text-slate-500 mb-4">Proportion of low, medium, and high severity defects</p>
        <div className="h-64 w-full">
          {pieChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">No severity distribution data available</div>
          )}
        </div>
      </div>
    </div>
  );
};
