'use client';

import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ClockAlert,
  Trophy,
  UserRoundMinus,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type {
  CustomerActivity,
  CustomerActivityGroup,
  IntelligenceQuery,
} from '@canaldigital/packages/core';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { intelligenceRangeStart } from '@/features/dashboard/utils/business-intelligence-range';
import { cn } from '@/lib/utils';

const appearance = {
  top: {
    icon: Trophy,
    surface: 'border-success/25 bg-success/5',
    badge: 'bg-success/12 text-success',
  },
  followUp: {
    icon: ClockAlert,
    surface: 'border-warning/35 bg-warning/5',
    badge: 'bg-warning/18 text-foreground',
  },
  lapsed: {
    icon: UserRoundMinus,
    surface: 'border-destructive/25 bg-destructive/5',
    badge: 'bg-destructive/10 text-destructive',
  },
} as const;
const groups = Object.keys(appearance) as CustomerActivityGroup[];

function customerHref(query: IntelligenceQuery, group: CustomerActivityGroup, page = 1): string {
  const params = new URLSearchParams({
    leadTimeDays: String(query.leadTimeDays),
    targetCoverageDays: String(query.targetCoverageDays),
    customerGroup: group,
  });
  const start = intelligenceRangeStart(query);
  if (start && query.endDate) {
    params.set('from', start);
    params.set('to', query.endDate);
  } else {
    params.set('days', String(query.days));
  }
  if (page > 1) params.set('customerPage', String(page));
  return `/dashboard/business-intelligence?${params}#bi-sales`;
}

export function BusinessIntelligenceCustomers({
  activity,
  query,
  group,
}: {
  activity: CustomerActivity;
  query: IntelligenceQuery;
  group?: CustomerActivityGroup;
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence.customers');
  const locale = useLocale();
  const number = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const active =
    group ?? (activity.groups.followUp ? 'followUp' : activity.groups.lapsed ? 'lapsed' : 'top');
  const result = activity.groups[active];
  const isTop = active === 'top';
  const pages = result ? Math.ceil(result.total / activity.pageSize) : 0;
  const cutoff = date.format(new Date(activity.asOf));
  const thresholdLabels = {
    top: t('top.basis'),
    followUp: t('followUp.basis', { min: activity.followUpDays, max: activity.lapsedDays - 1 }),
    lapsed: t('lapsed.basis', { min: activity.lapsedDays }),
  };
  const pageLink =
    'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring';

  return (
    <section aria-labelledby="bi-customer-heading" className="min-w-0 space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h3 id="bi-customer-heading" className="text-base font-semibold tracking-tight">
          {t('title')}
        </h3>
        <p className="text-xs text-muted-foreground tabular-nums">{t('asOf', { date: cutoff })}</p>
      </div>
      <nav aria-label={t('groups')} className="grid grid-cols-3 gap-2 sm:gap-3">
        {groups.map((key): React.JSX.Element => {
          const { icon: Icon, surface, badge } = appearance[key];
          const overview = activity.groups[key];
          return (
            <Link
              key={key}
              href={customerHref(query, key)}
              scroll={false}
              prefetch={false}
              aria-current={active === key ? 'page' : undefined}
              aria-controls="bi-customer-list"
              className={cn(
                'group flex min-w-0 flex-col gap-1.5 rounded-xl border p-2 outline-none transition-colors hover:border-primary/55 focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-primary aria-[current=page]:ring-1 aria-[current=page]:ring-primary motion-reduce:transition-none sm:p-4',
                overview ? surface : 'bg-card',
              )}
            >
              <span className="flex items-center justify-between gap-1">
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-md sm:size-8',
                    overview ? badge : 'bg-muted text-muted-foreground',
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5 sm:size-4" />
                </span>
                <span className="text-lg leading-none font-semibold tabular-nums [overflow-wrap:anywhere] sm:text-3xl">
                  {number.format(overview?.total ?? 0)}
                </span>
              </span>
              <span className="text-[13px] leading-tight font-semibold [overflow-wrap:anywhere] sm:text-sm">
                {t(`${key}.label`)}
              </span>
              <span className="text-xs leading-tight text-muted-foreground tabular-nums">
                {thresholdLabels[key]}
              </span>
              {overview && (
                <span
                  className="truncate text-xs font-medium sm:text-sm"
                  title={overview.firstCustomerName}
                >
                  {overview.firstCustomerName}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div id="bi-customer-list" className="min-w-0 rounded-xl border bg-card px-3 sm:px-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3">
          <h4 className="text-sm font-semibold">{t(`${active}.heading`)}</h4>
          {result && (
            <span aria-live="polite" className="text-xs text-muted-foreground tabular-nums">
              {t('range', {
                from: result.rows[0].rank,
                to: result.rows[result.rows.length - 1].rank,
                total: result.total,
              })}
            </span>
          )}
        </div>
        {result ? (
          <ol start={result.rows[0].rank} className="divide-y divide-border border-t">
            {result.rows.map((customer): React.JSX.Element => (
              <li key={customer.lastOrderId}>
                <Link
                  href={`/dashboard/orders?order=${customer.lastOrderId}`}
                  prefetch={false}
                  title={t('openOrder')}
                  className="group flex min-h-14 min-w-0 items-center gap-2 rounded-md py-2.5 outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring sm:gap-3"
                >
                  {isTop && (
                    <span
                      aria-hidden="true"
                      className="w-5 shrink-0 text-center text-xs font-medium text-muted-foreground tabular-nums sm:w-7"
                    >
                      {number.format(customer.rank)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                      <span className="min-w-0 text-sm font-semibold [overflow-wrap:anywhere]">
                        {customer.name}
                      </span>
                      <span
                        className={cn(
                          'rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums',
                          appearance[active].badge,
                        )}
                      >
                        {isTop
                          ? t('orders', { count: customer.periodOrders })
                          : t('idleDays', { count: customer.daysSincePurchase })}
                      </span>
                    </div>
                    {isTop ? (
                      <div aria-hidden="true" className="mt-1.5 h-1.5 rounded-full bg-success/10">
                        <div
                          className="h-full rounded-full bg-success/75"
                          style={{ width: `${(100 * customer.periodOrders) / result.maxOrders}%` }}
                        />
                      </div>
                    ) : (
                      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                        {t('lastPurchase', {
                          date: date.format(new Date(customer.lastPurchaseDate)),
                        })}
                      </p>
                    )}
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground group-hover:text-primary"
                  />
                  <span className="sr-only">{t('openOrder')}</span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="border-t py-4 text-sm text-muted-foreground">{t(`${active}.empty`)}</p>
        )}
        {result && pages > 1 && (
          <nav
            aria-label={t('pagination')}
            className="flex items-center justify-end gap-1 border-t py-1"
          >
            {result.page > 1 && (
              <Link
                href={customerHref(query, active, result.page - 1)}
                scroll={false}
                prefetch={false}
                aria-label={t('previous')}
                className={pageLink}
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
              </Link>
            )}
            <span className="text-xs text-muted-foreground tabular-nums">
              {t('page', { page: result.page, pages })}
            </span>
            {result.page < pages && (
              <Link
                href={customerHref(query, active, result.page + 1)}
                scroll={false}
                prefetch={false}
                aria-label={t('next')}
                className={pageLink}
              >
                <ChevronRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
