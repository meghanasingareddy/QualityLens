'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Inspection } from '@/types';
import { getInspection } from '@/lib/api';
import { DefectCanvas } from '@/components/DefectCanvas';
import { ReviewForm } from '@/components/ReviewForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ReviewDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [selectedDefectId, setSelectedDefectId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDetails = () => {
    setIsLoading(true);
    getInspection(id)
      .then((data) => {
        setInspection(data);
        if (data.defect_records.length > 0) {
          setSelectedDefectId(data.defect_records[0].id);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    if (id) fetchDetails();
  }, [id]);

  if (isLoading || !inspection) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  const imageUrl = `http://localhost:8000/api/inspections/${inspection.id}/annotated`;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/review"
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800">Review Inspection: {inspection.image_filename}</h1>
          <p className="text-xs text-slate-500">Provide inspector overrides and feedback</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <DefectCanvas
            imageUrl={imageUrl}
            defects={inspection.defect_records}
            selectedDefectId={selectedDefectId}
            onDefectSelect={(dId) => setSelectedDefectId(dId)}
          />
        </div>

        <div className="lg:col-span-5">
          <ReviewForm
            inspectionId={inspection.id}
            defects={inspection.defect_records}
            onSuccess={() => {
              fetchDetails();
              setTimeout(() => router.push('/review'), 1500);
            }}
          />
        </div>
      </div>
    </div>
  );
}
