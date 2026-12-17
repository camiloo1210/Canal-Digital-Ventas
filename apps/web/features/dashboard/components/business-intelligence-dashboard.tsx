'use client';

import * as React from 'react';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight, ArrowUpRight, ChevronDown, CircleHelp, Info } from 'lucide-react';
import type { BusinessIntelligenceReport } from '@canaldigital/packages/core';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BusinessIntelligenceChart } from '@/features/dashboard/components/business-intelligence-chart';
import { BusinessIntelligenceRanking } from '@/features/dashboard/components/business-intelligence-ranking';
import { BusinessIntelligenceAdvisor } from '@/features/dashboard/components/business-intelligence-advisor';
import { BusinessIntelligenceOrders } from '@/features/dashboard/components/business-intelligence-orders';
import { intelligenceQueryKey } from '@/features/dashboard/utils/business-intelligence-range';
import { BusinessIntelligenceProducts } from '@/features/dashboard/components/business-intelligence-products';
import {
  intelligenceMoney,
  intelligencePercent,
} from '@/features/dashboard/components/business-intelligence-format';
import { cn } from '@/lib/utils';

export type BusinessIntelligenceArea = 'summary' | 'sales' | 'finance' | 'inventory' | 'logistics';

const AREAS: readonly BusinessIntelligenceArea[] = [
  'summary',
  'sales',
  'finance',
  'inventory',
  'logistics',
];

const HASH_TO_AREA: Record<string, BusinessIntelligenceArea> = {
  '#bi-summary': 'summary',
  '#bi-sales': 'sales',
  '#bi-finance': 'finance',
  '#bi-inventory': 'inventory',
  '#bi-priorities': 'inventory',
  '#bi-products': 'inventory',
  '#bi-logistics': 'logistics',
  '#bi-orders': 'logistics',
};

function resolveAreaFromHash(hash: string): BusinessIntelligenceArea | null {
  return HASH_TO_AREA[hash] ?? null;
}

