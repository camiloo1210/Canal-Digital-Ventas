import { HorizontalControlRail } from '@/components/ui/horizontal-control-rail';
import { Suspense } from 'react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { requireDashboardPermission } from '@/features/dashboard/queries/dashboard-context.query';
import { UserPermission } from '@canaldigital/packages/core';
import {
  parseSellerOrdersQuery,
  sellerOrdersHref,
  type SellerOrdersSearchParams,
} from '@/features/orders/queries/seller-orders-query';
import { SellerOrdersResults } from '@/features/orders/components/seller-orders-results';
import { SellerOrdersSearch } from '@/features/orders/components/seller-orders-search';
import { SellerOrdersSkeleton } from '@/features/orders/components/seller-orders-table';
import { PageHeader } from '@/components/page-header';
import { TenantScope } from '@/features/dashboard/components/tenant-scope';
import { tenantParam, withTenant } from '@/features/dashboard/utils/tenant-scope';

const quickOrderStatuses = ['all', 'paid', 'processing', 'pending_payment'] as const;

export async function SellerOrdersScreen({
  searchParams,
}: {
  searchParams: Promise<SellerOrdersSearchParams>;
}): Promise<React.JSX.Element> {
  const [t, params] = await Promise.all([getTranslations('AdminOrders'), searchParams]);
  const { userId, tenantId } = await requireDashboardPermission(
    [UserPermission.VIEW_ORDERS, UserPermission.MANAGE_ORDERS],
    tenantParam(params.tenant),
  );
  const query = { ...parseSellerOrdersQuery(params), tenant: tenantId };
  const hasStatusOrSearchFilter = Boolean(query.q || query.status !== 'all');

  return (
    <TenantScope tenantId={tenantId}>
      <div className="flex min-w-0 flex-1 flex-col">
        <PageHeader breadcrumbs={[{ label: t('title'), href: null }]} />
        <div className="mx-auto w-full max-w-[96rem] min-w-0 space-y-4 px-4 py-5 sm:space-y-5 lg:px-8 lg:py-7">
          <header>
            <h1
              id="orders-heading"
              tabIndex={-1}
              className="text-2xl font-semibold tracking-[-0.025em] text-balance outline-none sm:text-4xl"
            >
              {t('title')}
            </h1>
          </header>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <HorizontalControlRail activeKey={query.status}>
              <nav
                aria-label={t('quickFilters')}
                className="flex w-max items-center gap-1.5 whitespace-nowrap"
              >
                {quickOrderStatuses.map((status): React.JSX.Element => (
                  <Link
                    key={status}
                    href={sellerOrdersHref(query, { status, page: 1, order: null })}
                    aria-current={query.status === status ? 'page' : undefined}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-2.5 text-[13px] font-medium text-foreground/85 transition-colors outline-none hover:bg-muted/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-primary aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary motion-reduce:transition-none sm:px-3.5 sm:text-sm"
                  >
                    {status === 'all' ? t('allStatuses') : t('views.' + status)}
                  </Link>
                ))}
                {!quickOrderStatuses.some((value): boolean => value === query.status) && (
                  <span
                    aria-current="page"
                    className="inline-flex min-h-11 items-center rounded-lg border border-primary bg-primary/10 px-2.5 text-sm font-medium text-primary"
                  >
                    {t('views.' + query.status)}
                  </span>
                )}
              </nav>
            </HorizontalControlRail>

            <div className="flex min-w-0 flex-wrap items-center gap-2 lg:flex-nowrap">
              <SellerOrdersSearch
                key={`${query.q}:${query.status}:${query.priority}:${tenantId}`}
                initialQuery={query.q}
                status={query.status}
                priority={query.priority}
                tenantId={tenantId}
                searchLabel={t('search')}
                placeholder={t('searchPlaceholder')}
                clearLabel={t('clearSearch')}
              />
              {hasStatusOrSearchFilter && (
                <Link
                  href={withTenant('/dashboard/orders', tenantId)}
                  className="inline-flex min-h-11 shrink-0 items-center rounded-md px-2 text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t('clear')}
                </Link>
              )}
            </div>
          </div>

          <Suspense
            key={JSON.stringify(query)}
            fallback={<SellerOrdersSkeleton label={t('loading')} />}
          >
            <SellerOrdersResults userId={userId} tenantId={tenantId} query={query} />
          </Suspense>
        </div>
      </div>
    </TenantScope>
  );
}
