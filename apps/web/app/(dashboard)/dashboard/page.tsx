import * as React from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { UserPermission } from '@canaldigital/packages/core';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { requireDashboardTenantSummary } from '@/features/dashboard/queries/dashboard-context.query';
import { TenantScope } from '@/features/dashboard/components/tenant-scope';
import {
  parseIntelligencePeriod,
  todayIso,
  type IntelligenceSearchParams,
} from '@/features/dashboard/queries/business-intelligence-query';
import { intelligenceQueryKey } from '@/features/dashboard/utils/business-intelligence-range';
import { DashboardOverviewFilters } from '@/features/dashboard/components/dashboard-overview-filters';
import { visibleDashboardNavigationKeys } from '@/features/dashboard/navigation/dashboard-navigation';
import { tenantParam } from '@/features/dashboard/utils/tenant-scope';
import { getMemberPermissionsQuery } from '@/features/users/queries/member-permissions.query';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  DashboardOverviewResults,
  DashboardOverviewSkeleton,
} from '@/features/dashboard/components/dashboard-overview-results';

export async function generateMetadata(): Promise<{ title: string }> {
  const t = await getTranslations('AdminOverview');
  return { title: t('metadata') };
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<IntelligenceSearchParams>;
}): Promise<React.JSX.Element | null> {
  const params = await searchParams;
  const { context, tenant } = await requireDashboardTenantSummary(tenantParam(params.tenant));
  const [t, shell, member] = await Promise.all([
    getTranslations('AdminOverview'),
    getTranslations('AdminShell'),
    getMemberPermissionsQuery(context.userId, tenant.tenantId),
  ]);
  const period = parseIntelligencePeriod(params);
  const denied = params.denied !== undefined;
  const visible = member ? visibleDashboardNavigationKeys(member.baseRole, member.permissions) : [];
  // The general overview (sales, orders) is its own permission, separate from the reports page.
  const canViewOverview =
    member?.baseRole === 'OWNER' || (member?.permissions.includes('VIEW_OVERVIEW') ?? false);
  return (
    <TenantScope tenantId={tenant.tenantId}>
      <div className="flex flex-1 flex-col">
        <PageHeader breadcrumbs={[{ label: shell('overview'), href: null }]} />
        <div className="mx-auto w-full max-w-[96rem] min-w-0 space-y-5 px-4 py-5 sm:space-y-6 lg:px-8 lg:py-7">
          <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-[-0.025em] text-balance sm:text-4xl">
                {t('title')}
              </h1>
              <p className="max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">
                {t('description', { store: tenant.tenantName })}
              </p>
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:ml-auto sm:gap-2.5">
              {canViewOverview && <DashboardOverviewFilters period={period} maxDate={todayIso()} />}
              <Button
                nativeButton={false}
                role="link"
                variant="ghost"
                className="min-h-11 px-2 sm:px-4"
                render={<Link href={'/store/' + tenant.tenantSlug} />}
              >
                {t('viewStore')}
              </Button>
            </div>
          </header>
          {denied && (
            <Alert role="alert">
              <AlertDescription>{t('denied')}</AlertDescription>
            </Alert>
          )}
          {canViewOverview ? (
            <React.Suspense
              key={intelligenceQueryKey(period)}
              fallback={<DashboardOverviewSkeleton label={t('loading')} />}
            >
              <DashboardOverviewResults
                userId={context.userId}
                tenantId={tenant.tenantId}
                period={period}
                access={{
                  orders: visible.includes('orders'),
                  reports: visible.includes('businessIntelligence'),
                  catalog: visible.includes('products'),
                  manageCatalog:
                    member?.baseRole === 'OWNER' ||
                    (member?.permissions.includes(UserPermission.MANAGE_CATALOG) ?? false),
                }}
              />
            </React.Suspense>
          ) : (
            <p role="status" className="rounded-lg border bg-muted/40 p-4 text-sm">
              {t('limitedAccess')}
            </p>
          )}
        </div>
      </div>
    </TenantScope>
  );
}
