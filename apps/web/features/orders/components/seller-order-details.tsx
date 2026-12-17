import { getLocale, getTranslations } from 'next-intl/server';
import { ChevronRight, Pencil } from 'lucide-react';
import type { SellerOrderReadModel, TrackingReadModel } from '@canaldigital/packages/core';
import { BuyerTrackingTimeline } from '@/features/orders/components/buyer-tracking-timeline';
import { CopyTrackingButton } from '@/features/orders/components/copy-tracking-button';
import { OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { SellerOrderStatusForm } from '@/features/orders/components/seller-order-status-form';
import { formatMoney } from '@/lib/money';
import { ManualShipmentForm } from '@/features/orders/components/manual-shipment-form';
import { ShipmentJobStatus } from '@/features/orders/components/shipment-job-status';
import { SellerTrackingForm } from '@/features/orders/components/seller-tracking-form';

export async function SellerOrderDetails({
  order,
  trackingEnabled = false,
  tracking = null,
  trackingUnavailable = false,
}: {
  order: SellerOrderReadModel;
  trackingEnabled?: boolean;
  tracking?: TrackingReadModel | null;
  trackingUnavailable?: boolean;
}): Promise<React.JSX.Element> {
  const [t, locale] = await Promise.all([getTranslations('AdminOrders'), getLocale()]);
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Guayaquil',
  });

  const recoveryRequired = Boolean(
    order.shipmentJob?.providerTrackingNumber &&
    (order.shipmentJob.state === 'needs_attention' || order.shipmentJob.state === 'failed'),
  );
  const hasFulfilledShipment = Boolean(
    order.shipment?.trackingNumber ||
    order.shipmentJob?.state === 'done' ||
    order.status === 'shipped' ||
    order.status === 'delivered',
  );
  const collapseManualForm = hasFulfilledShipment && !recoveryRequired;
  const hasShippingSection = Boolean(
    order.shipmentAvailability === 'unavailable' ||
    order.shipment ||
    (order.shipmentJob && order.canManageShipment) ||
    order.canManageShipment ||
    tracking ||
    trackingUnavailable,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <OrderStatusBadge status={order.status} />
        <time dateTime={order.createdAt} className="text-sm text-muted-foreground tabular-nums">
          {date.format(new Date(order.createdAt))}
        </time>
      </div>

      <dl className="grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-2">
        <div className="space-y-1">
          <dt className="text-xs font-medium text-muted-foreground">{t('customer')}</dt>
          <dd className="break-words font-medium text-foreground">{order.customerName}</dd>
        </div>
        <div className="space-y-1">
          <dt className="text-xs font-medium text-muted-foreground">{t('address')}</dt>
          <dd className="break-words leading-relaxed text-foreground/90">
            {order.shippingAddress}
          </dd>
        </div>
      </dl>

      <section
        aria-labelledby={'order-products-' + order.id}
        className="border-t border-border pt-5"
      >
        <h3
          id={'order-products-' + order.id}
          className="mb-2 text-xs font-medium text-muted-foreground"
        >
          {t('products')}
        </h3>
        <ul className="divide-y divide-border">
          {order.items.map((item): React.JSX.Element => (
            <li
              key={item.id}
              className="flex items-baseline justify-between gap-4 py-2.5 text-sm first:pt-1"
            >
              <span className="min-w-0 break-words font-medium text-foreground">
                {item.productName}
              </span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                {t('quantity', { count: item.quantity })}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-border pt-4">
          <span className="text-sm font-medium text-muted-foreground">{t('total')}</span>
          <strong className="text-right text-xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatMoney(order.totalAmountCents, order.currency, locale)}
          </strong>
        </div>
      </section>

      {hasShippingSection && (
        <section
          aria-labelledby={'order-shipping-' + order.id}
          className="space-y-5 border-t border-border pt-5"
        >
          <h3
            id={'order-shipping-' + order.id}
            className="text-xs font-medium text-muted-foreground"
          >
            {t('shipmentSection')}
          </h3>

          {order.shipmentAvailability === 'unavailable' && (
            <p role="status" className="text-sm text-muted-foreground">
              {t('shipmentUnavailable')}
            </p>
          )}

          {order.shipment && (
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {order.shipment.carrier && (
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">
                    {t('shipmentCarrier')}
                  </dt>
                  <dd className="break-words font-medium text-foreground">
                    {order.shipment.carrier}
                  </dd>
                </div>
              )}
              {order.shipment.trackingNumber && (
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">
                    {t('shipmentTracking')}
                  </dt>
                  <dd className="flex flex-wrap items-center gap-2">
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
          )}

          {order.shipmentJob && order.canManageShipment && (
            <ShipmentJobStatus orderId={order.id} job={order.shipmentJob} />
          )}

          {order.canManageShipment &&
            (collapseManualForm ? (
              <details className="group border-t border-border/70 pt-3">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md px-1 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
                  <Pencil className="size-3.5" aria-hidden="true" />
                  <span>{t('editShipmentDetails')}</span>
                  <ChevronRight
                    className="size-4 transition-transform group-open:rotate-90 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <div className="pt-3">
                  <ManualShipmentForm
                    key={order.id + ':' + (order.shipment?.version ?? 0)}
                    orderId={order.id}
                    version={order.shipment?.version ?? 0}
                    carrier={order.shipment?.carrier ?? ''}
                    trackingNumber={order.shipment?.trackingNumber ?? ''}
                    recoveryRequired={false}
                  />
                </div>
              </details>
            ) : (
              <ManualShipmentForm
                key={order.id + ':' + (order.shipment?.version ?? 0)}
                orderId={order.id}
                version={order.shipment?.version ?? 0}
                carrier={order.shipment?.carrier ?? ''}
                trackingNumber={order.shipment?.trackingNumber ?? ''}
                recoveryRequired={recoveryRequired}
              />
            ))}

          {tracking && <BuyerTrackingTimeline tracking={tracking} />}

          {trackingUnavailable && (
            <p role="status" className="text-sm text-muted-foreground">
              {t('shipmentUnavailable')}
            </p>
          )}

          {trackingEnabled && order.canManageShipment && order.shipment?.trackingNumber && (
            <SellerTrackingForm
              key={order.id + ':' + (tracking?.state ?? 'none')}
              orderId={order.id}
              version={order.shipment.version}
              active={Boolean(
                tracking && tracking.state !== 'disabled' && !tracking.needsAttention,
              )}
            />
          )}
        </section>
      )}

      {order.nextStatus && (
        <div className="border-t border-border pt-5">
          <SellerOrderStatusForm
            key={order.id + ':' + order.version}
            orderId={order.id}
            version={order.version}
            nextStatus={order.nextStatus}
          />
        </div>
      )}

      <p className="border-t border-border pt-4 text-xs text-muted-foreground tabular-nums">
        {t('timezone')}
      </p>
    </div>
  );
}
