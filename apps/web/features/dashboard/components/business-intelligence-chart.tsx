'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Bar, Line, ComposedChart, CartesianGrid, XAxis, YAxis, ReferenceLine } from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import type { BusinessIntelligenceReport } from '@canaldigital/packages/core';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  intelligenceMoney,
  minorToChartScale,
} from '@/features/dashboard/components/business-intelligence-format';
import { findIntelligenceDay } from '@/features/dashboard/components/business-intelligence-chart-data';

type Metric = 'revenue' | 'profit' | 'units';
const series = {
  revenue: ['revenueCents', 'previousRevenueCents'],
  profit: ['estimatedProfitCents', 'previousEstimatedProfitCents'],
  units: ['unitsSold', 'previousUnitsSold'],
} as const;

export function BusinessIntelligenceChart({
  report,
}: {
  report: BusinessIntelligenceReport;
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const locale = useLocale();
  const [metric, setMetric] = React.useState<Metric>('revenue');
  const [current, previous] = series[metric];
  const numberFormat = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const date = (value: string): string =>
    new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
      new Date(value),
    );
  const exact = (value: number): string =>
    metric === 'units'
      ? numberFormat.format(value)
      : intelligenceMoney(value, report.currency, locale);
  const compact = (value: number): string =>
    new Intl.NumberFormat(
      locale,
      metric === 'units'
        ? { notation: 'compact' }
        : {
            style: 'currency',
            currency: report.currency,
            notation: 'compact',
            maximumFractionDigits: 1,
          },
    ).format(metric === 'units' ? value : minorToChartScale(value, report.currency));

  const hasActivity =
    report.orderCount > 0 || report.daily.some((point): boolean => point.previousUnitsSold > 0);

  return (
    <Card className="min-w-0 gap-5 sm:[--card-spacing:--spacing(5)]">
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>{t('trend')}</CardTitle>
          <CardDescription className="mt-1">{t('trendHelp')}</CardDescription>
        </div>
        <div
          role="group"
          aria-label={t('chartMetric')}
          className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg bg-muted p-1"
        >
          {(['revenue', 'profit', 'units'] as const).map((value): React.JSX.Element => (
            <Button
              key={value}
              type="button"
              variant={metric === value ? 'outline' : 'ghost'}
              aria-pressed={metric === value}
              className="min-h-9 px-3 text-xs shadow-none"
              onClick={(): void => setMetric(value)}
            >
              {t(`chartMetrics.${value}`)}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div
          className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground"
          aria-label={t('legend')}
        >
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-3 rounded-sm bg-primary" aria-hidden="true" />
            {t('currentPeriod')}
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="w-5 border-t-2 border-dashed border-muted-foreground"
              aria-hidden="true"
            />
            {t('previousPeriod')}
          </span>
        </div>
        {!hasActivity ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm font-medium text-foreground">{t('noSalesTitle')}</p>
            <p className="max-w-sm text-xs text-muted-foreground">{t('noSalesHelp')}</p>
            <Link
              href="/dashboard/orders"
              className="mt-1 inline-flex min-h-9 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {t('viewOrders')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <ChartContainer
            className="h-64 w-full sm:h-72"
            config={{
              [current]: { label: t('currentPeriod'), color: 'var(--primary)' },
              [previous]: { label: t('previousPeriod'), color: 'var(--muted-foreground)' },
            }}
            aria-label={t('trend')}
          >
            <ComposedChart
              accessibilityLayer
              data={[...report.daily]}
              margin={{ left: 4, right: 12, top: 16, bottom: 4 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={date}
                minTickGap={44}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <YAxis
                width={80}
                tickCount={4}
                tickMargin={8}
                tickLine={false}
                axisLine={false}
                tickFormatter={compact}
              />
              <ReferenceLine y={0} stroke="var(--border)" />
              <ChartTooltip
                offset={18}
                allowEscapeViewBox={{ x: false, y: false }}
                wrapperStyle={{ zIndex: 30, pointerEvents: 'none' }}
                content={
                  <ChartTooltipContent
                    className="min-w-56"
                    labelFormatter={(value: unknown): string => {
                      const point = findIntelligenceDay(value, report.daily);
                      return point ? date(point.date) : t('date');
                    }}
                    formatter={(value, name, item): React.ReactNode => {
                      const point = findIntelligenceDay(item.payload, report.daily);
                      if (!point || typeof value !== 'number' || !Number.isFinite(value))
                        return null;
                      const prior = name === previous;
                      return (
                        <div className="flex w-full items-center justify-between gap-4 text-xs">
                          <span className="truncate text-muted-foreground">
                            {t(prior ? 'previousPeriod' : 'currentPeriod')} ·{' '}
                            {date(prior ? point.previousDate : point.date)}
                          </span>
                          <span className="shrink-0 whitespace-nowrap font-medium tabular-nums text-foreground">
                            {exact(value)}
                          </span>
                        </div>
                      );
                    }}
                  />
                }
              />
              <Bar
                dataKey={current}
                name={current}
                fill="var(--primary)"
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
                isAnimationActive={false}
              />
              <Line
                dataKey={previous}
                name={previous}
                type="linear"
                stroke="var(--muted-foreground)"
                strokeDasharray="5 4"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ChartContainer>
        )}
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{t('comparisonHelp')}</p>
        <details className="mt-3 border-t pt-2">
          <summary className="flex min-h-10 cursor-pointer items-center rounded-md text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-ring">
            {t('viewDaily')}
          </summary>
          <div className="mt-2 max-h-72 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('date')}</TableHead>
                  <TableHead className="text-right">{t('currentPeriod')}</TableHead>
                  <TableHead className="text-right">{t('previousPeriod')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.daily.map((point): React.JSX.Element => (
                  <TableRow key={point.date}>
                    <TableCell className="tabular-nums">
                      {date(point.date)}
                      <span className="block text-xs text-muted-foreground">
                        {date(point.previousDate)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {exact(point[current])}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {exact(point[previous])}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </details>
      </CardContent>
    </Card>
  );
}
