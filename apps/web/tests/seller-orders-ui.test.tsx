import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import es from '@/messages/es.json';
import {
  parseSellerOrdersQuery,
  sellerOrdersHref,
} from '@/features/orders/queries/seller-orders-query';
import { SellerOrdersTable } from '@/features/orders/components/seller-orders-table';
import { SellerOrderDetails } from '@/features/orders/components/seller-order-details';
import { SellerOrdersScreen } from '@/features/orders/components/seller-orders-screen';
import type { SellerOrderReadModel } from '@canaldigital/packages/core';

vi.mock('next-intl/server', (): object => ({
  getLocale: async (): Promise<string> => 'es',
  getTranslations: async (): Promise<ReturnType<typeof createTranslator<typeof es.AdminOrders>>> =>
    createTranslator({ locale: 'es', messages: es.AdminOrders }),
}));
vi.mock('@/features/orders/components/buyer-tracking-timeline', (): object => ({
  BuyerTrackingTimeline: (): React.JSX.Element => <span>tracking-timeline</span>,
}));
vi.mock('@/features/orders/components/seller-tracking-form', (): object => ({
  SellerTrackingForm: (): React.JSX.Element => <span>tracking-control</span>,
}));
vi.mock('@/features/orders/components/shipment-job-status', (): object => ({
  ShipmentJobStatus: ({ job }: { job: { state: string } }): React.JSX.Element => (
    <span>job-{job.state}</span>
  ),
}));
vi.mock('@/features/orders/components/manual-shipment-form', (): object => ({
  ManualShipmentForm: ({ recoveryRequired }: { recoveryRequired: boolean }): React.JSX.Element => (
    <span>{recoveryRequired ? 'shipment-recovery' : 'shipment-form'}</span>
  ),
}));
vi.mock('@/features/orders/components/seller-order-status-form', (): object => ({
  SellerOrderStatusForm: (): null => null,
}));
vi.mock('@/features/orders/components/order-status-badge', (): object => ({
  OrderStatusBadge: ({ status }: { status: string }): React.JSX.Element => <span>{status}</span>,
}));
vi.mock('@/features/dashboard/queries/dashboard-context.query', (): object => ({
  requireDashboardPermission: async (): Promise<{ userId: string; tenantId: string }> => ({
    userId: 'actor',
    tenantId: '550e8400-e29b-41d4-a716-446655440001',
  }),
}));
vi.mock('@/components/page-header', (): object => ({ PageHeader: (): null => null }));
vi.mock('@/features/orders/components/seller-orders-results', (): object => ({
  SellerOrdersResults: (): null => null,
}));
vi.mock('@/features/dashboard/components/catalog-results', (): object => ({
  CatalogResultsSkeleton: (): null => null,
}));

const order: SellerOrderReadModel = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  orderNumber: 'ORD-51',
  status: 'paid',
  signal: 'attention',
  hoursInStatus: 8,
  nextStatus: 'processing',
  version: 4,
  totalAmountCents: 12345,
  currency: 'EUR',
  createdAt: '2026-10-19T12:00:00Z',
  customerName: 'Customer',
  shippingAddress: 'Private address only shown in details',
  items: [{ id: 'item', productName: 'Private product detail', quantity: 2 }],
};

