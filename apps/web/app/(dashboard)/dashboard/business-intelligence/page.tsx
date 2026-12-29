import * as React from 'react';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/page-header';
import { requireDashboardPermission } from '@/features/dashboard/queries/dashboard-context.query';
import { UserPermission } from '@canaldigital/packages/core';
import {
  parseCustomerActivitySelection,
  parseIntelligenceQuery,
  todayIso,
  type IntelligenceSearchParams,
} from '@/features/dashboard/queries/business-intelligence-query';
import { TenantScope } from '@/features/dashboard/components/tenant-scope';
import { tenantParam } from '@/features/dashboard/utils/tenant-scope';
import { intelligenceQueryKey } from '@/features/dashboard/utils/business-intelligence-range';
import { BusinessIntelligenceFilters } from '@/features/dashboard/components/business-intelligence-filters';
import { BusinessIntelligenceResults } from '@/features/dashboard/components/business-intelligence-results';
import { BusinessIntelligenceSkeleton } from '@/features/dashboard/components/business-intelligence-skeleton';

export async function generateMetadata(): Promise<{ title: string }> {
  const t = await getTranslations('BusinessIntelligence');
  return { title: t('metadata') };
}

export default async function BusinessIntelligencePage({
  searchParams,
}: {
  searchParams: Promise<IntelligenceSearchParams>;
}): Promise<React.JSX.Element> {
  const params = await searchParams;
  const { userId, tenantId } = await requireDashboardPermission(
    UserPermission.VIEW_REPORTS,
    tenantParam(params.tenant),
  );
  const query = parseIntelligenceQuery(params);
  const customers = parseCustomerActivitySelection(params);
  const t = await getTranslations('BusinessIntelligence');
  return (
    <TenantScope tenantId={tenantId}>
      <div className="flex min-w-0 flex-1 flex-col">
        <PageHeader breadcrumbs={[{ label: t('title'), href: null }]} />
        <div className="mx-auto w-full max-w-[96rem] min-w-0 space-y-4 px-4 py-5 sm:space-y-5 lg:px-8 lg:py-7">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-balance sm:text-4xl">
              {t('title')}
            </h1>
            <div className="ml-auto min-w-0">
              <BusinessIntelligenceFilters query={query} maxDate={todayIso()} />
            </div>
          </header>
          <React.Suspense
            key={intelligenceQueryKey(query)}
            fallback={<BusinessIntelligenceSkeleton label={t('loading')} />}
          >
            <BusinessIntelligenceResults
              userId={userId}
              tenantId={tenantId}
              query={query}
              customers={customers}
            />
          </React.Suspense>
        </div>
      </div>
    </TenantScope>
  );
}
