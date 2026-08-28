'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Inspection } from '@/types';
import { getInspection, flagInspection } from '@/lib/api';
import { DefectCanvas } from '@/components/DefectCanvas';
import { DefectCard } from '@/components/DefectCard';
import { SeverityBadge } from '@/components/SeverityBadge';
import { ActionBadge } from '@/components/ActionBadge';
import { formatDate } from '@/lib/utils';
import { Flag, ArrowLeft, Clock, User, Layers, Cpu } from 'lucide-react';
import Link from 'next/link';

export default function InspectionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [selectedDefectId, setSelectedDefectId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFlagging, setIsFlagging] = useState(false);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    getInspection(id)
      .then((data) => {
        setInspection(data);
        if (data.defect_records.length > 0) {
          setSelectedDefectId(data.defect_records[0].id);
        }
      })
      .catch((err) => setError(err.message || 'Failed to load inspection'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleFlag = async () => {
    if (!inspection) return;
    setIsFlagging(true);
    try {
      await flagInspection(inspection.id);
      setInspection({ ...inspection, status: 'flagged' });
      alert('Inspection flagged for review queue.');
    } catch (err: any) {
      alert(`Failed to flag: ${err.message}`);
    } finally {
      setIsFlagging(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !inspection) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800">
        <h3 className="font-semibold">Inspection Not Found</h3>
        <p className="mt-1 text-xs">{error || 'Could not load details for this inspection.'}</p>
        <Link href="/history" className="mt-4 inline-block text-xs font-semibold text-indigo-600 hover:underline">
          Return to History
        </Link>
      </div>
    );
  }

  const imageUrl = `http://localhost:8000/api/inspections/${inspection.id}/annotated`;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/history"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-800">{inspection.image_filename}</h1>
            <p className="text-xs text-slate-500">Inspected on {formatDate(inspection.created_at)}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {inspection.status === 'flagged' ? (
            <span className="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-800">
              Flagged for Review
            </span>
          ) : (
            <button
              onClick={handleFlag}
              disabled={isFlagging}
              className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 shadow-sm transition-colors"
            >
              <Flag className="h-3.5 w-3.5" />
              Flag for Review
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Left Image Canvas (60%), Right Defect List (40%) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Panel - Image Canvas */}
        <div className="lg:col-span-7 space-y-4">
          <DefectCanvas
            imageUrl={imageUrl}
            defects={inspection.defect_records}
            selectedDefectId={selectedDefectId}
            onDefectSelect={(id) => setSelectedDefectId(id)}
          />

          {/* Metadata Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <User className="h-3.5 w-3.5" /> Operator
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-800">{inspection.operator_name || 'Unassigned'}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Layers className="h-3.5 w-3.5" /> Batch / Line
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-800">
                {inspection.batch_id || 'N/A'} {inspection.line_id ? `/ ${inspection.line_id}` : ''}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" /> Inference Time
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-800">
                {inspection.inference_time_ms ? `${inspection.inference_time_ms.toFixed(0)} ms` : 'N/A'}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Cpu className="h-3.5 w-3.5" /> Total Defects
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-800">{inspection.total_defects}</p>
            </div>
          </div>
        </div>

        {/* Right Panel - Defect Detail Cards */}
        <div className="lg:col-span-5 space-y-4">
          {/* Summary Verdict Box */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Quality Verdict</h3>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600">Severity:</span>
                <SeverityBadge severity={inspection.overall_severity} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600">Action:</span>
                <ActionBadge action={inspection.overall_action} />
              </div>
            </div>
          </div>

          {/* Defect Cards List */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-800">
              Detected Defects ({inspection.defect_records.length})
            </h3>

            {inspection.defect_records.length === 0 ? (
              <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 p-6 text-center text-xs text-emerald-800">
                🎉 No manufacturing defects detected! PCB passed quality check.
              </div>
            ) : (
              inspection.defect_records.map((defect) => (
                <DefectCard
                  key={defect.id}
                  defect={defect}
                  isSelected={selectedDefectId === defect.id}
                  onSelect={() => setSelectedDefectId(defect.id)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
