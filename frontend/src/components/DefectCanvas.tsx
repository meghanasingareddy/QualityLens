'use client';

import React, { useState } from 'react';
import { DefectRecord } from '@/types';

interface DefectCanvasProps {
  imageUrl: string;
  defects: DefectRecord[];
  selectedDefectId?: string | null;
  onDefectSelect?: (id: string) => void;
}

const severityBorderColor = {
  low: 'border-emerald-500 bg-emerald-500/10',
  medium: 'border-amber-500 bg-amber-500/10',
  high: 'border-rose-500 bg-rose-500/10',
};

const severityBadgeBg = {
  low: 'bg-emerald-600',
  medium: 'bg-amber-600',
  high: 'bg-rose-600',
};

export const DefectCanvas: React.FC<DefectCanvasProps> = ({
  imageUrl,
  defects,
  selectedDefectId,
  onDefectSelect,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-inner">
      <div className="relative flex items-center justify-center">
        {/* PCB Image */}
        <img
          src={imageUrl}
          alt="PCB Inspection"
          className="h-auto max-h-[600px] w-full object-contain"
        />

        {/* Bounding Box Overlays */}
        {defects.map((defect) => {
          const isSelected = selectedDefectId === defect.id;
          const isHovered = hoveredId === defect.id;
          const borderStyle = severityBorderColor[defect.severity] || 'border-indigo-500 bg-indigo-500/10';
          const badgeStyle = severityBadgeBg[defect.severity] || 'bg-indigo-600';

          const left = `${defect.bbox_x1 * 100}%`;
          const top = `${defect.bbox_y1 * 100}%`;
          const width = `${(defect.bbox_x2 - defect.bbox_x1) * 100}%`;
          const height = `${(defect.bbox_y2 - defect.bbox_y1) * 100}%`;

          return (
            <div
              key={defect.id}
              onClick={() => onDefectSelect && onDefectSelect(defect.id)}
              onMouseEnter={() => setHoveredId(defect.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{ left, top, width, height }}
              className={`absolute cursor-pointer border-2 transition-all duration-200 ${borderStyle} ${
                isSelected ? 'ring-4 ring-indigo-400 ring-offset-1 ring-offset-slate-900' : ''
              } ${isHovered ? 'scale-[1.02] shadow-lg' : ''}`}
            >
              {/* Defect Label Badge */}
              <div
                className={`absolute -top-6 left-0 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold text-white shadow ${badgeStyle}`}
              >
                <span>{defect.defect_type.replace('_', ' ')}</span>
                <span>{(defect.confidence * 100).toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
