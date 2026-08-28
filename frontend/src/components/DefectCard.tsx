'use client';

import React from 'react';
import { DefectRecord } from '@/types';
import { SeverityBadge } from './SeverityBadge';
import { ActionBadge } from './ActionBadge';
import { defectTypeLabel } from '@/lib/utils';
import { AlertCircle, HelpCircle } from 'lucide-react';

interface DefectCardProps {
  defect: DefectRecord;
  isSelected?: boolean;
  onSelect?: () => void;
}

export const DefectCard: React.FC<DefectCardProps> = ({
  defect,
  isSelected,
  onSelect,
}) => {
  return (
    <div
      onClick={onSelect}
      className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
        isSelected
          ? 'border-indigo-500 bg-indigo-50/50 shadow-md ring-2 ring-indigo-500/20'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold text-slate-800">
            {defectTypeLabel(defect.defect_type)}
          </h4>
          <span className="text-xs text-slate-500">
            ({(defect.confidence * 100).toFixed(1)}%)
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <SeverityBadge severity={defect.severity} />
          <ActionBadge action={defect.action} />
        </div>
      </div>

      {/* Confidence Bar */}
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${defect.confidence * 100}%` }}
        />
      </div>

      {/* Explanation */}
      <p className="mt-3 text-xs leading-relaxed text-slate-600">
        {defect.explanation}
      </p>

      {/* Likely Cause Callout */}
      {defect.cause_hypothesis && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900 border border-amber-200/60">
          <HelpCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-600" />
          <div>
            <span className="font-semibold text-amber-800">Probable Cause: </span>
            {defect.cause_hypothesis}
          </div>
        </div>
      )}
    </div>
  );
};
