import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export function BusinessIntelligenceSkeleton({ label }: { label: string }): React.JSX.Element {
  return (
    <div role="status" aria-label={label} aria-busy="true" className="space-y-4">
      <div
        aria-hidden="true"
        className="grid grid-cols-3 gap-1.5 border-b pb-3 sm:flex sm:flex-wrap"
      >
        {[0, 1, 2, 3, 4].map((key): React.JSX.Element => (
          <Skeleton key={key} className="h-11 rounded-lg motion-reduce:animate-none sm:w-28" />
        ))}
      </div>
      <div aria-hidden="true" className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((key): React.JSX.Element => (
          <Skeleton key={key} className="h-28 rounded-xl motion-reduce:animate-none sm:h-32" />
        ))}
      </div>
      <div aria-hidden="true" className="grid gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <Skeleton className="h-72 rounded-xl motion-reduce:animate-none sm:h-96" />
        <Skeleton className="h-44 rounded-xl motion-reduce:animate-none" />
      </div>
    </div>
  );
}
