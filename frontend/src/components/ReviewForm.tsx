'use client';

import React, { useState } from 'react';
import { DefectRecord, ReviewCreate } from '@/types';
import { submitReview } from '@/lib/api';

interface ReviewFormProps {
  inspectionId: string;
  defects: DefectRecord[];
  onSuccess?: () => void;
}

const DEFECT_TYPES = [
  'missing_hole',
  'mouse_bite',
  'open_circuit',
  'short',
  'spur',
  'spurious_copper',
];

export const ReviewForm: React.FC<ReviewFormProps> = ({
  inspectionId,
  defects,
  onSuccess,
}) => {
  const [reviewerName, setReviewerName] = useState('');
  const [selectedDefectId, setSelectedDefectId] = useState<string>(defects[0]?.id || '');
  const [correctedLabel, setCorrectedLabel] = useState('');
  const [correctedSeverity, setCorrectedSeverity] = useState('');
  const [isFalsePositive, setIsFalsePositive] = useState(false);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim()) {
      alert('Please enter your name as the reviewer.');
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const payload: ReviewCreate = {
        reviewer_name: reviewerName,
        defect_record_id: selectedDefectId || undefined,
        corrected_label: correctedLabel || undefined,
        corrected_severity: correctedSeverity || undefined,
        is_false_positive: isFalsePositive,
        reviewer_notes: notes || undefined,
      };

      await submitReview(inspectionId, payload);
      setMessage('Review submitted successfully!');
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setMessage(`Error: ${err.message || 'Failed to submit review'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <h3 className="text-sm font-semibold text-slate-800">Inspector Feedback & Correction</h3>

      {/* Reviewer Name */}
      <div>
        <label className="block text-xs font-medium text-slate-700">Reviewer Name *</label>
        <input
          type="text"
          value={reviewerName}
          onChange={(e) => setReviewerName(e.target.value)}
          placeholder="e.g. John Doe (Quality Inspector)"
          required
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {/* Target Defect */}
      {defects.length > 0 && (
        <div>
          <label className="block text-xs font-medium text-slate-700">Select Defect to Correct</label>
          <select
            value={selectedDefectId}
            onChange={(e) => setSelectedDefectId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            {defects.map((d) => (
              <option key={d.id} value={d.id}>
                {d.defect_type.replace('_', ' ')} (Conf: {(d.confidence * 100).toFixed(0)}%)
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Corrected Class */}
      <div>
        <label className="block text-xs font-medium text-slate-700">Corrected Defect Type (Optional)</label>
        <select
          value={correctedLabel}
          onChange={(e) => setCorrectedLabel(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">No label change</option>
          {DEFECT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* Corrected Severity */}
      <div>
        <label className="block text-xs font-medium text-slate-700">Corrected Severity (Optional)</label>
        <select
          value={correctedSeverity}
          onChange={(e) => setCorrectedSeverity(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">No severity change</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* False Positive Checkbox */}
      <div className="flex items-center gap-2 pt-1">
        <input
          type="checkbox"
          id="false_positive"
          checked={isFalsePositive}
          onChange={(e) => setIsFalsePositive(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        />
        <label htmlFor="false_positive" className="text-xs text-slate-700">
          Mark as False Positive (not a real defect)
        </label>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-xs font-medium text-slate-700">Reviewer Notes</label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add comments on why this correction was made..."
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {message && (
        <div className={`text-xs p-2 rounded ${message.startsWith('Error') ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
          {message}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-indigo-700 disabled:opacity-50 transition-colors"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Feedback & Complete Review'}
      </button>
    </form>
  );
};
