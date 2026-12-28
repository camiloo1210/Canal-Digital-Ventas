'use client';

import { useId } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import type { DashboardOverviewRevenueBucket } from '@canaldigital/packages/core';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { minorToChartScale } from '@/features/dashboard/components/business-intelligence-format';
import { formatMoney } from '@/lib/money';

export function DashboardRevenueChart({
  trend,
  currency,
}: {
  trend: readonly DashboardOverviewRevenueBucket[];
  currency: string;
}): React.JSX.Element {
  const t = useTranslations('AdminOverview');
  const locale = useLocale();
  const gradientId = useId();
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const compact = new Intl.NumberFormat(locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  });
  const dayLabel = (value: string): string => day.format(new Date(value));
  const rangeLabel = (start: string, end: string): string =>
    day.formatRange(new Date(start), new Date(end));

  return (
    <ChartContainer
      className="h-44 w-full sm:h-56"
      config={{
        revenueCents: { label: t('currentPeriod'), color: 'var(--primary)' },
        previousRevenueCents: { label: t('previousPeriod'), color: 'var(--chart-5)' },
      }}
    >
      <AreaChart
        accessibilityLayer
        aria-label={t('revenueTrendTitle')}
        data={[...trend]}
        margin={{ top: 10, right: 12, bottom: 0, left: 0 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-revenueCents)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--color-revenueCents)" stopOpacity={0.03} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 4" />
        <XAxis
          dataKey="start"
          tickFormatter={dayLabel}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={25}
        />
        <YAxis
          width={44}
          tickCount={4}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value: number): string =>
            compact.format(minorToChartScale(value, currency))
          }
        />
        <ChartTooltip
          allowEscapeViewBox={{ x: false, y: false }}
          wrapperStyle={{ pointerEvents: 'none' }}
          content={
            <ChartTooltipContent
              hideLabel
              formatter={(value, name, item): React.ReactNode => {
                const payload: unknown = item.payload;
                const bucket =
                  typeof payload === 'object' && payload !== null && 'start' in payload
                    ? trend.find((point): boolean => point.start === payload.start)
                    : undefined;
                if (typeof value !== 'number' || !bucket) return null;
                const prior = name === 'previousRevenueCents';
                return (
                  <div className="flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs">
                    <span className="text-muted-foreground">
                      {t(prior ? 'previousPeriod' : 'currentPeriod')} ·{' '}
                      {prior
                        ? rangeLabel(bucket.previousStart, bucket.previousEnd)
                        : rangeLabel(bucket.start, bucket.end)}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatMoney(value, currency, locale)}
                    </span>
                  </div>
                );
              }}
            />
          }
        />
        <Area
          dataKey="revenueCents"
          type="linear"
          fill={`url(#${gradientId})`}
          stroke="var(--color-revenueCents)"
          strokeWidth={2.5}
          dot={trend.length === 1}
          isAnimationActive={false}
        />
        <Area
          dataKey="previousRevenueCents"
          type="linear"
          fill="none"
          stroke="var(--color-previousRevenueCents)"
          strokeDasharray="5 4"
          strokeWidth={2}
          dot={trend.length === 1}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}
