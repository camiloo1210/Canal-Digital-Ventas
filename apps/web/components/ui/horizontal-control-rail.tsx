'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export function HorizontalControlRail({
  activeKey,
  children,
  className,
}: {
  activeKey?: string;
  children: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null);

  useEffect((): void => {
    const rail = ref.current;
    const selected = rail?.querySelector('[aria-selected="true"], [aria-current="page"]');
    if (!rail || !selected || rail.scrollWidth <= rail.clientWidth) return;

    const viewport = rail.getBoundingClientRect();
    const item = selected.getBoundingClientRect();
    const left = item.left - viewport.left - 4;
    const right = item.right - viewport.right + 4;
    if (left < 0) rail.scrollBy({ left });
    else if (right > 0) rail.scrollBy({ left: right });
  }, [activeKey]);

  return (
    <div
      ref={ref}
      data-slot="horizontal-control-rail"
      className={cn('min-w-0 max-w-full overflow-x-auto overscroll-x-contain p-0.5', className)}
    >
      {children}
    </div>
  );
}
