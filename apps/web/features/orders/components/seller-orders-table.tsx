import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import { ChevronRight } from 'lucide-react';
import type { SellerOrderReadModel } from '@canaldigital/packages/core';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { OrderStatusBadge } from '@/features/orders/components/order-status-badge';
import { SellerOrderRow } from '@/features/orders/components/seller-order-row';
import {
  sellerOrdersHref,
  type SellerOrdersQuery,
} from '@/features/orders/queries/seller-orders-query';
import { formatMoney } from '@/lib/money';

function formatCompactOrderCode(orderNumber: string): string {
  if (orderNumber.length <= 14) return orderNumber;
  return `${orderNumber.slice(0, 8)}…${orderNumber.slice(-4)}`;
}

export async function SellerOrdersTable({
  orders,
  query,
}: {
  orders: readonly SellerOrderReadModel[];
  query: SellerOrdersQuery;
}): Promise<React.JSX.Element> {
  const [t, locale] = await Promise.all([getTranslations('AdminOrders'), getLocale()]);
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Guayaquil',
  });

  return (
    <>
      <div className="hidden md:block">
        <Table className="table-fixed">
          <caption className="sr-only">{t('title')}</caption>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[46%] pl-5" scope="col">
                {t('customerAndOrder')}
              </TableHead>
              <TableHead className="w-[22%]" scope="col">
                {t('status')}
              </TableHead>
              <TableHead className="w-[26%] text-right" scope="col">
                {t('total')}
              </TableHead>
              <TableHead className="w-10 pr-5" scope="col">
                <span className="sr-only">{t('viewDetails')}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order): React.JSX.Element => {
              const detailHref = sellerOrdersHref(query, { order: order.id });
              const linkId = 'order-link-' + order.id;
              return (
                <SellerOrderRow id={'order-' + order.id} linkId={linkId} key={order.id}>
                  <TableCell className="py-3.5 pl-5 align-middle whitespace-normal">
                    <div className="min-w-0">
                      <Link
                        id={linkId}
                        href={detailHref}
                        scroll={false}
                        className="inline-flex max-w-full items-center font-medium text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="truncate">{order.customerName}</span>
                      </Link>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                        <span className="font-mono tabular-nums" title={order.orderNumber}>
                          {formatCompactOrderCode(order.orderNumber)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={order.createdAt} className="tabular-nums">
                          {date.format(new Date(order.createdAt))}
                        </time>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 align-middle">
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="py-3.5 text-right align-middle font-semibold tabular-nums">
                    {formatMoney(order.totalAmountCents, order.currency, locale)}
                  </TableCell>
                  <TableCell className="py-3.5 pr-5 text-right align-middle">
                    <ChevronRight
                      aria-hidden="true"
                      className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
                    />
                  </TableCell>
                </SellerOrderRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <ul className="divide-y divide-border md:hidden">
        {orders.map((order): React.JSX.Element => {
          const detailHref = sellerOrdersHref(query, { order: order.id });
          return (
            <li key={order.id}>
              <Link
                id={'order-mobile-link-' + order.id}
                href={detailHref}
                scroll={false}
                className="group flex items-center justify-between gap-3 p-4 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none sm:p-5"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-medium text-foreground">
                      {order.customerName}
                    </span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {formatMoney(order.totalAmountCents, order.currency, locale)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="font-mono text-xs text-muted-foreground tabular-nums"
                      title={order.orderNumber}
                    >
                      {formatCompactOrderCode(order.orderNumber)}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <time
                    dateTime={order.createdAt}
                    className="block text-xs text-muted-foreground tabular-nums"
                  >
                    {date.format(new Date(order.createdAt))}
                  </time>
                </div>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function SellerOrdersSkeleton({ label }: { label: string }): React.JSX.Element {
  return (
    <div
      role="status"
      aria-label={label}
      aria-busy="true"
      className="overflow-hidden rounded-xl border bg-card"
    >
      <div className="flex items-center justify-between border-b px-5 py-4">
        <Skeleton aria-hidden="true" className="h-4 w-28 motion-reduce:animate-none" />
        <Skeleton aria-hidden="true" className="h-3.5 w-32 motion-reduce:animate-none" />
      </div>
      <div aria-hidden="true" className="divide-y divide-border px-5">
        {Array.from({ length: 6 }, (_unused, index): React.JSX.Element => (
          <div key={index} className="flex items-center justify-between gap-4 py-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-44 motion-reduce:animate-none" />
              <Skeleton className="h-3 w-56 motion-reduce:animate-none" />
            </div>
            <Skeleton className="h-6 w-24 rounded-full motion-reduce:animate-none" />
            <Skeleton className="h-4 w-24 motion-reduce:animate-none" />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t px-5 py-4">
        <Skeleton aria-hidden="true" className="h-4 w-36 motion-reduce:animate-none" />
        <Skeleton aria-hidden="true" className="h-9 w-36 motion-reduce:animate-none" />
      </div>
    </div>
  );
}
