'use client';

import { HorizontalControlRail } from '@/components/ui/horizontal-control-rail';
import * as React from 'react';
import { TenantLink as Link, useTenantId } from '@/features/dashboard/components/tenant-scope';
import { useLocale, useTranslations } from 'next-intl';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  Clock,
  Info,
  Package,
  ReceiptText,
  ShoppingBag,
  UsersRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type {
  AdviceScope,
  BusinessIntelligenceReport,
  CustomerActivityGroup,
  IntelligenceSignal,
} from '@canaldigital/packages/core';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BusinessIntelligenceChart } from '@/features/dashboard/components/business-intelligence-chart';
import {
  BusinessIntelligenceDistribution,
  type DistributionSlice,
} from '@/features/dashboard/components/business-intelligence-distribution';
import { BusinessIntelligenceRanking } from '@/features/dashboard/components/business-intelligence-ranking';
import { BusinessIntelligenceAdvisor } from '@/features/dashboard/components/business-intelligence-advisor';
import { BusinessIntelligenceOrders } from '@/features/dashboard/components/business-intelligence-orders';
import { BusinessIntelligenceCustomers } from '@/features/dashboard/components/business-intelligence-customers';
import { intelligenceQueryKey } from '@/features/dashboard/utils/business-intelligence-range';
import { BusinessIntelligenceProducts } from '@/features/dashboard/components/business-intelligence-products';
import {
  intelligenceMoney,
  intelligencePercent,
} from '@/features/dashboard/components/business-intelligence-format';
import { cn } from '@/lib/utils';

export type BusinessIntelligenceArea = AdviceScope;

const AREAS: readonly BusinessIntelligenceArea[] = [
  'summary',
  'sales',
  'finance',
  'inventory',
  'logistics',
];

