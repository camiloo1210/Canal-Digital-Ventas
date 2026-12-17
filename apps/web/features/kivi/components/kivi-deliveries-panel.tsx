'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useFormatter, useTranslations } from 'next-intl';
import { RefreshCw } from 'lucide-react';
import type { KiviDeliverySummary } from '@canaldigital/packages/core';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const PAGE_SIZE = 6;

export function KiviDeliveriesPanel({
  deliveries,
  onReviewSettings,
}: {
  deliveries: KiviDeliverySummary[] | null;
  onReviewSettings?: (section: 'integration-whatsapp' | 'integration-notifications') => void;
}): React.JSX.Element {
  const t = useTranslations('KiviMessaging');
  const format = useFormatter();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [page, setPage] = useState(0);

  const total = deliveries?.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const startIndex = safePage * PAGE_SIZE;
  const visible = deliveries ? deliveries.slice(startIndex, startIndex + PAGE_SIZE) : [];

  return (
    <div className="space-y-6" aria-busy={pending}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">{t('deliveriesTitle')}</h2>
          <p className="text-sm text-muted-foreground">{t('deliveriesHelp')}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="min-h-10 gap-1.5"
          disabled={pending}
          onClick={(): void => startTransition((): void => router.refresh())}
        >
          <RefreshCw
            aria-hidden="true"
            className={pending ? 'size-4 motion-safe:animate-spin' : 'size-4'}
          />
          {pending ? t('working') : t('refreshStatus')}
        </Button>
      </div>

      {deliveries === null ? (
        <p role="status" className="border-l-2 border-border pl-3 text-sm text-muted-foreground">
          {t('deliveriesUnavailable')}
        </p>
      ) : deliveries.length === 0 ? (
        <p role="status" className="py-4 text-sm text-muted-foreground">
          {t('deliveriesEmpty')}
        </p>
      ) : (
        <>
          <ul
            className="divide-y divide-border border-y border-border"
            aria-label={t('deliveriesTitle')}
          >
            {visible.map((delivery: KiviDeliverySummary): React.JSX.Element => {
              const isProblem = delivery.status === 'failed' || delivery.status === 'unknown';
              return (
                <li
                  key={`${delivery.eventId}:${delivery.channel}`}
                  className="flex flex-wrap items-start justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-foreground">
                        {t(delivery.channel === 'whatsapp' ? 'deliveryWhatsApp' : 'deliveryWidget')}
                      </p>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {t('deliveryEvent', { id: delivery.eventId })}
                      </span>
                    </div>
                    <time
                      dateTime={delivery.updatedAt}
                      suppressHydrationWarning
                      className="block text-xs text-muted-foreground tabular-nums"
                    >
                      {format.dateTime(new Date(delivery.updatedAt), {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                        timeZone: 'America/Guayaquil',
                      })}
                    </time>
                    {isProblem && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
                        <p className="text-xs text-destructive">{t('deliveryFailedHint')}</p>
                        {onReviewSettings && (
                          <button
                            type="button"
                            onClick={(): void =>
                              onReviewSettings(
                                delivery.channel === 'whatsapp'
                                  ? 'integration-whatsapp'
                                  : 'integration-notifications',
                              )
                            }
                            className="cursor-pointer text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            {t('deliveryCheckSettings')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <Badge variant={isProblem ? 'destructive' : 'secondary'}>
                    {delivery.status === 'sent'
                      ? t(
                          delivery.channel === 'whatsapp'
                            ? 'deliveryMetaAccepted'
                            : 'deliveryWidgetSaved',
                        )
                      : t(`deliveryStatus.${delivery.status}`)}
                  </Badge>
                </li>
              );
            })}
          </ul>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground tabular-nums">
                {t('deliveryShowing', {
                  from: startIndex + 1,
                  to: Math.min(startIndex + PAGE_SIZE, total),
                  total,
                })}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-10"
                  disabled={safePage === 0}
                  onClick={(): void => setPage((p): number => Math.max(0, p - 1))}
                >
                  {t('deliveryPrevious')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-10"
                  disabled={safePage >= totalPages - 1}
                  onClick={(): void => setPage((p): number => Math.min(totalPages - 1, p + 1))}
                >
                  {t('deliveryNext')}
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <p className="text-xs text-muted-foreground">{t('deliveryReconciliation')}</p>
    </div>
  );
}
