import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export function BusinessIntelligenceSkeleton({ label }: { label: string }): React.JSX.Element {
  return (
    <div role="status" aria-label={label} aria-busy="true" className="space-y-6">
      <div aria-hidden="true" className="flex flex-wrap gap-2">
        {[0, 1, 2, 3, 4].map((key): React.JSX.Element => (
          <Skeleton key={key} className="h-10 w-28 rounded-lg motion-reduce:animate-none" />
        ))}
      </div>
      <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key): React.JSX.Element => (
          <Skeleton key={key} className="h-28 rounded-xl motion-reduce:animate-none" />
        ))}
      </div>
      <div aria-hidden="true" className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Skeleton className="h-80 rounded-xl motion-reduce:animate-none" />
        <Skeleton className="h-80 rounded-xl motion-reduce:animate-none" />
      </div>
    </div>
  );
}