const INVENTORY_SIGNALS: Record<IntelligenceSignal, DistributionSlice['color']> = {
  outOfStock: 'red',
  restock: 'amber',
  healthy: 'green',
  noSales: 'violet',
  lowMargin: 'teal',
  inactive: 'neutral',
  variants: 'blue',
};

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
  customerGroup,
}: {
  report: BusinessIntelligenceReport;
  filters?: React.ReactNode;
  initialArea?: BusinessIntelligenceArea;
  customerGroup?: CustomerActivityGroup;
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const locale = useLocale();
  const tenantId = useTenantId();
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
      const hash = area === 'summary' && !customerGroup ? '' : `#bi-${area}`;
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
  const inventorySignals = new Map<IntelligenceSignal, number>();
  if (activeArea === 'inventory') {
    for (const product of report.products) {
      inventorySignals.set(product.signal, (inventorySignals.get(product.signal) ?? 0) + 1);
    }
  }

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
      : t('shortComparison', {
          percent: new Intl.NumberFormat(locale, {
            style: 'percent',
            maximumFractionDigits: 2,
            signDisplay: 'exceptZero',
          }).format(report.revenueChangeBps / 10_000),
        });

  const periodRangeLabel =
    report.daily.length > 0
      ? t('appliedPeriod', {
          from: shortDate(report.daily[0].date),
          to: shortDate(report.daily[report.daily.length - 1].date),
        })
      : t('days', { count: report.query.days });
  const advisorQuery = {
    ...report.query,
    endDate: report.daily.at(-1)?.date ?? report.query.endDate,
  };
  const advisor = (
    <BusinessIntelligenceAdvisor
      key={`${tenantId}:${activeArea}:${intelligenceQueryKey(advisorQuery)}`}
      query={advisorQuery}
      scope={activeArea}
    />
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <HorizontalControlRail activeKey={activeArea}>
          <div
            role="tablist"
            aria-label={t('areasLabel')}
            className="flex w-max items-center gap-1.5 whitespace-nowrap"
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
                    'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium sm:px-3.5 sm:text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <span>{t(`areas.${area}`)}</span>
                  {area === 'inventory' && report.restockCount > 0 && (
                    <span
                      className={cn(
                        'inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums',
                        active
                          ? 'bg-primary-foreground/20 text-primary-foreground'
                          : 'bg-warning/15 text-foreground',
                      )}
                    >
                      {count.format(report.restockCount)}
                    </span>
                  )}
                  {area === 'logistics' && report.orderFlow.stuckCount > 0 && (
                    <span
                      className={cn(
                        'inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums',
                        active
                          ? 'bg-primary-foreground/20 text-primary-foreground'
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
        </HorizontalControlRail>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-muted-foreground tabular-nums">{periodRangeLabel}</p>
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
          className="space-y-4 sm:space-y-5"
        >
          <ReportMetrics
            metrics={[
              {
                label: t('revenue'),
                icon: Wallet,
                value: money(report.revenueCents),
                help: revenueComparisonHelp,
                tone: revenueComparisonTone,
                trend: true,
                featured: true,
              },
              {
                label: t('paidOrders'),
                icon: ShoppingBag,
                value: count.format(report.orderCount),
                help:
                  report.averageOrderCents !== null
                    ? t('averageOrderInline', { value: money(report.averageOrderCents) })
                    : t('averageOrderHelp'),
              },
              {
                label: t('margin'),
                icon: ReceiptText,
                value: percentOrUnavailable(report.marginBps),
                help: `${t('profit')}: ${money(report.estimatedProfitCents)}`,
              },
              {
                label: t('restock'),
                icon: Package,
                value: count.format(report.restockCount),
                help: t('restockLeadSummary', { count: report.query.leadTimeDays }),
                tone: report.restockCount > 0 ? 'warning' : 'neutral',
              },
            ]}
          />

          {advisor}
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
            <BusinessIntelligenceChart report={report} mode="revenue" />
            <Card className="min-w-0 sm:[--card-spacing:--spacing(5)]">
              <CardHeader>
                <CardTitle role="heading" aria-level={2}>
                  {t('attentionTitle')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-border">
                  {(
                    [
                      {
                        area: 'inventory',
                        label: t('summaryInventoryNote', { count: report.restockCount }),
                        icon: Package,
                        tone:
                          report.restockCount > 0
                            ? 'bg-warning/15 text-foreground'
                            : 'bg-muted text-muted-foreground',
                      },
                      {
                        area: 'logistics',
                        label: t('summaryLogisticsNote', { count: report.orderFlow.stuckCount }),
                        icon: Clock,
                        tone:
                          report.orderFlow.stuckCount > 0
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-muted text-muted-foreground',
                      },
                    ] as const
                  ).map((item): React.JSX.Element => (
                    <li key={item.area}>
                      <button
                        type="button"
                        onClick={(): void => {
                          selectArea(item.area);
                          tabRefs.current[item.area]?.focus();
                        }}
                        className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-md py-2 text-left text-sm font-medium hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <span
                          className={cn(
                            'grid size-8 shrink-0 place-items-center rounded-lg',
                            item.tone,
                          )}
                        >
                          <item.icon className="size-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1 tabular-nums">{item.label}</span>
                        <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {activeArea === 'sales' && (
        <section id="bi-sales" role="tabpanel" aria-labelledby="bi-tab-sales" className="space-y-5">
          <SectionHeader
            title={t('areas.sales')}
            pendingLabel={t('conversionPendingLabel')}
            pendingNotes={[t('conversionPending')]}
          />
          {advisor}
          {report.customerActivity && (
            <BusinessIntelligenceCustomers
              activity={report.customerActivity}
              query={report.query}
              group={customerGroup}
            />
          )}
          <ReportMetrics
            metrics={[
              {
                label: t('revenue'),
                icon: Wallet,
                value: money(report.revenueCents),
                help: revenueComparisonHelp,
                tone: revenueComparisonTone,
                trend: true,
                featured: true,
              },
              {
                label: t('paidOrders'),
                icon: ShoppingBag,
                value: count.format(report.orderCount),
                help: t('unitsCount', { count: report.unitsSold }),
              },
              {
                label: t('averageOrder'),
                icon: ReceiptText,
                value: moneyOrUnavailable(report.averageOrderCents),
                help: t('averageOrderHelp'),
              },
              {
                label: t('returningBuyers'),
                icon: UsersRound,
                value: percentOrUnavailable(report.returningBuyerRateBps),
                help: t('returningBuyersHelp'),
              },
            ]}
          />
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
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
          {advisor}
          <ReportMetrics
            metrics={[
              {
                label: t('profit'),
                icon: Wallet,
                value: money(report.estimatedProfitCents),
                help: t('profitHelp'),
                featured: true,
                tone: report.estimatedProfitCents < 0 ? 'negative' : 'neutral',
              },
              {
                label: t('margin'),
                icon: ReceiptText,
                value: percentOrUnavailable(report.marginBps),
                help: t('marginHelp'),
                tone: report.marginBps !== null && report.marginBps < 0 ? 'negative' : 'neutral',
              },
              {
                label: t('refunds'),
                icon: ReceiptText,
                value: moneyOrUnavailable(report.refundedCents),
                help: t('refundsHelp'),
              },
            ]}
          />
          <BusinessIntelligenceChart report={report} mode="profit" />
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
          {advisor}
          <ReportMetrics
            metrics={[
              {
                label: t('inventoryDepleted'),
                icon: Package,
                value: count.format(inventorySignals.get('outOfStock') ?? 0),
                help: t('inventoryDepletedHelp'),
                tone: inventorySignals.has('outOfStock') ? 'negative' : 'neutral',
              },
              {
                label: t('inventoryRestockSoon'),
                icon: Package,
                value: count.format(inventorySignals.get('restock') ?? 0),
                help: t('inventoryRestockSoonHelp', { count: report.query.leadTimeDays }),
                tone: inventorySignals.has('restock') ? 'warning' : 'neutral',
              },
              {
                label: t('inventoryWithoutSales'),
                icon: Package,
                value: count.format(report.unsoldProductCount),
                help: t('inventoryWithoutSalesValue', {
                  value: money(report.unsoldInventoryCents),
                }),
                tone: report.unsoldProductCount > 0 ? 'noSales' : 'neutral',
              },
              {
                label: t('stockValue'),
                icon: Package,
                value: money(report.inventoryCostCents),
                help: t('stockValueHelp'),
              },
            ]}
          />
          <div className="grid items-start gap-4 xl:grid-cols-2">
            <Card className="min-w-0 sm:[--card-spacing:--spacing(5)]">
              <CardHeader>
                <CardTitle role="heading" aria-level={3}>
                  {t('inventorySignalsTitle')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <BusinessIntelligenceDistribution
                  slices={(Object.keys(INVENTORY_SIGNALS) as IntelligenceSignal[]).map(
                    (signal): DistributionSlice => ({
                      label: t(`signals.${signal}`),
                      count: inventorySignals.get(signal) ?? 0,
                      color: INVENTORY_SIGNALS[signal],
                    }),
                  )}
                  totalLabel={t('productCountLabel')}
                  number={count}
                  empty={t('noProducts')}
                />
              </CardContent>
            </Card>
            <Card id="bi-priorities" className="scroll-mt-20 sm:[--card-spacing:--spacing(5)]">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>{t('priorities')}</CardTitle>
                  <Badge
                    variant="secondary"
                    className={cn(
                      'tabular-nums',
                      report.restockCount > 0 && 'bg-warning/15 text-foreground',
                    )}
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
                            <p className="min-w-0 text-sm [overflow-wrap:anywhere] font-semibold text-foreground">
                              {product.name}
                            </p>
                            <Badge
                              variant={
                                product.signal === 'outOfStock' ? 'destructive' : 'secondary'
                              }
                              className={
                                product.signal === 'restock'
                                  ? 'bg-warning/15 text-foreground'
                                  : undefined
                              }
                            >
                              {t(`signals.${product.signal}`)}
                            </Badge>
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
                          className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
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
          </div>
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
          {advisor}
          <ReportMetrics
            metrics={[
              {
                label: t('cancellations'),
                icon: ReceiptText,
                value: percentOrUnavailable(report.cancellationRateBps),
                help: t('cancellationsHelp'),
              },
              {
                label: t('stuckTitle'),
                icon: Clock,
                value: count.format(report.orderFlow.stuckCount),
                help: t('stuckThreshold', { hours: report.orderFlow.stuckThresholdHours }),
                tone: report.orderFlow.stuckCount > 0 ? 'negative' : 'neutral',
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
  readonly icon: LucideIcon;
  readonly featured?: boolean;
  readonly trend?: boolean;
  readonly tone?: 'positive' | 'negative' | 'warning' | 'noSales' | 'neutral';
}

function ReportMetrics({ metrics }: { metrics: readonly ReportMetricItem[] }): React.JSX.Element {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-2.5 sm:gap-4',
        metrics.length === 4 && 'xl:grid-cols-4',
        metrics.length === 3 && 'md:grid-cols-3',
      )}
    >
      {metrics.map(
        ({
          label,
          value,
          help,
          icon: Icon,
          featured,
          trend,
          tone = 'neutral',
        }): React.JSX.Element => (
          <div
            key={label}
            className={cn(
              'flex min-w-0 flex-col items-start gap-1.5 rounded-xl border bg-card p-3 sm:gap-2 sm:p-4',
              featured && 'border-primary/20 bg-primary/5',
            )}
          >
            <dt className="flex min-h-8 items-center gap-1.5 text-[13px] leading-tight font-medium sm:gap-2 sm:text-sm">
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-md sm:size-8',
                  tone === 'negative'
                    ? 'bg-destructive/10 text-destructive'
                    : tone === 'warning'
                      ? 'bg-warning/15 text-foreground'
                      : tone === 'noSales'
                        ? 'bg-chart-5/15 text-foreground'
                        : 'bg-primary/10 text-primary',
                )}
              >
                <Icon className="size-3.5 sm:size-4" aria-hidden="true" />
              </span>
              {label}
            </dt>
            <dd className="text-lg leading-tight font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere] min-[23.4375rem]:text-xl sm:text-2xl">
              {value}
            </dd>
            <dd
              className={cn(
                'inline-flex gap-1 text-xs leading-snug tabular-nums',
                tone === 'positive'
                  ? 'rounded-md bg-success/10 px-1.5 py-0.5 font-medium text-success'
                  : tone === 'negative'
                    ? 'rounded-md bg-destructive/10 px-1.5 py-0.5 font-medium text-destructive'
                    : 'text-muted-foreground',
              )}
            >
              {trend && tone === 'positive' && (
                <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
              )}
              {trend && tone === 'negative' && (
                <ArrowDownRight aria-hidden="true" className="size-3.5 shrink-0" />
              )}
              <span className="min-w-0 [overflow-wrap:anywhere]">{help}</span>
            </dd>
          </div>
        ),
      )}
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
        <details className="group/info relative ml-auto max-w-full">
          <summary
            aria-label={pendingLabel}
            className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
          >
            <Info className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{pendingLabel}</span>
          </summary>
          <div className="mt-1.5 w-80 max-w-full sm:absolute sm:right-0 sm:top-full sm:z-30 sm:max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-lg">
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
