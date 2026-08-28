'use client';

import React, { useEffect, useState } from 'react';
import { InspectionListItem } from '@/types';
import { getReviewQueue } from '@/lib/api';
import { InspectionTable } from '@/components/InspectionTable';
import { ShieldAlert } from 'lucide-react';

export default function ReviewQueuePage() {
  const [queue, setQueue] = useState<InspectionListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    getReviewQueue(1)
      .then((data) => setQueue(data.items))
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-amber-100 p-2 text-amber-700">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">Review Queue</h1>
          <p className="text-xs text-slate-500">
            Inspections flagged by operators or low model confidence requiring reviewer confirmation
          </p>
        </div>
      </div>

      <InspectionTable inspections={queue} isLoading={isLoading} />
    </div>
  );
}
