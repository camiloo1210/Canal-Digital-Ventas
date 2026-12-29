import 'server-only';
import type { SellerOrderPriority } from '@canaldigital/packages/core';
import { isTenantId, tenantParam } from '@/features/dashboard/utils/tenant-scope';

export interface SellerOrdersQuery {
  q: string;
  status: string;
  priority: SellerOrderPriority;
  page: number;
  order: string | null;
  /** Explicit business of the page, carried by every link so the choice survives navigation. */
  tenant: string | null;
}
export type SellerOrdersSearchParams = Record<string, string | string[] | undefined>;
export const sellerOrderStatuses = [
  'all',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'pending_payment',
  'confirmed',
  'cancelled',
  'refunded',
] as const;

export function parseSellerOrdersQuery(params: SellerOrdersSearchParams): SellerOrdersQuery {
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 200) : '';
  const status =
    typeof params.status === 'string' &&
    sellerOrderStatuses.some((value): boolean => value === params.status)
      ? params.status
      : 'all';
  const page =
    typeof params.page === 'string' && /^[1-9]\d{0,4}$/.test(params.page) ? Number(params.page) : 1;
  const order =
    typeof params.order === 'string' &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(params.order)
      ? params.order
      : null;
  const requestedTenant = tenantParam(params.tenant);
  const tenant = isTenantId(requestedTenant) ? requestedTenant : null;
  const priority =
    params.priority === 'overdue' || params.priority === 'attention' ? params.priority : 'all';
  return { q, status, priority, page, order, tenant };
}

export function sellerOrdersHref(
  query: SellerOrdersQuery,
  changes: Partial<SellerOrdersQuery> = {},
): string {
  const value = { ...query, ...changes };
  const params = new URLSearchParams();
  if (value.q) params.set('q', value.q);
  if (value.status !== 'all') params.set('status', value.status);
  if (value.priority !== 'all') params.set('priority', value.priority);
  if (value.page > 1) params.set('page', String(value.page));
  if (value.order) params.set('order', value.order);
  if (value.tenant) params.set('tenant', value.tenant);
  return '/dashboard/orders' + (params.size ? '?' + params.toString() : '');
}
