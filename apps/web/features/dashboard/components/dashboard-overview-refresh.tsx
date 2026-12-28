'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export function DashboardOverviewRefresh(): null {
  const router = useRouter();

  useEffect((): (() => void) => {
    const timer = window.setInterval((): void => {
      if (document.visibilityState === 'visible') router.refresh();
    }, REFRESH_INTERVAL_MS);
    return (): void => window.clearInterval(timer);
  }, [router]);

  return null;
}
