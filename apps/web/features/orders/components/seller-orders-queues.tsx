import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowUpRight, ClockAlert, ListOrdered, PackageCheck } from 'lucide-react';
import { STUCK_ORDER_HOURS, type SellerOrderPage } from '@canaldigital/packages/core';
import {
  sellerOrdersHref,
  type SellerOrdersQuery,
} from '@/features/orders/queries/seller-orders-query';
import { cn } from '@/lib/utils';

const queues = [
  {
    key: 'overdue',
    icon: ClockAlert,
    tone: 'border-destructive/20 bg-destructive/5',
    iconTone: 'bg-destructive/10 text-destructive',
  },
  {
    key: 'attention',
    icon: PackageCheck,
    tone: 'border-warning/30 bg-warning/5',
    iconTone: 'bg-warning/15 text-foreground',
  },
  {
    key: 'all',
    icon: ListOrdered,
    tone: 'border-border bg-card',
    iconTone: 'bg-primary/10 text-primary',
  },
] as const;

export async function SellerOrdersQueues({
  counts,
  query,
}: {
  counts: SellerOrderPage['queueCounts'];
  query: SellerOrdersQuery;
}): Promise<React.JSX.Element> {
  const [t, locale] = await Promise.all([getTranslations('AdminOrders'), getLocale()]);
  const number = new Intl.NumberFormat(locale);

  return (
    <nav aria-label={t('priorityQueues')} className="grid grid-cols-3 gap-2 sm:gap-4">
      {queues.map(({ key, icon: Icon, tone, iconTone }): React.JSX.Element => (
        <Link
          key={key}
          href={sellerOrdersHref(query, {
            priority: key,
            status: 'all',
            q: '',
            page: 1,
            order: null,
          })}
          aria-current={query.priority === key ? 'page' : undefined}
          className={cn(
            'group flex min-w-0 flex-col gap-1.5 rounded-xl border p-2.5 outline-none transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-primary motion-reduce:transition-none sm:p-4',
            tone,
          )}
        >
          <span className="flex items-center justify-between gap-1">
            <span
              className={cn(
                'grid size-6 shrink-0 place-items-center rounded-md sm:size-8',
                iconTone,
              )}
            >
              <Icon aria-hidden="true" className="size-3.5 sm:size-4" />
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-3 shrink-0 text-muted-foreground group-hover:text-primary sm:size-4"
            />
          </span>
          <span className="text-xl leading-tight font-semibold tabular-nums [overflow-wrap:anywhere] sm:text-3xl">
            {number.format(counts[key])}
          </span>
          <span className="text-[13px] leading-tight font-medium [overflow-wrap:anywhere] sm:text-sm">
            {t(`queue.${key}`)}
          </span>
          {key === 'overdue' && (
            <span className="text-xs leading-tight text-muted-foreground tabular-nums">
              {t('overdueThreshold', { hours: STUCK_ORDER_HOURS })}
            </span>
          )}
          {key === 'attention' && (
            <span className="text-xs leading-tight text-muted-foreground">
              {t('attentionScope')}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
