import * as React from 'react';
import NextLink from 'next/link';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import type { DashboardOverviewReadModel } from '@canaldigital/packages/core';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from '@/components/ui/empty';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

export interface DashboardOverviewAccess {
  orders: boolean;
  catalog: boolean;
  manageCatalog: boolean;
  reports: boolean;
}

function formatCompactOrderCode(orderNumber: string): string {
  if (orderNumber.length <= 14) return orderNumber;
  return `${orderNumber.slice(0, 8)}…${orderNumber.slice(-4)}`;
}

export async function DashboardOverview({
  overview,
  access,
  salesFilters,
}: {
  overview: DashboardOverviewReadModel;
  access: DashboardOverviewAccess;
  salesFilters?: React.ReactNode;
}): Promise<React.JSX.Element> {
  const [t, locale] = await Promise.all([getTranslations('AdminOverview'), getLocale()]);
  const number = new Intl.NumberFormat(locale);
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Guayaquil',
  });
  const kpis = overview.kpis;
  const percent = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  });
  const shortDate = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

  const periodMetrics = [
    {
      key: 'periodRevenue',
      label: t('kpiPeriodRevenue'),
      value: formatMoney(kpis.revenueCents, kpis.currency, locale),
      help:
        kpis.revenueChangeBps === null
          ? t('kpiNoComparison')
          : t('kpiComparison', { percent: percent.format(kpis.revenueChangeBps / 10000) }),
      tone:
        kpis.revenueChangeBps === null
          ? 'text-muted-foreground'
          : kpis.revenueChangeBps < 0
            ? 'text-destructive font-medium'
            : 'text-success font-medium',
    },
    {
      key: 'periodOrders',
      label: t('kpiPeriodOrders'),
      value: number.format(kpis.orderCount),
      help: t('kpiOrdersHelp'),
      tone: 'text-muted-foreground',
    },
    {
      key: 'averageOrder',
      label: t('kpiAverageOrder'),
      value:
        kpis.averageOrderValueCents !== null
          ? formatMoney(kpis.averageOrderValueCents, kpis.currency, locale)
          : '—',
      help:
        kpis.averageOrderValueCents !== null ? t('kpiAverageOrderHelp') : t('kpiAverageOrderEmpty'),
      tone: 'text-muted-foreground',
    },
    {
      key: 'buyingCustomers',
      label: t('kpiBuyingCustomers'),
      value: number.format(kpis.buyingCustomers),
      help: t('kpiBuyingCustomersContext', { total: kpis.totalCustomers }),
      tone: 'text-muted-foreground',
    },
  ];

  const queues = [
    {
      status: 'paid',
      label: t('paid'),
      description: t('paidHelp'),
      count: overview.awaitingPreparation,
      urgent: overview.awaitingPreparation > 0,
    },
    {
      status: 'processing',
      label: t('processing'),
      description: t('processingHelp'),
      count: overview.processing,
      urgent: false,
    },
    {
      status: 'pending_payment',
      label: t('pendingPayment'),
      description: t('pendingPaymentHelp'),
      count: overview.pendingPayment,
      urgent: false,
    },
  ];

  const catalogHealthItems = [
    {
      key: 'outOfStock',
      label: t('outOfStock'),
      count: overview.outOfStock,
      tone: overview.outOfStock > 0 ? 'text-destructive' : 'text-foreground',
    },
    {
      key: 'lowStock',
      label: t('lowStock'),
      count: overview.lowStock,
      tone: overview.lowStock > 0 ? 'text-warning' : 'text-foreground',
    },
    {
      key: 'withoutImage',
      label: t('withoutImage'),
      count: overview.withoutImage,
      tone: 'text-foreground',
    },
  ];

  const catalogAction =
    access.manageCatalog && overview.activeCategories === 0
      ? { href: '/dashboard/catalog/categories/new', label: t('createCategory') }
      : access.manageCatalog && overview.activeProducts === 0
        ? { href: '/dashboard/catalog/products/new', label: t('createProduct') }
        : { href: '/dashboard/catalog/products', label: t('reviewCatalog') };

  const orderCustomerCell = (
    id: string,
    customerName: string,
    orderNumber: string,
    createdAt: string,
  ): React.JSX.Element => (
    <div className="min-w-0">
      {access.orders ? (
        <Link
          href={'/dashboard/orders?order=' + id}
          className="inline-flex items-center font-medium text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="truncate">{customerName}</span>
        </Link>
      ) : (
        <span className="block truncate font-medium text-foreground">{customerName}</span>
      )}
      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
        <span className="font-mono tabular-nums" title={orderNumber}>
          {formatCompactOrderCode(orderNumber)}
        </span>
        <span aria-hidden="true">·</span>
        <time dateTime={createdAt} className="tabular-nums">
          {date.format(new Date(createdAt))}
        </time>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <section aria-labelledby="dashboard-sales-title" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="dashboard-sales-title" className="text-base font-semibold tracking-tight">
            {t('kpiTitle')}
          </h2>
          <p className="text-xs font-medium text-muted-foreground tabular-nums">
            {t('kpiPeriod', {
              from: shortDate.format(new Date(`${kpis.periodStart}T00:00:00Z`)),
              to: shortDate.format(new Date(`${kpis.periodEnd}T00:00:00Z`)),
            })}
          </p>
        </div>

        {kpis.excludedCurrencyOrders > 0 && (
          <p role="status" className="rounded-lg border bg-card p-3 text-sm text-muted-foreground">
            {t('currencyScope', { currency: kpis.currency, count: kpis.excludedCurrencyOrders })}
          </p>
        )}

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {periodMetrics.map((metric): React.JSX.Element => (
            <div
              key={metric.key}
              className="flex min-w-0 flex-col justify-between gap-1.5 rounded-xl border bg-card p-4 sm:p-5"
            >
              <dt className="text-sm font-medium text-muted-foreground">{metric.label}</dt>
              <dd className="text-2xl font-semibold tracking-[-0.025em] text-foreground tabular-nums [overflow-wrap:anywhere] sm:text-[1.75rem]">
                {metric.value}
              </dd>
              <dd className={cn('text-xs tabular-nums', metric.tone)}>{metric.help}</dd>
            </div>
          ))}
        </dl>
        {salesFilters}
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
          <section
            aria-labelledby="dashboard-order-queues"
            className="min-w-0 rounded-xl border bg-card p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="dashboard-order-queues" className="text-base font-semibold tracking-tight">
                {t('ordersTitle')}
              </h2>
              {access.orders && (
                <Link
                  href="/dashboard/orders"
                  className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t('allOrders')}
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              )}
            </div>

            <ul className="mt-4 divide-y divide-border border-y border-border">
              {queues.map((queue): React.JSX.Element => {
                const rowClass =
                  'grid min-h-14 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 px-1 py-3';
                const rowContent = (
                  <>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 font-medium text-foreground">
                        {queue.urgent && (
                          <span
                            aria-hidden="true"
                            className="size-2 shrink-0 rounded-full bg-warning"
                          />
                        )}
                        <span>{queue.label}</span>
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {queue.description}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'text-xl font-semibold tabular-nums',
                        queue.urgent ? 'text-foreground' : 'text-foreground/85',
                      )}
                    >
                      {number.format(queue.count)}
                    </span>
                    {access.orders ? (
                      <ChevronRight
                        aria-hidden="true"
                        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                      />
                    ) : (
                      <span aria-hidden="true" />
                    )}
                  </>
                );

                return (
                  <li key={queue.status}>
                    {access.orders ? (
                      <Link
                        href={'/dashboard/orders?status=' + queue.status}
                        className={cn(
                          rowClass,
                          'group rounded-md transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
                        )}
                      >
                        {rowContent}
                      </Link>
                    ) : (
                      <div className={rowClass}>{rowContent}</div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <p className="tabular-nums">{t('shippedCount', { count: overview.shipped })}</p>
              {overview.awaitingPreparation === 0 && overview.processing === 0 && (
                <p className="inline-flex items-center gap-1.5 text-foreground/80">
                  <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0 text-success" />
                  {t('caughtUp')}
                </p>
              )}
            </div>
          </section>

          <section
            aria-labelledby="dashboard-recent-orders"
            className="min-w-0 rounded-xl border bg-card p-5"
          >
            <div className="mb-4 space-y-0.5">
              <h2 id="dashboard-recent-orders" className="text-base font-semibold tracking-tight">
                {t('recentTitle')}
              </h2>
              <p className="text-xs text-muted-foreground">{t('recentDescription')}</p>
            </div>

            {overview.recentOrders.length === 0 ? (
              <Empty className="min-h-44 rounded-lg border border-dashed">
                <EmptyHeader>
                  <EmptyTitle>{t('emptyTitle')}</EmptyTitle>
                  <EmptyDescription>{t('emptyDescription')}</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    nativeButton={false}
                    role="link"
                    variant="outline"
                    className="min-h-11"
                    render={<NextLink href={'/store/' + overview.tenantSlug} />}
                  >
                    {t('viewStore')}
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <>
                <div className="hidden sm:block">
                  <Table>
                    <caption className="sr-only">{t('recentTitle')}</caption>
                    <TableHeader>
                      <TableRow>
                        <TableHead scope="col">{t('customerAndOrder')}</TableHead>
                        <TableHead scope="col">{t('status')}</TableHead>
                        <TableHead scope="col" className="text-right">
                          {t('total')}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {overview.recentOrders.map((order): React.JSX.Element => (
                        <TableRow key={order.id}>
                          <TableCell className="max-w-72 py-3 whitespace-normal">
                            {orderCustomerCell(
                              order.id,
                              order.customerName,
                              order.orderNumber,
                              order.createdAt,
                            )}
                          </TableCell>
                          <TableCell className="py-3">
                            <OrderStatusBadge status={order.status} />
                          </TableCell>
                          <TableCell className="py-3 text-right font-semibold tabular-nums">
                            {formatMoney(order.totalAmountCents, order.currency, locale)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <ul className="divide-y divide-border sm:hidden">
                  {overview.recentOrders.map((order): React.JSX.Element => (
                    <li key={order.id} className="space-y-2 py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        {orderCustomerCell(
                          order.id,
                          order.customerName,
                          order.orderNumber,
                          order.createdAt,
                        )}
                        <span className="shrink-0 text-sm font-semibold tabular-nums">
                          {formatMoney(order.totalAmountCents, order.currency, locale)}
                        </span>
                      </div>
                      <div>
                        <OrderStatusBadge status={order.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-6 lg:col-span-4">
          <section
            aria-labelledby="dashboard-catalog-health"
            className="min-w-0 rounded-xl border bg-card p-5"
          >
            <h2 id="dashboard-catalog-health" className="text-base font-semibold tracking-tight">
              {t('catalogTitle')}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{t('catalogDescription')}</p>

            <dl className="mt-4 divide-y divide-border border-y border-border text-sm">
              {catalogHealthItems.map((item): React.JSX.Element => (
                <div key={item.key} className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-foreground/90">{item.label}</dt>
                  <dd className={cn('font-semibold tabular-nums', item.tone)}>
                    {number.format(item.count)}
                  </dd>
                </div>
              ))}
            </dl>

            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <div className="flex items-baseline gap-1.5">
                <dt>{t('activeProducts')}</dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {number.format(overview.activeProducts)}
                </dd>
              </div>
              <div className="flex items-baseline gap-1.5">
                <dt>{t('activeCategories')}</dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {number.format(overview.activeCategories)}
                </dd>
              </div>
            </dl>

            {access.catalog && (
              <Link
                href={catalogAction.href}
                className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {catalogAction.label}
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            )}
          </section>

          {access.reports && (
            <nav aria-label={t('reportAreas')} className="min-w-0 rounded-xl border bg-card p-5">
              <h2 className="text-base font-semibold tracking-tight">{t('reportsTitle')}</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">{t('reportsDescription')}</p>
              <ul className="mt-4 divide-y divide-border border-t border-border text-sm">
                {(['sales', 'finance', 'inventory', 'logistics'] as const).map(
                  (area): React.JSX.Element => (
                    <li key={area}>
                      <Link
                        href={`/dashboard/business-intelligence?from=${kpis.periodStart}&to=${kpis.periodEnd}#bi-${area}`}
                        className="group flex min-h-11 items-center justify-between gap-3 rounded-md px-1 py-2 font-medium text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                      >
                        <span>{t(`reportArea.${area}`)}</span>
                        <ChevronRight
                          aria-hidden="true"
                          className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                        />
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </nav>
          )}
        </aside>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <p className="tabular-nums">
          {t('snapshot', { at: date.format(new Date(overview.observedAt)) })}
        </p>
        <p>{t('timezone')}</p>
      </footer>
    </div>
  );
}
