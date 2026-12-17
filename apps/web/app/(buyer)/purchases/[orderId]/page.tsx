import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BuyerOrderDetail } from '@/features/orders/components/buyer-order-detail';
import type { TrackingReadModel } from '@canaldigital/packages/core';
import { ordersDi } from '@/features/orders/di/orders.di';

export default async function BuyerPurchaseDetailsPage({
  params,
}: {
  readonly params: Promise<{ orderId: string }>;
}): Promise<React.JSX.Element> {
  const { orderId } = await params;
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect('/login?redirectTo=' + encodeURIComponent('/purchases/' + orderId));
  const [t, order] = await Promise.all([
    getTranslations('BuyerDashboard.purchases'),
    ordersDi.resolveBuyerOrderReadRepository().findOrderByBuyerId(user.id, orderId),
  ]);
  if (!order) notFound();
  const trackingSource = ordersDi.resolveBuyerTracking();
  let tracking: TrackingReadModel | null = null;
  let trackingUnavailable = false;
  if (trackingSource) {
    try {
      tracking = await trackingSource.repository.findByBuyer(
        user.id,
        orderId,
        trackingSource.deploymentId,
      );
    } catch {
      trackingUnavailable = true;
    }
  }
  return (
    <div className="space-y-6 print:space-y-0">
      <div className="space-y-2 print:hidden">
        <Link
          className="inline-flex min-h-10 items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          href="/purchases"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>{t('back')}</span>
        </Link>
        <h1 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
          {t('detailTitle')}
        </h1>
      </div>
      <BuyerOrderDetail
        order={order}
        tracking={tracking}
        trackingUnavailable={trackingUnavailable}
        paymentsEnabled={process.env.PAYMENTS_CHECKOUT_UI_ENABLED === 'true'}
      />
    </div>
  );
}
