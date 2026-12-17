'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import {
  AlertCircle,
  ChevronDown,
  CreditCard,
  ImageOff,
  MapPin,
  PackageCheck,
  Printer,
  RotateCw,
  Store,
  Truck,
} from 'lucide-react';
import type { BuyerOrderReadModel, TrackingReadModel } from '@canaldigital/packages/core';
import { buttonVariants } from '@/components/ui/button';
import { formatMoney } from '@/lib/money';
import { BuyerOrderProgress } from '@/features/orders/components/buyer-order-progress';
import { BuyerTrackingTimeline } from '@/features/orders/components/buyer-tracking-timeline';
import { BuyerOrderPrintSummary } from '@/features/orders/components/buyer-order-print-summary';
import { CancelOrderDialog } from '@/features/orders/components/cancel-order-dialog';
import { CopyTrackingButton } from '@/features/orders/components/copy-tracking-button';
import { OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { PayOrderButton } from '@/features/payments/components/pay-order-button';

interface BuyerOrderDetailProps {
  readonly order: BuyerOrderReadModel;
  readonly tracking: TrackingReadModel | null;
  readonly trackingUnavailable: boolean;
  readonly paymentsEnabled: boolean;
}

const HEADLINE_STATUSES = [
  'draft',
  'confirmed',
  'pending_payment',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
] as const;

function resolvePaymentStatusKey(
  paymentStatus: BuyerOrderReadModel['paymentStatus'],
  orderStatus: string,
): string {
  if (paymentStatus && paymentStatus !== 'unavailable') return paymentStatus;
  const normalized = orderStatus.toLowerCase();
  if (normalized === 'pending_payment' || normalized === 'confirmed') return 'pending';
  if (
    normalized === 'paid' ||
    normalized === 'processing' ||
    normalized === 'shipped' ||
    normalized === 'delivered'
  ) {
    return 'completed';
  }
  if (normalized === 'refunded') return 'refunded';
  return 'unavailable';
}

function SummaryRow({
  label,
  value,
  strong = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly strong?: boolean;
}): React.JSX.Element {
  return (
    <div className={'flex justify-between gap-3 ' + (strong ? 'text-base font-bold' : 'text-sm')}>
      <dt className={strong ? undefined : 'text-muted-foreground'}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

export function BuyerOrderDetail({
  order,
  tracking,
  trackingUnavailable,
  paymentsEnabled,
}: BuyerOrderDetailProps): React.JSX.Element {
  const t = useTranslations('Orders.detail');
  const card = useTranslations('Orders.card');
  const trackingText = useTranslations('ShipmentTracking');
  const locale = useLocale();
  const money = (cents: number): string => formatMoney(cents, order.currency, locale);
  const normalized = order.status.toLowerCase();
  const headlineKey = (HEADLINE_STATUSES as readonly string[]).includes(normalized)
    ? normalized
    : 'unknown';
  const placedOn = new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeZone: 'America/Guayaquil',
  }).format(new Date(order.createdAt));
  const isPaid = normalized === 'paid';
  const isShipped = normalized === 'shipped';
  const isDelivered = normalized === 'delivered';
  const hasTrackingNumber = Boolean(order.shipment?.trackingNumber);
  const itemCount = order.items.reduce((sum, item): number => sum + item.quantity, 0);
  const paymentStatusKey = resolvePaymentStatusKey(order.paymentStatus, order.status);

  return (
    <div className="space-y-6 print:space-y-0">
      <BuyerOrderPrintSummary order={order} />

      <section
        aria-label={t('summaryBar')}
        className="grid gap-4 border-y border-border/80 py-4 sm:grid-cols-2 lg:grid-cols-4 print:hidden"
      >
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t('placedOn')}
          </p>
          <p className="mt-1 text-sm font-medium text-foreground tabular-nums">{placedOn}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {card('total')}
          </p>
          <p className="mt-1 text-sm font-semibold text-foreground tabular-nums">
            {money(order.totalAmountCents)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {card('store')}
          </p>
          <Link
            href={`/store/${order.tenantSlug}`}
            className="mt-1 inline-flex min-h-6 items-center gap-1.5 rounded text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Store className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="truncate">{order.tenantName}</span>
          </Link>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t('orderNumber')}
          </p>
          <p className="mt-1 break-all font-mono text-sm font-medium text-foreground tabular-nums">
            {order.orderNumber}
          </p>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start print:hidden">
        <div className="min-w-0 space-y-8 lg:col-span-8">
          <section aria-labelledby="order-status-heading" className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 id="order-status-heading" className="text-xl font-semibold tracking-tight">
                  {t(`headline.${headlineKey}`)}
                </h2>
                <OrderStatusBadge status={order.status} />
              </div>
              {order.nextStep && (
                <p className="text-sm text-muted-foreground">
                  {card(`nextStep.${order.nextStep}`)}
                </p>
              )}
            </div>

            <BuyerOrderProgress status={order.status} />

            {order.shipment && (hasTrackingNumber || order.shipment.carrier) ? (
              <dl className="grid gap-4 border-t border-border/70 pt-4 text-sm sm:grid-cols-2">
                {order.shipment.carrier && (
                  <div>
                    <dt className="text-xs text-muted-foreground">{card('shipmentCarrier')}</dt>
                    <dd className="mt-0.5 break-words font-medium text-foreground">
                      {order.shipment.carrier}
                    </dd>
                  </div>
                )}
                {order.shipment.trackingNumber && (
                  <div>
                    <dt className="text-xs text-muted-foreground">{card('shipmentTracking')}</dt>
                    <dd className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span className="break-all font-mono font-medium text-foreground tabular-nums">
                        {order.shipment.trackingNumber}
                      </span>
                      <CopyTrackingButton
                        value={order.shipment.trackingNumber}
                        copyLabel={card('copyTracking')}
                        copiedLabel={card('copiedTracking')}
                      />
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="border-t border-border/70 pt-4 text-sm text-muted-foreground">
                {card(
                  order.shipmentAvailability === 'unavailable'
                    ? 'shipmentUnavailable'
                    : 'shipmentMissing',
                )}
              </p>
            )}
          </section>

          {tracking && <BuyerTrackingTimeline tracking={tracking} />}
          {trackingUnavailable && (
            <p className="border-t border-border/70 pt-4 text-sm text-muted-foreground">
              {trackingText('unavailable')}
            </p>
          )}

          <section
            aria-labelledby="order-items-heading"
            className="space-y-4 border-t border-border/80 pt-6"
          >
            <h2
              id="order-items-heading"
              className="text-base font-semibold tracking-tight tabular-nums"
            >
              {card('items')} · {t('itemCount', { count: itemCount })}
            </h2>
            <ul className="divide-y divide-border/70">
              {order.items.map((item): React.JSX.Element => {
                const productHref = `/store/${order.tenantSlug}/products/${item.productId}`;
                return (
                  <li key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <Link
                      href={productHref}
                      aria-label={t('viewProduct', { name: item.productName })}
                      className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-24"
                    >
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          className="object-cover"
                          sizes="(min-width: 640px) 96px, 80px"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center">
                          <ImageOff className="size-5 opacity-35" aria-label={card('noImage')} />
                        </span>
                      )}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 sm:flex-row sm:items-start">
                      <div className="min-w-0 space-y-1">
                        <Link
                          href={productHref}
                          className="line-clamp-2 rounded text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base"
                        >
                          {item.productName}
                        </Link>
                        <p className="text-sm text-muted-foreground tabular-nums">
                          {card('quantityAt', {
                            quantity: item.quantity,
                            price: money(item.unitPriceCents),
                          })}
                        </p>
                        <Link
                          href={productHref}
                          aria-label={`${t('buyAgain')}: ${item.productName}`}
                          className={
                            buttonVariants({ variant: 'outline', size: 'sm' }) +
                            ' mt-1 min-h-10 w-fit gap-1.5 print:hidden'
                          }
                        >
                          <RotateCw aria-hidden="true" className="size-3.5" />
                          <span>{t('buyAgain')}</span>
                        </Link>
                      </div>
                      <p className="shrink-0 text-sm font-semibold text-foreground tabular-nums sm:text-right sm:text-base">
                        {money(item.subtotalCents)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <details className="group border-t border-border/80 pt-5">
            <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-md text-sm font-semibold text-foreground outline-none hover:text-foreground/80 focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <ChevronDown
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
              <span>{card('activityTitle')}</span>
            </summary>
            <div className="mt-2.5">
              <p className="text-xs text-muted-foreground">{card('activityDisclaimer')}</p>
              {order.history === null ? (
                <p className="mt-3 text-sm text-muted-foreground">{card('activityUnavailable')}</p>
              ) : order.history.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">{card('activityEmpty')}</p>
              ) : (
                <ol className="mt-3 space-y-3 border-l border-border pl-4">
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
        </div>

        <aside
          aria-label={t('summaryTitle')}
          className="space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:col-span-4"
        >
          <h2 className="text-base font-semibold tracking-tight">{t('summaryTitle')}</h2>

          <dl className="space-y-2 border-t border-border/80 pt-4">
            <SummaryRow label={card('subtotal')} value={money(order.subtotalCents)} />
            <SummaryRow label={card('tax')} value={money(order.taxAmountCents)} />
            <SummaryRow label={card('shipping')} value={money(order.shippingCostCents)} />
            <div className="border-t border-border/80 pt-2.5">
              <SummaryRow strong label={card('total')} value={money(order.totalAmountCents)} />
            </div>
          </dl>

          <div className="space-y-4 border-t border-border/80 pt-4 text-sm">
            <div className="flex items-start gap-2.5">
              <CreditCard
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{card('paymentTitle')}</p>
                <p className="mt-0.5 font-medium text-foreground">
                  {card(`paymentStatus.${paymentStatusKey}`)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{card('deliveryAddress')}</p>
                <p className="mt-0.5 break-words font-medium text-foreground">
                  {order.shippingAddress ?? t('addressUnavailable')}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-border/80 pt-4 print:hidden">
            {paymentsEnabled && normalized === 'confirmed' && <PayOrderButton orderId={order.id} />}
            <button
              type="button"
              onClick={(): void => window.print()}
              className={buttonVariants({ variant: 'outline' }) + ' min-h-11 w-full gap-2'}
            >
              <Printer aria-hidden="true" className="size-4" />
              <span>{t('print')}</span>
            </button>
            <p className="text-xs text-muted-foreground">{t('printNote')}</p>

            {order.canCancel ? (
              <div className="space-y-2 border-t border-border/70 pt-3">
                <p className="text-xs text-muted-foreground">{card('cancelNotice')}</p>
                <CancelOrderDialog orderId={order.id} orderNumber={order.orderNumber} />
              </div>
            ) : isPaid ? (
              <p className="flex items-start gap-2 border-t border-border/70 pt-3 text-xs text-amber-700 dark:text-amber-400">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{card('paidNotice')}</span>
              </p>
            ) : isShipped || isDelivered ? (
              <p className="flex items-start gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                {isDelivered ? (
                  <PackageCheck
                    className="mt-0.5 size-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <Truck className="mt-0.5 size-4 shrink-0 text-purple-500" aria-hidden="true" />
                )}
                <span>{card(isDelivered ? 'deliveredNotice' : 'inTransitNotice')}</span>
              </p>
            ) : null}

            <p className="border-t border-border/70 pt-3 text-xs text-muted-foreground">
              {card('helpUnavailable')}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