describe('seller order URL and queue', (): void => {
  it('marks the active queue and preserves search and business when switching queues', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await SellerOrdersScreen({
        searchParams: Promise.resolve({ q: 'ORD-51', status: 'paid', page: '3', order: order.id }),
      }),
    );
    expect(html).toMatch(/<a(?=[^>]*aria-current="page")(?=[^>]*status=paid)[^>]*>/);
    expect(html).toContain(
      'href="/dashboard/orders?q=ORD-51&amp;status=processing&amp;tenant=550e8400-e29b-41d4-a716-446655440001"',
    );
    expect(html).not.toContain('id="order-status"');
    expect(html).toContain('aria-label="Limpiar búsqueda"');
  });
  it('shows available tracking to an authorized read-only seller', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await SellerOrderDetails({
        order: { ...order, canManageShipment: false },
        tracking: { state: 'pending', lastSuccessfulAt: null, events: [] },
      }),
    );
    expect(html).toContain('tracking-timeline');
    expect(html).not.toContain('tracking-control');
  });
  it('shows the shipment job status only to managers of orders that have a job', async (): Promise<void> => {
    const job = {
      state: 'done',
      reason: null,
      hasLabel: true,
      providerTrackingNumber: null,
    } as const;
    const manager = renderToStaticMarkup(
      await SellerOrderDetails({ order: { ...order, canManageShipment: true, shipmentJob: job } }),
    );
    expect(manager).toContain('job-done');
    const viewer = renderToStaticMarkup(
      await SellerOrderDetails({ order: { ...order, canManageShipment: false, shipmentJob: job } }),
    );
    expect(viewer).not.toContain('job-done');
    const none = renderToStaticMarkup(
      await SellerOrderDetails({ order: { ...order, canManageShipment: true, shipmentJob: null } }),
    );
    expect(none).not.toContain('job-');
  });
  it('keeps the shipment form available when automatic creation is in progress', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await SellerOrderDetails({
        order: {
          ...order,
          canManageShipment: true,
          shipmentJob: {
            state: 'creating',
            reason: null,
            hasLabel: false,
            providerTrackingNumber: null,
          },
        },
      }),
    );
    expect(html).toContain('job-creating');
    expect(html).toContain('shipment-form');
  });
  it('opens manual recovery when FedEx returned a tracking number that could not be recorded', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await SellerOrderDetails({
        order: {
          ...order,
          canManageShipment: true,
          shipmentJob: {
            state: 'needs_attention',
            reason: 'AMBIGUOUS_RESULT',
            hasLabel: false,
            providerTrackingNumber: '123',
          },
        },
      }),
    );
    expect(html).toContain('shipment-recovery');
  });
  it('only shows tracking activation to managers with a guide when the sandbox is configured', async (): Promise<void> => {
    const shipment = { carrier: 'FedEx', trackingNumber: '123', version: 2 };
    const allowed = renderToStaticMarkup(
      await SellerOrderDetails({
        order: { ...order, canManageShipment: true, shipment },
        trackingEnabled: true,
      }),
    );
    const viewer = renderToStaticMarkup(
      await SellerOrderDetails({
        order: { ...order, canManageShipment: false, shipment },
        trackingEnabled: true,
      }),
    );
    const disabled = renderToStaticMarkup(
      await SellerOrderDetails({
        order: { ...order, canManageShipment: true, shipment },
        trackingEnabled: false,
      }),
    );
    expect(allowed).toContain('tracking-control');
    expect(viewer).not.toContain('tracking-control');
    expect(disabled).not.toContain('tracking-control');
  });
  it('tells the seller when shipment storage is unavailable', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await SellerOrderDetails({
        order: {
          ...order,
          canManageShipment: false,
          nextStatus: null,
          shipmentAvailability: 'unavailable',
        },
      }),
    );
    expect(html).toContain('Los datos del envío no están disponibles en este momento.');
  });
  it('shows stored shipment details to an authorized read-only viewer', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await SellerOrderDetails({
        order: {
          ...order,
          canManageShipment: false,
          nextStatus: null,
          shipment: { carrier: 'Carrier Example', trackingNumber: 'ABC-123', version: 2 },
        },
      }),
    );
    expect(html).toContain('Carrier Example');
    expect(html).toContain('ABC-123');
    expect(html).toContain('aria-label="Copiar guía"');
    expect(html).not.toContain('rounded-lg border p-4');
  });
  it('collapses shipment editing behind a disclosure once a delivered order already has a tracking number', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await SellerOrderDetails({
        order: {
          ...order,
          status: 'delivered',
          nextStatus: null,
          canManageShipment: true,
          shipment: { carrier: 'FedEx', trackingNumber: '794910154078', version: 3 },
          shipmentJob: {
            state: 'done',
            reason: null,
            hasLabel: true,
            providerTrackingNumber: '794910154078',
          },
        },
      }),
    );
    expect(html).toContain('794910154078');
    expect(html).toContain('aria-label="Copiar guía"');
    expect(html).toContain('Editar datos de envío');
    expect(html).toMatch(/<details[^>]*><summary[^>]*>[\s\S]*Editar datos de envío/);
    expect(html).toContain('job-done');
    expect(html).not.toContain('avance logístico disponible');
  });
  it('normalizes malformed parameters and only accepts implemented statuses and UUID detail links', (): void => {
    expect(
      parseSellerOrdersQuery({ page: '-4', status: 'invented', order: 'injected', q: ['a', 'b'] }),
    ).toEqual({ q: '', status: 'all', priority: 'all', page: 1, order: null, tenant: null });
    expect(parseSellerOrdersQuery({ priority: ['attention', 'overdue'] }).priority).toBe('all');
    expect(
      parseSellerOrdersQuery({ order: order.id, page: '3', status: 'processing' }),
    ).toMatchObject({ order: order.id, page: 3, status: 'processing' });
  });
  it('keeps the operational queue when paging, searching or opening an order', async (): Promise<void> => {
    const params = { q: 'ORD-51', priority: 'overdue', page: '2' };
    const query = parseSellerOrdersQuery(params);
    expect(sellerOrdersHref(query, { order: order.id })).toContain(
      'priority=overdue&page=2&order=',
    );
    const html = renderToStaticMarkup(
      await SellerOrdersScreen({ searchParams: Promise.resolve(params) }),
    );
    expect(html).toContain('name="priority" value="overdue"');
  });
  it('preserves filters and page when opening details and removes only the detail parameter when closing', (): void => {
    const query = parseSellerOrdersQuery({ q: 'A&B', status: 'paid', page: '3' });
    expect(sellerOrdersHref(query, { order: order.id })).toBe(
      '/dashboard/orders?q=A%26B&status=paid&page=3&order=' + order.id,
    );
    expect(sellerOrdersHref({ ...query, order: order.id }, { order: null })).toBe(
      '/dashboard/orders?q=A%26B&status=paid&page=3',
    );
  });
  it('keeps the explicit business on every link and ignores a malformed one', (): void => {
    const tenant = '3f2b8c1e-9a4d-4e2b-8c7a-1d2e3f4a5b6c';
    const query = parseSellerOrdersQuery({ status: 'paid', tenant });
    expect(query.tenant).toBe(tenant);
    expect(sellerOrdersHref(query, { order: order.id })).toBe(
      '/dashboard/orders?status=paid&order=' + order.id + '&tenant=' + tenant,
    );
    expect(parseSellerOrdersQuery({ tenant: 'x' }).tenant).toBeNull();
  });
  it('keeps the queue compact and links to scoped details without exposing all addresses and lines in the list', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await SellerOrdersTable({
        orders: [
          order,
          {
            ...order,
            id: '550e8400-e29b-41d4-a716-446655440009',
            orderNumber: 'ORD-CC8F-XTB5-HEHX',
            signal: 'overdue',
            hoursInStatus: 56,
            totalAmountCents: 200000,
            currency: 'USD',
          },
        ],
        query: parseSellerOrdersQuery({ status: 'paid' }),
      }),
    );
    expect(html).toContain('ORD-51');
    expect(html).toContain('ORD-CC8F…HEHX');
    expect(html.match(/Atrasado · 56 h/g)).toHaveLength(2);
    expect(html.match(/Por atender/g)).toHaveLength(2);
    expect(html).toContain('title="ORD-CC8F-XTB5-HEHX"');
    expect(html).toContain('123,45');
    expect(html).toContain('2.000,00');
    expect(html).toContain('tabular-nums');
    expect(html).toContain('€');
    expect(html).toContain('status=paid&amp;order=' + order.id);
    expect(html).not.toContain('Private address');
    expect(html).not.toContain('Private product');
  });
});
