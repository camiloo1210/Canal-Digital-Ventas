import * as React from 'react';
import type { PublicTenantDirectoryResult } from '@canaldigital/packages/core';
import { getTranslations } from 'next-intl/server';
import { listActiveTenantsQuery } from '@/features/iam/queries/list-active-tenants.query';
import { StoreDirectory } from '@/features/store-directory/components/store-directory';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export async function StoreDirectoryResults({
  page,
  query,
}: {
  page: number;
  query: string;
}): Promise<React.JSX.Element> {
  const t = await getTranslations('BuyerDashboard.directory');
  let result: PublicTenantDirectoryResult | null = null;
  try {
    result = await listActiveTenantsQuery(page, 24, query);
  } catch (error: unknown) {
    console.error('[StoreDirectoryResults]', error);
  }
  if (!result) {
    return (
      <Alert>
        <AlertTitle>{t('errorTitle')}</AlertTitle>
        <AlertDescription>
          <p>{t('errorDescription')}</p>
          <form action="/" method="get">
            <input type="hidden" name="storeSearch" value={query} />
            <input type="hidden" name="page" value={page} />
            <Button type="submit" variant="outline" className="mt-3 min-h-11">
              {t('retry')}
            </Button>
          </form>
        </AlertDescription>
      </Alert>
    );
  }
  return <StoreDirectory result={result} query={query} />;
}

export function StoreDirectorySkeleton({ label }: { label: string }): React.JSX.Element {
  return (
    <div role="status" aria-label={label} aria-busy="true" className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-5">
        <Skeleton aria-hidden="true" className="h-7 w-44 motion-reduce:animate-none" />
        <Skeleton aria-hidden="true" className="h-4 w-32 motion-reduce:animate-none" />
      </div>
      <div aria-hidden="true" className="grid gap-5 md:grid-cols-2">
        {[0, 1].map((key): React.JSX.Element => (
          <div key={key} className="overflow-hidden rounded-2xl border border-border bg-card">
            <Skeleton className="aspect-[3/1] w-full rounded-none motion-reduce:animate-none" />
            <div className="space-y-5 p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="size-14 shrink-0 rounded-xl motion-reduce:animate-none" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-40 motion-reduce:animate-none" />
                  <Skeleton className="h-4 w-full max-w-xs motion-reduce:animate-none" />
                </div>
              </div>
              <Skeleton className="h-11 w-36 rounded-full motion-reduce:animate-none" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
