import * as React from 'react';
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { StoreDirectorySearch } from '@/features/store-directory/components/store-directory-search';
import {
  StoreDirectoryResults,
  StoreDirectorySkeleton,
} from '@/features/store-directory/components/store-directory-results';
import { LegacyOrderRedirect } from '@/features/store-directory/components/legacy-order-redirect';
import { Compass } from 'lucide-react';

export async function generateMetadata(): Promise<{ title: string }> {
  const t = await getTranslations('BuyerDashboard.directory');
  return { title: `${t('title')} | Canal Digital` };
}

export default async function BuyerHomePage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<React.JSX.Element> {
  const searchParams = await props.searchParams;
  const requestedPage = typeof searchParams.page === 'string' ? Number(searchParams.page) : 1;
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const query =
    typeof searchParams.storeSearch === 'string'
      ? searchParams.storeSearch.trim().slice(0, 100)
      : '';
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const t = await getTranslations('BuyerDashboard.directory');
  return (
    <>
      <LegacyOrderRedirect />
      <div className="space-y-8 sm:space-y-10">
        <header className="max-w-3xl space-y-5">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <Compass aria-hidden="true" className="size-3.5" />
              {t('eyebrow')}
            </span>
            <h1 className="text-3xl font-semibold leading-[1.12] tracking-[-0.025em] text-balance sm:text-4xl">
              {t('title')}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
              {t('description')}
            </p>
          </div>
          <StoreDirectorySearch query={query} />
        </header>
        <Suspense
          key={`${query}-${page}`}
          fallback={<StoreDirectorySkeleton label={t('loading')} />}
        >
          <StoreDirectoryResults page={page} query={query} />
        </Suspense>
      </div>
    </>
  );
}
