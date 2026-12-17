'use client';

import * as React from 'react';
import { formatMoney } from '@/lib/money';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import type { BuyerOrderReadModel } from '@canaldigital/packages/core';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { BuyerOrderProgress } from '@/features/orders/components/buyer-order-progress';
import { CancelOrderDialog } from '@/features/orders/components/cancel-order-dialog';
import { CopyTrackingButton } from '@/features/orders/components/copy-tracking-button';
import { PayOrderButton } from '@/features/payments/components/pay-order-button';
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  ImageOff,
  PackageCheck,
  Store,
  Truck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BuyerOrderCardProps {
  order: BuyerOrderReadModel;
  paymentsEnabled?: boolean;
  showDetailsLink?: boolean;
}

export function BuyerOrderCard({
  order,
  paymentsEnabled = false,
  showDetailsLink = true,
}: BuyerOrderCardProps): React.JSX.Element {
  const t = useTranslations('Orders.card');
  const locale = useLocale();

  const formattedDate = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Guayaquil',
  }).format(new Date(order.createdAt));

  const normalizedStatus = order.status.toLowerCase();
  const isPaid = normalizedStatus === 'paid';
  const isDelivered = normalizedStatus === 'delivered';
  const isInTransitOrDelivered = normalizedStatus === 'shipped' || normalizedStatus === 'delivered';

  return (
    <Card
      id={`order-${order.id}`}
      className="scroll-mt-6 gap-0 overflow-hidden border-border py-0 shadow-none"
    >
      <CardHeader className="border-b border-border/80 bg-muted/20 px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="font-mono text-sm font-semibold tracking-tight text-foreground sm:text-base">
                {order.orderNumber}
              </CardTitle>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Store className="size-3.5 shrink-0" aria-hidden="true" />
              <Link
                href={`/store/${order.tenantSlug}`}
                className="truncate font-medium text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {order.tenantName}
              </Link>
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-3 sm:block sm:text-right">
            <span className="text-lg font-bold tracking-tight text-foreground tabular-nums">
              {formatMoney(order.totalAmountCents, order.currency, locale)}
            </span>
            <time
              dateTime={order.createdAt}
              className="block text-xs text-muted-foreground tabular-nums"
            >
              {formattedDate}
            </time>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 px-4 py-4 sm:px-5">
        {!showDetailsLink && <BuyerOrderProgress status={order.status} />}

        {order.nextStep && (
          <p className="border-l-2 border-border pl-3 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{t('nextStepTitle')} </span>
            {t(`nextStep.${order.nextStep}`)}
          </p>
        )}

        <ul className="divide-y divide-border/70" aria-label={t('items')}>
          {order.items.map((item): React.JSX.Element => (
            <li
              key={item.id}
              className="flex items-center gap-3 py-2.5 text-sm first:pt-0 last:pb-0"
            >
              <div
                className={cn(
                  'relative shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted/40',
                  showDetailsLink ? 'size-12 sm:size-14' : 'size-16 sm:size-20',
                )}
              >
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    className="object-cover"
                    sizes={showDetailsLink ? '56px' : '80px'}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImageOff className="size-4 opacity-35" aria-label={t('noImage')} />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="line-clamp-2 font-medium text-foreground">{item.productName}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {t('quantityAt', {
                    quantity: item.quantity,
                    price: formatMoney(item.unitPriceCents, order.currency, locale),
                  })}
                </p>
              </div>
              <span className="shrink-0 text-right text-sm font-semibold text-foreground tabular-nums">
                {formatMoney(item.subtotalCents, order.currency, locale)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border/70 pt-3 text-xs sm:grid-cols-4">
          <div>
            <dt className="text-muted-foreground">{t('subtotal')}</dt>
            <dd className="mt-0.5 font-medium text-foreground tabular-nums">
              {formatMoney(order.subtotalCents, order.currency, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{t('tax')}</dt>
            <dd className="mt-0.5 font-medium text-foreground tabular-nums">
              {formatMoney(order.taxAmountCents, order.currency, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">{t('shipping')}</dt>
            <dd className="mt-0.5 font-medium text-foreground tabular-nums">
              {formatMoney(order.shippingCostCents, order.currency, locale)}
            </dd>
          </div>
          <div className="sm:text-right">
            <dt className="text-muted-foreground">{t('total')}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">
              {formatMoney(order.totalAmountCents, order.currency, locale)}
            </dd>
          </div>
        </dl>

        {!showDetailsLink && (
          <div className="space-y-3 border-t border-border/70 pt-3.5 text-sm">
            <p className="text-muted-foreground">{t('helpUnavailable')}</p>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">{t('paymentTitle')}</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {t(`paymentStatus.${order.paymentStatus ?? 'unavailable'}`)}
                </dd>
              </div>
              {order.shippingAddress && (
                <div>
                  <dt className="text-xs text-muted-foreground">{t('deliveryAddress')}</dt>
                  <dd className="mt-0.5 break-words font-medium text-foreground">
                    {order.shippingAddress}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {!order.shipment ? (
          <p className="border-t border-border/70 pt-3 text-xs text-muted-foreground">
            {t(
              order.shipmentAvailability === 'unavailable'
                ? 'shipmentUnavailable'
                : 'shipmentMissing',
            )}
          </p>
        ) : (
          <section
            className="space-y-2 border-t border-border/70 pt-3.5"
            aria-label={t('shipmentTitle')}
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t('shipmentTitle')}
            </h3>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {order.shipment.carrier && (
                <div>
                  <dt className="text-xs text-muted-foreground">{t('shipmentCarrier')}</dt>
                  <dd className="mt-0.5 break-words font-medium text-foreground">
                    {order.shipment.carrier}
                  </dd>
                </div>
              )}
              {order.shipment.trackingNumber && (
                <div>
                  <dt className="text-xs text-muted-foreground">{t('shipmentTracking')}</dt>
                  <dd className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span className="break-all font-mono font-medium text-foreground tabular-nums">
                      {order.shipment.trackingNumber}
                    </span>
                    <CopyTrackingButton
                      value={order.shipment.trackingNumber}
                      copyLabel={t('copyTracking')}
                      copiedLabel={t('copiedTracking')}
                    />
                  </dd>
                </div>
              )}
            </dl>
          </section>
        )}

        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-t border-border/70 pt-3">
          <details className="group min-w-0 flex-1">
            <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 rounded-md text-sm font-medium text-foreground transition-colors outline-none hover:text-foreground/80 focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
              <span>{t('activityTitle')}</span>
            </summary>
            <div className="mt-2 pb-1">
              <p className="text-xs text-muted-foreground">{t('activityDisclaimer')}</p>
              {order.history === null ? (
                <p className="mt-2.5 text-sm text-muted-foreground">{t('activityUnavailable')}</p>
              ) : order.history.length === 0 ? (
                <p className="mt-2.5 text-sm text-muted-foreground">{t('activityEmpty')}</p>
              ) : (
                <ol className="mt-3 space-y-2.5 border-l border-border pl-4">
                  {order.history.map((entry, index): React.JSX.Element => (
                    <li key={`${entry.changedAt}-${index}`} className="space-y-1">
                      <OrderStatusBadge status={entry.status} />
                      {entry.changedAt && (
                        <time
                          dateTime={entry.changedAt}
                          className="block text-xs text-muted-foreground tabular-nums"
                        >
                          {new Intl.DateTimeFormat(locale, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                            timeZone: 'America/Guayaquil',
                          }).format(new Date(entry.changedAt))}
                        </time>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </details>

          {showDetailsLink && (
            <Link
              href={'/purchases/' + order.id}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>{t('viewDetails')}</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex flex-col items-stretch justify-between gap-3 border-t border-border/80 bg-muted/10 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
        {paymentsEnabled && normalizedStatus === 'confirmed' && (
          <PayOrderButton orderId={order.id} />
        )}
        {order.canCancel ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">{t('cancelNotice')}</span>
            <CancelOrderDialog orderId={order.id} orderNumber={order.orderNumber} />
          </div>
        ) : isPaid ? (
          <div className="flex w-full items-center gap-2 text-xs text-amber-700 dark:text-amber-400">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{t('paidNotice')}</span>
          </div>
        ) : isInTransitOrDelivered ? (
          <div className="flex w-full items-center gap-2 text-xs text-muted-foreground">
            {isDelivered ? (
              <PackageCheck className="size-4 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <Truck className="size-4 shrink-0 text-purple-500" aria-hidden="true" />
            )}
            <span>{t(isDelivered ? 'deliveredNotice' : 'inTransitNotice')}</span>
          </div>
        ) : (
          <div className="w-full text-xs text-muted-foreground">{t('statusAvailable')}</div>
        )}
      </CardFooter>
    </Card>
  );
}