export function BusinessIntelligenceDashboard({
  report,
  filters,
  initialArea = 'summary',
}: {
  report: BusinessIntelligenceReport;
  filters?: React.ReactNode;
  initialArea?: BusinessIntelligenceArea;
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const locale = useLocale();
  const [activeArea, setActiveArea] = React.useState<BusinessIntelligenceArea>(initialArea);
  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  React.useEffect((): (() => void) => {
    const syncFromHash = (): void => {
      const matched = resolveAreaFromHash(window.location.hash);
      if (matched) setActiveArea(matched);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return (): void => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const selectArea = (area: BusinessIntelligenceArea): void => {
    setActiveArea(area);
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      const hash = area === 'summary' ? '' : `#bi-${area}`;
      const nextUrl = `${window.location.pathname}${window.location.search}${hash}`;
      window.history.replaceState(null, '', nextUrl);
    }
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number): void => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % AREAS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + AREAS.length) % AREAS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = AREAS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const targetArea = AREAS[nextIndex];
    selectArea(targetArea);
    tabRefs.current[targetArea]?.focus();
  };

  const money = (value: number): string => intelligenceMoney(value, report.currency, locale);
  const shortDate = (value: string): string =>
    new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
      new Date(value),
    );
  const moneyOrUnavailable = (value: number | null): string =>
    value === null ? t('unavailable') : money(value);
  const percentOrUnavailable = (value: number | null): string =>
    value === null ? t('unavailable') : intelligencePercent(value, locale);
  const count = new Intl.NumberFormat(locale, { useGrouping: 'always' });

  const revenueComparisonTone: 'positive' | 'negative' | 'neutral' =
    report.revenueChangeBps === null
      ? 'neutral'
      : report.revenueChangeBps > 0
        ? 'positive'
        : report.revenueChangeBps < 0
          ? 'negative'
          : 'neutral';

  const revenueComparisonHelp =
    report.revenueChangeBps === null
      ? t('noComparison')
      : t('comparison', {
          percent: intelligencePercent(report.revenueChangeBps, locale),
        });

  const periodRangeLabel =
    report.daily.length > 0
      ? t('appliedPeriod', {
          from: shortDate(report.daily[0].date),
          to: shortDate(report.daily[report.daily.length - 1].date),
        })
      : t('days', { count: report.query.days });

  const orderOrAovMetric: ReportMetricItem =
    report.orderCount > 1 && report.averageOrderCents !== null
      ? {
          label: t('averageOrder'),
          value: money(report.averageOrderCents),
          help: t('ordersCount', { count: report.orderCount }),
        }
      : {
          label: t('paidOrders'),
          value: count.format(report.orderCount),
          help:
            report.averageOrderCents !== null
              ? t('averageOrderInline', { value: money(report.averageOrderCents) })
              : t('averageOrderHelp'),
        };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div
          role="tablist"
          aria-label={t('areasLabel')}
          className="flex flex-wrap items-center gap-1.5"
        >
          {AREAS.map((area, index): React.JSX.Element => {
            const active = activeArea === area;
            return (
              <button
                key={area}
                ref={(node): void => {
                  tabRefs.current[area] = node;
                }}
                id={`bi-tab-${area}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`bi-${area}`}
                tabIndex={active ? 0 : -1}
                onClick={(): void => selectArea(area)}
                onKeyDown={(event): void => handleTabKeyDown(event, index)}
                className={cn(
                  'inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
                  active
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <span>{t(`areas.${area}`)}</span>
                {area === 'inventory' && report.restockCount > 0 && (
                  <span
                    className={cn(
                      'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
                      active
                        ? 'bg-background/20 text-background'
                        : 'bg-destructive/12 text-destructive',
                    )}
                  >
                    {count.format(report.restockCount)}
                  </span>
                )}
                {area === 'logistics' && report.orderFlow.stuckCount > 0 && (
                  <span
                    className={cn(
                      'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
                      active
                        ? 'bg-background/20 text-background'
                        : 'bg-destructive/12 text-destructive',
                    )}
                  >
                    {count.format(report.orderFlow.stuckCount)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted-foreground tabular-nums">{periodRangeLabel}</p>
          {filters}
        </div>
      </div>

      {report.excludedCurrencyOrders > 0 && (
        <p role="status" className="text-sm text-muted-foreground">
          {t('currencyScope', {
            currency: report.currency,
            count: report.excludedCurrencyOrders,
          })}
        </p>
      )}

      {activeArea === 'summary' && (
        <section
          id="bi-summary"
          role="tabpanel"
          aria-labelledby="bi-tab-summary"
          className="space-y-6"
        >
          <ReportMetrics
            metrics={[
              {
                label: t('revenue'),
                value: money(report.revenueCents),
                help: revenueComparisonHelp,
                tone: revenueComparisonTone,
              },
              {
                label: t('paidOrders'),
                value: count.format(report.orderCount),
                help:
                  report.averageOrderCents !== null
                    ? t('averageOrderInline', { value: money(report.averageOrderCents) })
                    : t('averageOrderHelp'),
              },
              {
                label: t('margin'),
                value: percentOrUnavailable(report.marginBps),
                help: `${t('profit')}: ${money(report.estimatedProfitCents)}`,
              },
              {
                label: t('restock'),
                value: count.format(report.restockCount),
                help: t('restockHelp', { count: report.query.leadTimeDays }),
              },
            ]}
          />

          <section aria-labelledby="bi-summary-areas" className="space-y-3">
            <h2 id="bi-summary-areas" className="text-sm font-medium text-muted-foreground">
              {t('summaryAreasTitle')}
            </h2>
            <div className="grid divide-y rounded-xl border bg-card sm:grid-cols-2 sm:divide-y-0">
              {(
                [
                  {
                    area: 'sales',
                    headline: money(report.revenueCents),
                    note: t('summarySalesNote', { orders: report.orderCount }),
                  },
                  {
                    area: 'finance',
                    headline: money(report.estimatedProfitCents),
                    note: t('summaryFinanceNote', {
                      margin: percentOrUnavailable(report.marginBps),
                    }),
                  },
                  {
                    area: 'inventory',
                    headline: money(report.inventoryCostCents),
                    note: t('summaryInventoryNote', { count: report.restockCount }),
                  },
                  {
                    area: 'logistics',
                    headline: percentOrUnavailable(report.cancellationRateBps),
                    note: t('summaryLogisticsNote', { count: report.orderFlow.stuckCount }),
                  },
                ] as const
              ).map((item, idx): React.JSX.Element => (
                <button
                  key={item.area}
                  type="button"
                  onClick={(): void => selectArea(item.area)}
                  className={cn(
                    'group flex cursor-pointer items-center justify-between gap-4 p-4 text-left transition-colors outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none sm:p-5',
                    idx % 2 === 1 && 'sm:border-l sm:border-border',
                    idx >= 2 && 'sm:border-t sm:border-border',
                  )}
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      {t(`areas.${item.area}`)}
                    </p>
                    <p className="text-xl font-semibold tracking-tight text-foreground tabular-nums">
                      {item.headline}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">{item.note}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
                    <span className="hidden sm:inline">{t('openSection')}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </button>
              ))}
            </div>
          </section>

          <BusinessIntelligenceAdvisor query={report.query} />
        </section>
      )}

      {activeArea === 'sales' && (
        <section id="bi-sales" role="tabpanel" aria-labelledby="bi-tab-sales" className="space-y-5">
          <SectionHeader
            title={t('areas.sales')}
            pendingLabel={t('pendingMetricsLabel')}
            pendingNotes={[t('conversionPending')]}
          />
          <ReportMetrics
            metrics={[
              {
                label: t('revenue'),
                value: money(report.revenueCents),
                help: revenueComparisonHelp,
                tone: revenueComparisonTone,
              },
              orderOrAovMetric,
              {
                label: t('returningBuyers'),
                value: percentOrUnavailable(report.returningBuyerRateBps),
                help: t('returningBuyersHelp'),
              },
            ]}
          />
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <BusinessIntelligenceChart report={report} />
            <BusinessIntelligenceRanking report={report} />
          </div>
        </section>
      )}

      {activeArea === 'finance' && (
        <section
          id="bi-finance"
          role="tabpanel"
          aria-labelledby="bi-tab-finance"
          className="space-y-5"
        >
          <SectionHeader
            title={t('areas.finance')}
            pendingLabel={t('pendingMetricsLabel')}
            pendingNotes={[
              t('operatingProfitPending'),
              t('expensesPending'),
              t('contributionPending'),
            ]}
          />
          <ReportMetrics
            metrics={[
              {
                label: t('profit'),
                value: money(report.estimatedProfitCents),
                help: t('profitHelp'),
              },
              {
                label: t('margin'),
                value: percentOrUnavailable(report.marginBps),
                help: t('marginHelp'),
              },
              {
                label: t('refunds'),
                value: moneyOrUnavailable(report.refundedCents),
                help: t('refundsHelp'),
              },
            ]}
          />
          <BusinessIntelligenceProducts
            key={`finance-${intelligenceQueryKey(report.query)}`}
            products={report.products}
            currency={report.currency}
            defaultView="performance"
          />
        </section>
      )}

      {activeArea === 'inventory' && (
        <section
          id="bi-inventory"
          role="tabpanel"
          aria-labelledby="bi-tab-inventory"
          className="space-y-5"
        >
          <SectionHeader
            title={t('areas.inventory')}
            pendingLabel={t('pendingMetricsLabel')}
            pendingNotes={[t('turnoverPending')]}
          />
          <ReportMetrics
            metrics={[
              {
                label: t('restock'),
                value: count.format(report.restockCount),
                help: t('restockHelp', { count: report.query.leadTimeDays }),
              },
              {
                label: t('stockValue'),
                value: money(report.inventoryCostCents),
                help: t('stockValueHelp'),
              },
              {
                label: t('unsoldInventory'),
                value: money(report.unsoldInventoryCents),
                help: t('unsoldInventoryHelp', { count: report.unsoldProductCount }),
              },
            ]}
          />
          <Card id="bi-priorities" className="scroll-mt-20 sm:[--card-spacing:--spacing(5)]">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>{t('priorities')}</CardTitle>
                <Badge
                  variant={report.restockCount > 0 ? 'destructive' : 'secondary'}
                  className="tabular-nums"
                >
                  {t('priorityCount', { count: report.restockCount })}
                </Badge>
              </div>
              <CardDescription>{t('prioritiesHelp')}</CardDescription>
            </CardHeader>
            <CardContent>
              {report.priorities.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground">{t('noPriorities')}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {report.priorities.slice(0, 6).map((product): React.JSX.Element => (
                    <li
                      key={product.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="min-w-0 break-words text-sm font-semibold text-foreground">
                            {product.name}
                          </p>
                          <Badge variant="destructive">{t(`signals.${product.signal}`)}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {product.coverageDays === null
                            ? t('noDemand')
                            : t('coverageHelp', { count: product.coverageDays })}
                          {' · '}
                          <span className="font-medium text-foreground">
                            {product.restockUnits > 0
                              ? t('buyUnits', { count: product.restockUnits })
                              : t('reviewDemand')}
                          </span>
                        </p>
                      </div>
                      <Link
                        href={`/dashboard/catalog/products/${product.id}/edit`}
                        className="inline-flex min-h-10 shrink-0 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {t('reviewProduct')}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {report.priorities.length > 6 && (
                <p className="mt-4 text-xs text-muted-foreground tabular-nums">
                  {t('morePriorities', { count: report.priorities.length - 6 })}
                </p>
              )}
            </CardContent>
          </Card>
          <BusinessIntelligenceProducts
            key={`inventory-${intelligenceQueryKey(report.query)}`}
            products={report.products}
            currency={report.currency}
            defaultView="inventory"
          />
        </section>
      )}

      {activeArea === 'logistics' && (
        <section
          id="bi-logistics"
          role="tabpanel"
          aria-labelledby="bi-tab-logistics"
          className="space-y-5"
        >
          <SectionHeader
            title={t('areas.logistics')}
            pendingLabel={t('pendingMetricsLabel')}
            pendingNotes={[t('deliveryPending')]}
          />
          <ReportMetrics
            metrics={[
              {
                label: t('cancellations'),
                value: percentOrUnavailable(report.cancellationRateBps),
                help: t('cancellationsHelp'),
              },
              {
                label: t('stuckTitle'),
                value: count.format(report.orderFlow.stuckCount),
                help: t('flowHelp', { count: report.orderFlow.totalOrders }),
              },
            ]}
          />
          <BusinessIntelligenceOrders flow={report.orderFlow} />
        </section>
      )}

      <details className="group rounded-xl border bg-card px-4 sm:px-5">
        <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-md py-3.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          <CircleHelp className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>{t('methodology')}</span>
          <ChevronDown
            className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </summary>
        <div className="border-t pb-5 pt-4">
          <p className="mb-3 text-sm text-muted-foreground">{t('methodologyHelp')}</p>
          <ul className="list-disc space-y-2.5 pl-4 text-sm leading-relaxed text-muted-foreground">
            {(
              [
                'periodHelp',
                'revenueMethod',
                'costMethod',
                'restockMethod',
                'signalsMethod',
                'variantsMethod',
              ] as const
            ).map((key): React.JSX.Element => (
              <li key={key}>{t(key)}</li>
            ))}
          </ul>
        </div>
      </details>

      <p suppressHydrationWarning className="text-xs text-muted-foreground tabular-nums">
        {t('updated', {
          date: new Intl.DateTimeFormat(locale, {
            dateStyle: 'medium',
            timeStyle: 'short',
          }).format(new Date(report.observedAt)),
        })}
      </p>
    </div>
  );
}

interface ReportMetricItem {
  readonly label: string;
  readonly value: string;
  readonly help: string;
  readonly tone?: 'positive' | 'negative' | 'neutral';
}

function ReportMetrics({ metrics }: { metrics: readonly ReportMetricItem[] }): React.JSX.Element {
  return (
    <dl className="grid divide-y rounded-xl border bg-card md:grid-flow-col md:auto-cols-fr md:divide-x md:divide-y-0">
      {metrics.map(({ label, value, help, tone = 'neutral' }): React.JSX.Element => (
        <div key={label} className="min-w-0 p-4 sm:p-5">
          <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
          <dd className="mt-2 text-2xl font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere] sm:text-3xl">
            {value}
          </dd>
          <dd
            className={cn(
              'mt-1 text-xs leading-relaxed tabular-nums sm:text-sm',
              tone === 'positive'
                ? 'font-medium text-emerald-700 dark:text-emerald-400'
                : tone === 'negative'
                  ? 'font-medium text-destructive'
                  : 'text-muted-foreground',
            )}
          >
            {help}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function SectionHeader({
  title,
  pendingLabel,
  pendingNotes,
}: {
  title: string;
  pendingLabel: string;
  pendingNotes: readonly string[];
}): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
      {pendingNotes.length > 0 && (
        <details className="group/info relative">
          <summary
            aria-label={pendingLabel}
            className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
          >
            <Info className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{pendingLabel}</span>
          </summary>
          <div className="absolute right-0 top-full z-30 mt-1.5 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-lg">
            <ul className="space-y-2 text-xs leading-relaxed text-muted-foreground">
              {pendingNotes.map((note): React.JSX.Element => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        </details>
      )}
    </div>
  );
}
