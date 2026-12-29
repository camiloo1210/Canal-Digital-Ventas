'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowUpRight, Clock } from 'lucide-react';
import type { OrderFlowReport } from '@canaldigital/packages/core';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import {
  BusinessIntelligenceDistribution,
  type DistributionSlice,
} from '@/features/dashboard/components/business-intelligence-distribution';
import { Badge } from '@/components/ui/badge';

const STATUS_COLORS: Record<
  OrderFlowReport['statusCounts'][number]['status'],
  DistributionSlice['color']
> = {
  pending_payment: 'amber',
  confirmed: 'violet',
  paid: 'blue',
  processing: 'teal',
  shipped: 'lightBlue',
  delivered: 'green',
  cancelled: 'red',
  refunded: 'neutral',
};

export function BusinessIntelligenceOrders({ flow }: { flow: OrderFlowReport }): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const locale = useLocale();
  const numberFormat = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const duration = (minutes: number): string => {
    if (minutes < 60) return t('durationMinutes', { count: minutes });
    if (minutes < 1440)
      return t('durationHours', { hours: Math.floor(minutes / 60), minutes: minutes % 60 });
    return t('durationDays', {
      days: Math.floor(minutes / 1440),
      hours: Math.floor((minutes % 1440) / 60),
    });
  };
  return (
    <Card id="bi-orders" className="scroll-mt-20 sm:[--card-spacing:--spacing(5)]">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>{t('flowTitle')}</CardTitle>
          <Badge
            variant={flow.stuckCount > 0 ? 'destructive' : 'secondary'}
            className="tabular-nums"
          >
            {t('stuckCount', { count: flow.stuckCount })}
          </Badge>
        </div>
        <CardDescription className="tabular-nums">
          {t('flowHelp', { count: flow.totalOrders })}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-2">
        <section aria-label={t('flowStatusTitle')}>
          <h3 className="mb-3 text-sm font-medium">{t('flowStatusTitle')}</h3>
          <BusinessIntelligenceDistribution
            slices={flow.statusCounts.map((row): DistributionSlice => ({
              label: t(`flowStatus.${row.status}`),
              count: row.count,
              color: STATUS_COLORS[row.status],
            }))}
            totalLabel={t('orderCountLabel')}
            number={numberFormat}
            empty={t('flowEmpty')}
          />
        </section>
        <section aria-label={t('stagesTitle')}>
          <h3 className="mb-3 text-sm font-medium">{t('stagesTitle')}</h3>
          <ul className="divide-y divide-border">
            {flow.stages.map((stage): React.JSX.Element => (
              <li
                key={`${stage.from}-${stage.to}`}
                className="flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0"
              >
                <span className="min-w-0 text-muted-foreground">
                  {t(`flowStatus.${stage.from}`)}
                  <span aria-hidden="true"> → </span>
                  <span className="sr-only">{t('stageTo')}</span>
                  {t(`flowStatus.${stage.to}`)}
                </span>
                <span className="shrink-0 font-medium tabular-nums">
                  {stage.averageMinutes === null
                    ? t('noStageData')
                    : duration(stage.averageMinutes)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">{t('stagesHelp')}</p>
        </section>
        <section aria-label={t('stuckTitle')} className="border-t pt-5 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
              {t('stuckTitle')}
            </h3>
            <Link
              href="/dashboard/orders?priority=overdue"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {t('viewOverdueOrders')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {flow.stuckOrders.length === 0 ? (
            <p className="py-2 text-sm text-muted-foreground tabular-nums">
              {t('noStuck', { hours: flow.stuckThresholdHours })}
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {flow.stuckOrders.map((order): React.JSX.Element => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                    <Link
                      href={`/dashboard/orders?priority=overdue&order=${order.id}`}
                      className="inline-flex min-h-11 items-center font-mono text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring [overflow-wrap:anywhere]"
                    >
                      {order.orderNumber}
                    </Link>
                    <Badge variant="destructive">{t(`flowStatus.${order.status}`)}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {t('stuckFor', { hours: order.hoursInStatus })}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {flow.unknownSinceCount > 0 && (
            <p className="mt-3 text-xs text-muted-foreground tabular-nums">
              {t('unknownSinceCount', { count: flow.unknownSinceCount })}
            </p>
          )}
          {flow.stuckCount > flow.stuckOrders.length && (
            <p className="mt-2 text-xs text-muted-foreground tabular-nums">
              {t('moreStuck', { count: flow.stuckCount - flow.stuckOrders.length })}
            </p>
          )}
        </section>
      </CardContent>
    </Card>
  );
}
