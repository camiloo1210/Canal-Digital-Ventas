'use client';

import * as React from 'react';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowUpRight, ChevronDown, CircleHelp, SlidersHorizontal } from 'lucide-react';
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

export function BusinessIntelligenceDashboard({
  report,
  filters,
}: {
  report: BusinessIntelligenceReport;
  filters?: React.ReactNode;
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const locale = useLocale();
  const money = (value: number): string => intelligenceMoney(value, report.currency, locale);
  const shortDate = (value: string): string =>
    new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
      new Date(value),
    );
  const moneyOrUnavailable = (value: number | null): string =>
    value === null ? t('unavailable') : money(value);
  const percentOrUnavailable = (value: number | null): string =>
    value === null ? t('unavailable') : intelligencePercent(value, locale);
  const count = new Intl.NumberFormat(locale);
  const areas = ['sales', 'finance', 'inventory', 'logistics'] as const;
  return (
    <div className="space-y-6">
      <section id="bi-sales" aria-labelledby="bi-sales-title" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="bi-sales-title" className="text-xl font-semibold tracking-tight">
            {t('areas.sales')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t('appliedPeriod', {
              from: shortDate(report.daily[0].date),
              to: shortDate(report.daily[report.daily.length - 1].date),
            })}
          </p>
        </div>
        <ReportMetrics
          metrics={[
            {
              label: t('revenue'),
              value: money(report.revenueCents),
              help:
                report.revenueChangeBps === null
                  ? t('noComparison')
                  : t('comparison', {
                      percent: intelligencePercent(report.revenueChangeBps, locale),
                    }),
            },
            {
              label: t('averageOrder'),
              value: moneyOrUnavailable(report.averageOrderCents),
              help: t('averageOrderHelp'),
            },
            {
              label: t('returningBuyers'),
              value: percentOrUnavailable(report.returningBuyerRateBps),
              help: t('returningBuyersHelp'),
            },
          ]}
        />
        {report.excludedCurrencyOrders > 0 && (
          <p role="status" className="text-sm text-muted-foreground">
            {t('currencyScope', {
              currency: report.currency,
              count: report.excludedCurrencyOrders,
            })}
          </p>
        )}
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">{t('completeDays')}</p>
          {filters && (
            <details id="bi-filters" className="group/report-filters">
              <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-md border bg-card px-3 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0" />
                <span>{t('filters')}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 shrink-0 group-open/report-filters:rotate-180"
                />
              </summary>
              <div className="mt-3">{filters}</div>
            </details>
          )}
          <nav aria-label={t('areasLabel')} className="flex flex-wrap gap-2">
            {areas.map((area): React.JSX.Element => (
              <a
                key={area}
                href={'#bi-' + area}
                className="inline-flex min-h-11 items-center rounded-md border bg-card px-3 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                {t(`areas.${area}`)}
              </a>
            ))}
          </nav>
        </div>
        <p className="text-sm text-muted-foreground">{t('conversionPending')}</p>
        {report.orderCount === 0 && (
          <p className="text-sm text-muted-foreground">
            {t('noSalesTitle')}. {t('noSalesHelp')}
          </p>
        )}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <BusinessIntelligenceChart report={report} />
          <BusinessIntelligenceRanking report={report} />
        </div>
      </section>
      <section
        id="bi-finance"
        aria-labelledby="bi-finance-title"
        className="scroll-mt-20 space-y-4"
      >
        <h2 id="bi-finance-title" className="text-xl font-semibold tracking-tight">
          {t('areas.finance')}
        </h2>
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
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>{t('operatingProfitPending')}</li>
          <li>{t('expensesPending')}</li>
          <li>{t('contributionPending')}</li>
        </ul>
      </section>
      <section
        id="bi-inventory"
        aria-labelledby="bi-inventory-title"
        className="scroll-mt-20 space-y-4"
      >
        <h2 id="bi-inventory-title" className="text-xl font-semibold tracking-tight">
          {t('areas.inventory')}
        </h2>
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
        <p className="text-sm text-muted-foreground">{t('turnoverPending')}</p>
        <Card id="bi-priorities" className="scroll-mt-20 sm:[--card-spacing:--spacing(5)]">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>{t('priorities')}</CardTitle>
              <Badge variant={report.restockCount > 0 ? 'destructive' : 'secondary'}>
                {t('priorityCount', { count: report.restockCount })}
              </Badge>
            </div>
            <CardDescription>{t('prioritiesHelp')}</CardDescription>
          </CardHeader>
          <CardContent>
            {report.priorities.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">{t('noPriorities')}</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {report.priorities.slice(0, 6).map((product): React.JSX.Element => (
                  <li key={product.id} className="flex flex-col rounded-lg border bg-muted/20 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="min-w-0 break-words font-medium">{product.name}</p>
                      <Badge variant="destructive">{t(`signals.${product.signal}`)}</Badge>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {product.coverageDays === null
                        ? t('noDemand')
                        : t('coverageHelp', { count: product.coverageDays })}
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {product.restockUnits > 0
                        ? t('buyUnits', { count: product.restockUnits })
                        : t('reviewDemand')}
                    </p>
                    <Link
                      href={`/dashboard/catalog/products/${product.id}/edit`}
                      className="mt-auto inline-flex min-h-11 items-center gap-1 pt-3 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {t('reviewProduct')}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {report.priorities.length > 6 && (
              <p className="mt-4 text-sm text-muted-foreground">
                {t('morePriorities', { count: report.priorities.length - 6 })}
              </p>
            )}
          </CardContent>
        </Card>
        <BusinessIntelligenceProducts
          key={intelligenceQueryKey(report.query)}
          products={report.products}
          currency={report.currency}
        />
      </section>
      <section
        id="bi-logistics"
        aria-labelledby="bi-logistics-title"
        className="scroll-mt-20 space-y-4"
      >
        <h2 id="bi-logistics-title" className="text-xl font-semibold tracking-tight">
          {t('areas.logistics')}
        </h2>
        <ReportMetrics
          metrics={[
            {
              label: t('cancellations'),
              value: percentOrUnavailable(report.cancellationRateBps),
              help: t('cancellationsHelp'),
            },
          ]}
        />
        <p className="text-sm text-muted-foreground">{t('deliveryPending')}</p>
        <BusinessIntelligenceOrders flow={report.orderFlow} />
      </section>
      <BusinessIntelligenceAdvisor query={report.query} />
      <details className="group rounded-xl border bg-card px-4 sm:px-5">
        <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-md py-4 font-medium focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          <CircleHelp className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>{t('methodology')}</span>
          <ChevronDown
            className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </summary>
        <div className="border-t pb-5 pt-4">
          <p className="mb-3 text-sm text-muted-foreground">{t('methodologyHelp')}</p>
          <ul className="list-disc space-y-3 pl-4 text-sm leading-relaxed text-muted-foreground">
            {(
              [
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
      <p className="text-xs text-muted-foreground">
        {t('updated', {
          date: new Intl.DateTimeFormat(locale, {
            dateStyle: 'medium',
            timeStyle: 'short',
            timeZone: 'UTC',
          }).format(new Date(report.observedAt)),
        })}
      </p>
    </div>
  );
}

function ReportMetrics({
  metrics,
}: {
  metrics: readonly { label: string; value: string; help: string }[];
}): React.JSX.Element {
  return (
    <dl className="grid divide-y rounded-xl border bg-card md:grid-flow-col md:auto-cols-fr md:divide-x md:divide-y-0">
      {metrics.map(({ label, value, help }): React.JSX.Element => (
        <div key={label} className="min-w-0 p-4 sm:p-5">
          <dt className="text-sm font-medium">{label}</dt>
          <dd className="mt-2 text-2xl font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere] sm:text-3xl">
            {value}
          </dd>
          <dd className="mt-1 text-sm text-muted-foreground">{help}</dd>
        </div>
      ))}
    </dl>
  );
}
