'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Bar,
  Line,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ReferenceLine,
  Rectangle,
  type BarShapeProps,
} from 'recharts';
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
  mode = 'interactive',
}: {
  report: BusinessIntelligenceReport;
  mode?: Exclude<Metric, 'units'> | 'interactive';
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const locale = useLocale();
  const [selectedMetric, setMetric] = React.useState<Metric>('revenue');
  const metric = mode === 'interactive' ? selectedMetric : mode;
  const [current, previous] = series[metric];
  const gradientId = React.useId();
  const numberFormat = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const dates = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  const date = (value: string): string => dates.format(new Date(value));
  const range = (from: string, to: string): string =>
    from === to ? date(from) : `${date(from)} – ${date(to)}`;
  const first = report.daily[0];
  const last = report.daily.at(-1);
  const title =
    mode === 'interactive' ? t('trend') : t(mode === 'profit' ? 'profitTrend' : 'salesTrend');
  const color =
    metric === 'profit'
      ? 'var(--success)'
      : metric === 'units'
        ? 'var(--chart-2)'
        : 'var(--primary)';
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
            notation: 'compact',
            maximumFractionDigits: 1,
          },
    ).format(metric === 'units' ? value : minorToChartScale(value, report.currency));

  const hasActivity =
    report.orderCount > 0 || report.daily.some((point): boolean => point.previousUnitsSold > 0);

  return (
    <Card className="min-w-0 gap-5 sm:[--card-spacing:--spacing(5)]">
      <CardHeader className="gap-2">
        <CardTitle role="heading" aria-level={mode === 'revenue' ? 2 : 3}>
          {title}
        </CardTitle>
        {mode === 'interactive' && (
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
                className="min-h-11 px-3 text-xs shadow-none"
                onClick={(): void => setMetric(value)}
              >
                {t(`chartMetrics.${value}`)}
              </Button>
            ))}
          </div>
        )}
        {mode === 'profit' && <CardDescription>{t('profitHelp')}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div
          className="mb-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs sm:flex sm:flex-wrap sm:gap-x-5 text-muted-foreground"
          aria-label={t('legend')}
        >
          <span className="inline-flex items-start gap-1.5 sm:items-center sm:gap-2">
            <span
              className="mt-1 h-2.5 w-3 shrink-0 rounded-sm sm:mt-0"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />
            <span>
              {t('currentPeriod')}
              {first && last && (
                <span className="block font-medium text-foreground tabular-nums sm:ml-1 sm:inline">
                  {range(first.date, last.date)}
                </span>
              )}
            </span>
          </span>
          <span className="inline-flex items-start gap-1.5 sm:items-center sm:gap-2">
            <span
              className="mt-2 w-3 shrink-0 border-t-2 border-dashed border-chart-5 sm:mt-0 sm:w-5"
              aria-hidden="true"
            />
            <span>
              {t('previousPeriod')}
              {first && last && (
                <span className="block font-medium text-foreground tabular-nums sm:ml-1 sm:inline">
                  {range(first.previousDate, last.previousDate)}
                </span>
              )}
            </span>
          </span>
        </div>
        {!hasActivity ? (
          <div className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-lg bg-muted/50 p-4 text-center sm:min-h-64">
            <p className="text-sm font-medium text-foreground">{t('noSalesTitle')}</p>
            <p className="max-w-sm text-xs text-muted-foreground">{t('noSalesHelp')}</p>
            <Link
              href="/dashboard/orders"
              className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {t('viewOrders')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <ChartContainer
            className="h-44 w-full sm:h-64"
            config={{
              [current]: { label: t('currentPeriod'), color },
              [previous]: { label: t('previousPeriod'), color: 'var(--chart-5)' },
            }}
            aria-label={title}
          >
            <ComposedChart
              accessibilityLayer
              data={[...report.daily]}
              margin={{ left: 4, right: 12, top: 16, bottom: 4 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" x2="0" y1="1" y2="0">
                  <stop offset="0%" stopColor={color} stopOpacity={0.48} />
                  <stop offset="100%" stopColor={color} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={date}
                minTickGap={28}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <YAxis
                width={48}
                tickCount={4}
                tickMargin={8}
                tickLine={false}
                axisLine={false}
                tickFormatter={compact}
                domain={[(min: number): number => Math.min(0, min), 'auto']}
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
                fill={`url(#${gradientId})`}
                shape={
                  metric === 'profit'
                    ? ({ x, y, width, height, value, fill }: BarShapeProps): React.JSX.Element => (
                        <Rectangle
                          x={x}
                          y={y}
                          width={width}
                          height={height}
                          radius={3}
                          fill={
                            typeof value === 'number' && value < 0 ? 'var(--destructive)' : fill
                          }
                        />
                      )
                    : undefined
                }
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
                isAnimationActive={false}
              />
              <Line
                dataKey={previous}
                name={previous}
                type="linear"
                stroke="var(--chart-5)"
                strokeDasharray="5 4"
                strokeWidth={2}
                dot={report.daily.length === 1}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ChartContainer>
        )}
        {hasActivity && (
          <details className="mt-1 border-t border-border">
            <summary className="flex min-h-11 cursor-pointer items-center rounded-md text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-ring">
              {t('viewDaily')}
            </summary>
            <p className="mb-2 text-xs leading-relaxed text-muted-foreground">
              {t('comparisonHelp')}
            </p>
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
        )}
      </CardContent>
    </Card>
  );
}
