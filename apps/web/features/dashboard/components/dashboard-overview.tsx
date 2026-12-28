import * as React from 'react';
import NextLink from 'next/link';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { getLocale, getTranslations } from 'next-intl/server';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Minus,
  ReceiptText,
  ShoppingBag,
  UsersRound,
  Wallet,
} from 'lucide-react';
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
import { DashboardRevenueChart } from '@/features/dashboard/components/dashboard-revenue-chart';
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
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  });
  const shortDate = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year:
      kpis.previousPeriodStart.slice(0, 4) === kpis.periodEnd.slice(0, 4) ? undefined : '2-digit',
    timeZone: 'UTC',
  });

  const formatRange = (start: string, end: string): string =>
    shortDate.formatRange(new Date(start), new Date(end));
  const currentDates = formatRange(kpis.periodStart, kpis.periodEnd);
  const previousDates = formatRange(kpis.previousPeriodStart, kpis.previousPeriodEnd);

  const periodMetrics = [
    {
      key: 'periodRevenue',
      icon: Wallet,
      label: t('kpiPeriodRevenue'),
      value: formatMoney(kpis.revenueCents, kpis.currency, locale),
      comparison: kpis.revenueChangeBps,
      accent: 'bg-primary/10 text-primary',
    },
    {
      key: 'periodOrders',
      icon: ShoppingBag,
      label: t('kpiPeriodOrders'),
      value: number.format(kpis.orderCount),
      comparison: kpis.orderChangeBps,
      accent: 'bg-chart-2/15 text-foreground',
    },
    {
      key: 'averageOrder',
      icon: ReceiptText,
      label: t('kpiAverageOrder'),
      value: formatMoney(kpis.averageOrderValueCents, kpis.currency, locale),
      comparison: kpis.averageOrderChangeBps,
      accent: 'bg-chart-5/15 text-foreground',
      missing: kpis.averageOrderValueCents === null ? t('kpiAverageOrderEmpty') : undefined,
    },
    {
      key: 'buyingCustomers',
      icon: UsersRound,
      label: t('kpiBuyingCustomers'),
      value: number.format(kpis.buyingCustomers),
      comparison: kpis.buyingCustomersChangeBps,
      accent: 'bg-chart-3/15 text-foreground',
    },
  ];

  const hasRevenue = overview.revenueTrend.some(
    (bucket): boolean => bucket.revenueCents !== 0 || bucket.previousRevenueCents !== 0,
  );

  const queues = [
    {
      status: 'paid',
      label: t('paid'),
      count: overview.awaitingPreparation,
      color: '--primary',
      marker: 'bg-primary',
    },
    {
      status: 'processing',
      label: t('processing'),
      count: overview.processing,
      color: '--chart-2',
      marker: 'bg-chart-2',
    },
    {
      status: 'pending_payment',
      label: t('pendingPayment'),
      count: overview.pendingPayment,
      color: '--warning',
      marker: 'bg-warning',
    },
  ];

  const queueTotal = queues.reduce((total, queue): number => total + queue.count, 0);
  let offset = 0;
  const queueSegments = queues.map((queue): string => {
    const start = offset;
    offset += queue.count;
    return `var(${queue.color}) ${start / Math.max(1, queueTotal)}turn ${offset / Math.max(1, queueTotal)}turn`;
  });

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
          className="inline-flex min-h-11 max-w-full items-center font-medium sm:min-h-0 text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            {currentDates}
            <span className="ml-2 text-muted-foreground/85">
              {t('comparedWithDates', { dates: previousDates })}
            </span>
          </p>
        </div>

        {kpis.excludedCurrencyOrders > 0 && (
          <p role="status" className="rounded-lg border bg-card p-3 text-sm text-muted-foreground">
            {t('currencyScope', { currency: kpis.currency, count: kpis.excludedCurrencyOrders })}
          </p>
        )}

        <dl className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
          {periodMetrics.map((metric): React.JSX.Element => {
            const change = metric.comparison;
            const Direction =
              change === null || change === 0 ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;
            const changeClass =
              change === null || change === 0
                ? 'bg-muted text-muted-foreground'
                : change > 0
                  ? 'bg-success/10 text-success'
                  : 'bg-destructive/10 text-destructive';

            return (
              <div
                key={metric.key}
                className={cn(
                  'flex min-w-0 flex-col items-start gap-1.5 rounded-xl border bg-card p-3 sm:gap-2 sm:p-4',
                  metric.key === 'periodRevenue' && 'border-primary/20 bg-primary/5',
                )}
              >
                <dt className="flex min-h-8 items-center gap-1.5 text-[13px] leading-tight font-medium text-foreground sm:gap-2 sm:text-sm">
                  <span
                    className={cn(
                      'grid size-6 shrink-0 place-items-center rounded-md sm:size-8 sm:rounded-lg',
                      metric.accent,
                    )}
                  >
                    <metric.icon className="size-3.5 sm:size-4" aria-hidden="true" />
                  </span>
                  {metric.label}
                </dt>
                <dd
                  className={cn(
                    'text-lg leading-tight font-semibold tracking-tight text-foreground tabular-nums [overflow-wrap:anywhere] min-[23.4375rem]:text-xl sm:text-2xl',
                    metric.key === 'periodRevenue' && 'xl:text-3xl',
                  )}
                >
                  {metric.value}
                </dd>
                <dd className="min-w-0 text-xs tabular-nums">
                  {change === null ? (
                    <span className="text-muted-foreground">
                      {metric.missing ?? t('kpiNoComparison')}
                    </span>
                  ) : (
                    <span
                      className={cn(
                        'inline-flex max-w-full items-center gap-1 rounded-md px-1.5 py-0.5 font-medium',
                        changeClass,
                      )}
                    >
                      <Direction className="size-3 shrink-0" aria-hidden="true" />
                      <span className="[overflow-wrap:anywhere]">
                        {percent.format(change / 10000)}
                      </span>
                      <span className="sr-only"> · {t('previousPeriod')}</span>
                    </span>
                  )}
                  {metric.key === 'buyingCustomers' && (
                    <span className="mt-1 block text-muted-foreground">
                      {t('kpiBuyingCustomersContext', { total: kpis.totalCustomers })}
                    </span>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
        {salesFilters}
      </section>

      <div className="grid min-w-0 gap-4 lg:grid-cols-12 lg:gap-5">
        <section
          aria-labelledby="dashboard-revenue-trend"
          className="min-w-0 rounded-xl border bg-card p-4 sm:p-5 lg:col-span-7"
        >
          <h2 id="dashboard-revenue-trend" className="text-base font-semibold tracking-tight">
            {t('revenueTrendTitle')}
          </h2>
          <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-2 sm:gap-x-7">
            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span aria-hidden="true" className="w-4 shrink-0 border-t-2 border-primary" />
                {t('currentPeriod')}
              </dt>
              <dd className="mt-0.5 text-sm font-semibold tabular-nums [overflow-wrap:anywhere]">
                {formatMoney(kpis.revenueCents, kpis.currency, locale)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="w-4 shrink-0 border-t-2 border-dashed border-chart-5"
                />
                {t('previousPeriod')}
              </dt>
              <dd className="mt-0.5 text-sm font-semibold tabular-nums [overflow-wrap:anywhere]">
                {formatMoney(kpis.previousRevenueCents, kpis.currency, locale)}
              </dd>
            </div>
          </dl>
          {hasRevenue ? (
            <div className="mt-3">
              <DashboardRevenueChart trend={overview.revenueTrend} currency={kpis.currency} />
              <details className="group mt-1 border-t border-border">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-sm text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                  {t('trendDetails')}
                  <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
                </summary>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead scope="col">{t('currentPeriod')}</TableHead>
                      <TableHead scope="col">{t('previousPeriod')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {overview.revenueTrend.map((bucket): React.JSX.Element => (
                      <TableRow key={bucket.start} className="tabular-nums">
                        <TableCell className="whitespace-normal">
                          <span className="block text-xs text-muted-foreground">
                            {formatRange(bucket.start, bucket.end)}
                          </span>
                          {formatMoney(bucket.revenueCents, kpis.currency, locale)}
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          <span className="block text-xs text-muted-foreground">
                            {formatRange(bucket.previousStart, bucket.previousEnd)}
                          </span>
                          {formatMoney(bucket.previousRevenueCents, kpis.currency, locale)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </details>
            </div>
          ) : (
            <p className="mt-4 grid min-h-48 place-items-center rounded-lg bg-muted/50 p-4 text-center text-sm text-muted-foreground">
              {t('trendEmpty')}
            </p>
          )}
        </section>

        <section
          aria-labelledby="dashboard-order-queues"
          className="min-w-0 rounded-xl border bg-card p-4 sm:p-5 lg:col-span-5"
        >
          <h2 id="dashboard-order-queues" className="text-base font-semibold tracking-tight">
            {t('ordersTitle')}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
            <div
              className="mx-auto grid size-24 shrink-0 place-items-center rounded-full bg-muted xl:size-28"
              style={
                queueTotal > 0
                  ? { backgroundImage: `conic-gradient(${queueSegments.join(', ')})` }
                  : undefined
              }
            >
              <div className="grid size-[76%] content-center justify-items-center rounded-full bg-card text-center leading-tight">
                <div className="text-lg font-semibold tabular-nums">
                  {number.format(queueTotal)}
                </div>
                <div className="text-xs text-muted-foreground">{t('openOrders')}</div>
              </div>
            </div>
            <ul className="min-w-40 flex-1 divide-y divide-border">
              {queues.map((queue): React.JSX.Element => {
                const rowClass =
                  'grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 rounded-md px-1.5 py-1 text-sm';
                const rowContent = (
                  <>
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={cn('size-2 shrink-0 rounded-full', queue.marker)}
                      />
                      <span>{queue.label}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{number.format(queue.count)}</span>
                  </>
                );

                return (
                  <li key={queue.status}>
                    {access.orders ? (
                      <Link
                        href={'/dashboard/orders?status=' + queue.status}
                        className={cn(
                          rowClass,
                          'font-medium hover:bg-muted/50 hover:underline focus-visible:outline-2 focus-visible:outline-ring',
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
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
            <p className="tabular-nums">{t('shippedCount', { count: overview.shipped })}</p>
            {overview.awaitingPreparation === 0 && overview.processing === 0 && (
              <p className="inline-flex items-center gap-1.5 text-foreground/80">
                <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0 text-success" />
                {t('caughtUp')}
              </p>
            )}
          </div>
          {access.orders && (
            <Link
              href="/dashboard/orders"
              className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {t('allOrders')}
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          )}
        </section>

        <section
          aria-labelledby="dashboard-recent-orders"
          className="min-w-0 rounded-xl border bg-card p-4 sm:p-5 lg:col-span-7"
        >
          <div className="mb-4 space-y-0.5">
            <h2 id="dashboard-recent-orders" className="text-base font-semibold tracking-tight">
              {t('recentTitle')}
            </h2>
            <p className="text-xs text-muted-foreground">{t('recentDescription')}</p>
          </div>

          {overview.recentOrders.length === 0 ? (
            <Empty className="min-h-44 rounded-lg bg-muted/40">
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
                  <li key={order.id} className="space-y-1 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-3">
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
        <section
          aria-labelledby="dashboard-catalog-health"
          className="min-w-0 rounded-xl border bg-card p-4 sm:p-5 lg:col-span-5"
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
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {catalogAction.label}
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          )}
        </section>

        {access.reports && (
          <nav
            aria-label={t('reportAreas')}
            className="min-w-0 rounded-xl border bg-card p-4 sm:p-5 lg:col-span-12"
          >
            <h2 className="text-base font-semibold tracking-tight">{t('reportsTitle')}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{t('reportsDescription')}</p>
            <ul className="mt-3 grid divide-y divide-border text-sm sm:grid-cols-2 sm:gap-x-5 sm:divide-y-0 xl:grid-cols-4">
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
