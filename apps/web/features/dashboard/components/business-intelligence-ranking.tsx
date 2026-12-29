'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';
import type { BusinessIntelligenceReport } from '@canaldigital/packages/core';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { intelligenceMoney } from '@/features/dashboard/components/business-intelligence-format';

const RANK_COLORS = [
  'bg-primary',
  'bg-chart-2',
  'bg-chart-5',
  'bg-chart-3',
  'bg-primary/60',
] as const;

export function BusinessIntelligenceRanking({
  report,
}: {
  report: BusinessIntelligenceReport;
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const locale = useLocale();
  const [metric, setMetric] = React.useState<'revenue' | 'units'>('revenue');
  const products = report.productRankings[metric];
  const key = metric === 'revenue' ? 'revenueCents' : 'unitsSold';
  const numberFormat = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const exact = (value: number): string =>
    metric === 'revenue'
      ? intelligenceMoney(value, report.currency, locale)
      : numberFormat.format(value);
  const maxValue = Math.max(1, ...products.map((product): number => product[key]));

  return (
    <Card className="min-w-0 sm:[--card-spacing:--spacing(5)]">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>{t('rankingTitle')}</CardTitle>
          <CardDescription className="mt-1">{t('rankingHelp')}</CardDescription>
        </div>
        <div
          role="group"
          aria-label={t('rankingMetric')}
          className="flex w-fit gap-1 rounded-lg bg-muted p-1"
        >
          {(['revenue', 'units'] as const).map((value): React.JSX.Element => (
            <Button
              key={value}
              type="button"
              variant={metric === value ? 'outline' : 'ghost'}
              aria-pressed={metric === value}
              className="min-h-11 px-3 text-xs shadow-none"
              onClick={(): void => setMetric(value)}
            >
              {t(`chartMetrics.${value}`)}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 text-center">
            <p className="max-w-xs text-sm text-muted-foreground">{t('rankingEmpty')}</p>
            <Link
              href="/dashboard/catalog/products"
              className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {t('reviewCatalog')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <>
            <ol className="divide-y divide-border">
              {products.map((product, index): React.JSX.Element => {
                const value = product[key];
                const pct = (value / maxValue) * 100;
                return (
                  <li key={product.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="w-4 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                          {index + 1}
                        </span>
                        <Link
                          href={`/dashboard/catalog/products/${product.id}/edit`}
                          className="flex min-h-11 min-w-0 items-center text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [overflow-wrap:anywhere]"
                        >
                          {product.name}
                        </Link>
                      </div>
                      <span className="shrink-0 max-w-[50%] text-right text-sm font-semibold tabular-nums text-foreground [overflow-wrap:anywhere]">
                        {exact(value)}
                      </span>
                    </div>
                    <div className="pl-6">
                      <div className="mx-1.5 h-1.5 rounded-full bg-muted" aria-hidden="true">
                        <div
                          className={cn(
                            'relative h-full rounded-full',
                            RANK_COLORS[index] ?? 'bg-primary',
                          )}
                          style={{ width: `${pct}%` }}
                        >
                          {value > 0 && (
                            <span
                              className={cn(
                                'absolute top-1/2 right-0 size-3 -translate-y-1/2 translate-x-1/2 rounded-full ring-2 ring-card',
                                RANK_COLORS[index] ?? 'bg-primary',
                              )}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">
              {t(metric === 'revenue' ? 'rankingSalesUnit' : 'rankingUnitsUnit', {
                currency: report.currency,
              })}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
