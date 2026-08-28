'use client';

import React from 'react';
import Link from 'next/link';
import { InspectionListItem } from '@/types';
import { SeverityBadge } from './SeverityBadge';
import { ActionBadge } from './ActionBadge';
import { formatDate } from '@/lib/utils';
import { ChevronRight, FileText } from 'lucide-react';

interface InspectionTableProps {
  inspections: InspectionListItem[];
  isLoading?: boolean;
}

export const InspectionTable: React.FC<InspectionTableProps> = ({
  inspections,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="flex h-48 w-full items-center justify-center rounded-xl border border-slate-200 bg-white">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (inspections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <FileText className="h-10 w-10 text-slate-400" />
        <h3 className="mt-2 text-sm font-semibold text-slate-800">No inspections found</h3>
        <p className="mt-1 text-xs text-slate-500">Upload a PCB image to start analyzing.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">File Name</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Operator</th>
              <th className="px-4 py-3">Batch</th>
              <th className="px-4 py-3">Defects</th>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3 text-right">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inspections.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="px-4 py-3 font-medium text-slate-800">
                  <Link href={`/inspect/${item.id}`} className="hover:text-indigo-600 hover:underline">
                    {item.image_filename}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-500">{formatDate(item.created_at)}</td>
                <td className="px-4 py-3">{item.operator_name || '—'}</td>
                <td className="px-4 py-3">{item.batch_id || '—'}</td>
                <td className="px-4 py-3 font-semibold text-slate-700">{item.total_defects}</td>
                <td className="px-4 py-3">
                  <SeverityBadge severity={item.overall_severity} />
                </td>
                <td className="px-4 py-3">
                  <ActionBadge action={item.overall_action} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/inspect/${item.id}`}
                    className="inline-flex items-center text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    Details <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
