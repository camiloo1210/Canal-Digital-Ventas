import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export function BusinessIntelligenceSkeleton({ label }: { label: string }): React.JSX.Element {
  return (
    <div role="status" aria-label={label} aria-busy="true" className="space-y-6">
      <Skeleton aria-hidden="true" className="h-7 w-48 motion-reduce:animate-none" />
      <div aria-hidden="true" className="grid gap-2 md:grid-cols-3">
        {[0, 1, 2].map((key): React.JSX.Element => (
          <Skeleton key={key} className="h-28 rounded-xl motion-reduce:animate-none" />
        ))}
      </div>
      <div aria-hidden="true" className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Skeleton className="h-[28rem] rounded-xl motion-reduce:animate-none" />
        <Skeleton className="h-[28rem] rounded-xl motion-reduce:animate-none" />
      </div>
      <Skeleton aria-hidden="true" className="h-64 rounded-xl motion-reduce:animate-none" />
    </div>
  );
}
