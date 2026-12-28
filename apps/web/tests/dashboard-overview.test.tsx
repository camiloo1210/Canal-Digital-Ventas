import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import type { DashboardOverviewReadModel } from '@canaldigital/packages/core';
import es from '@/messages/es.json';
import { DashboardOverview } from '@/features/dashboard/components/dashboard-overview';
import { TenantScope } from '@/features/dashboard/components/tenant-scope';

vi.mock('next-intl/server', (): object => ({
  getLocale: async (): Promise<string> => 'es',
  getTranslations: async (): Promise<
    ReturnType<typeof createTranslator<typeof es.AdminOverview>>
  > => createTranslator({ locale: 'es', messages: es.AdminOverview }),
}));
vi.mock('@/features/orders/components/order-status-badge', (): object => ({
  OrderStatusBadge: ({ status }: { status: string }): React.JSX.Element => <span>{status}</span>,
}));
vi.mock('@/features/dashboard/components/dashboard-revenue-chart', (): object => ({
  DashboardRevenueChart: (): null => null,
}));

const overview: DashboardOverviewReadModel = {
  kpis: {
    currency: 'USD',
    periodStart: '2026-10-12',
    periodEnd: '2026-10-18',
    previousPeriodStart: '2026-10-05',
    previousPeriodEnd: '2026-10-11',
    revenueCents: 250000,
    previousRevenueCents: 200000,
    revenueChangeBps: 2500,
    excludedCurrencyOrders: 0,
    orderCount: 8,
    orderChangeBps: -2000,
    averageOrderValueCents: 31250,
    averageOrderChangeBps: 0,
    lifetimeRevenueCents: 987600,
    lifetimeOrderCount: 41,
    totalCustomers: 17,
    buyingCustomers: 6,
    buyingCustomersChangeBps: 5000,
  },
  revenueTrend: [
    {
      start: '2026-10-12',
      end: '2026-10-18',
      previousStart: '2026-10-05',
      previousEnd: '2026-10-11',
      revenueCents: 250000,
      previousRevenueCents: 200000,
    },
  ],
  tenantName: 'Store',
  tenantSlug: 'store',
  observedAt: '2026-10-19T17:00:00Z',
  awaitingPreparation: 0,
  processing: 0,
  shipped: 0,
  pendingPayment: 0,
  activeProducts: 0,
  activeCategories: 0,
  outOfStock: 0,
  lowStock: 2,
  withoutImage: 0,
  recentOrders: [],
};
const access = { orders: true, catalog: true, manageCatalog: true, reports: true };

describe('dashboard overview presentation', (): void => {
  it('leads with 4 period KPIs and links to authorized queues and sidebar reports for the same store', async (): Promise<void> => {
    const tenantId = '550e8400-e29b-41d4-a716-446655440000';
    const content = await DashboardOverview({
      overview,
      access,
      salesFilters: <form aria-label="Filtrar ventas" />,
    });
    const html = renderToStaticMarkup(<TenantScope tenantId={tenantId}>{content}</TenantScope>);

    for (const status of ['paid', 'processing', 'pending_payment']) {
      expect(html).toContain(`href="/dashboard/orders?status=${status}&amp;tenant=${tenantId}"`);
    }
    expect(html.indexOf('Ingresos netos')).toBeLessThan(html.indexOf('?status=paid'));
    expect(html).toContain(
      `/dashboard/business-intelligence?from=2026-10-12&amp;to=2026-10-18&amp;tenant=${tenantId}#bi-inventory`,
    );
    expect(html).toContain('Filtrar ventas');
    expect(html.indexOf('Ingresos netos')).toBeLessThan(html.indexOf('Filtrar ventas'));
    expect(html).not.toContain('UTC');
  });

  it('shows a queue count without linking to a section the member cannot open', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await DashboardOverview({
        overview: { ...overview, awaitingPreparation: 37 },
        access: { orders: false, catalog: false, manageCatalog: false, reports: false },
      }),
    );
    expect(html).toContain('37');
    expect(html).not.toContain('href="/dashboard/orders');
    expect(html).not.toContain('href="/dashboard/catalog');
    expect(html).not.toContain('href="/dashboard/business-intelligence');
  });

  it('shows 4 period KPIs (net revenue, paid orders, AOV, buying customers) and low-stock health without mixing lifetime revenue', async (): Promise<void> => {
    const html = renderToStaticMarkup(await DashboardOverview({ overview, access }));
    expect(html).toContain('Ingresos netos');
    expect(html).toContain('2.500,00');
    expect(html).toContain('Pedidos pagados');
    expect(html).toContain('Ticket promedio');
    expect(html).toContain('312,50');
    expect(html).toContain('Clientes que compraron');
    expect(html).toContain('De 17 clientes registrados');
    expect(html).toContain('Stock bajo (&lt; 5)');
    expect(html).toContain('25');
    expect(html).not.toContain('Ingresos totales');
  });

  it('shows comparison directions, totals and exact chart values', async (): Promise<void> => {
    const html = renderToStaticMarkup(await DashboardOverview({ overview, access }));
    expect(html).toContain('Período seleccionado');
    expect(html).toContain('Período anterior');
    expect(html).toContain('2.000,00');
    expect(html).toContain('Ver valores por fecha');
    expect(html).toMatch(/[-−]20/);
    expect(html).toContain('+50');
    expect(html).toContain('text-success');
    expect(html).toContain('text-destructive');
  });

  it('marks a revenue drop and a missing baseline honestly', async (): Promise<void> => {
    const drop = renderToStaticMarkup(
      await DashboardOverview({
        access,
        overview: { ...overview, kpis: { ...overview.kpis, revenueChangeBps: -1000 } },
      }),
    );
    expect(drop).toContain('text-destructive');
    const none = renderToStaticMarkup(
      await DashboardOverview({
        access,
        overview: { ...overview, kpis: { ...overview.kpis, revenueChangeBps: null } },
      }),
    );
    expect(none).toContain('Sin base de comparación');
  });

  it('shows honest empty states and the first category action', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await DashboardOverview({
        overview: {
          ...overview,
          kpis: { ...overview.kpis, revenueCents: 0, previousRevenueCents: 0 },
          revenueTrend: [],
        },
        access,
      }),
    );
    expect(html).toContain('Todavía no hay pedidos');
    expect(html).toContain('Crear primera categoría');
    expect(html).toContain('No tienes pedidos pagados pendientes');
    expect(html).not.toContain('45,678');
    expect(html).not.toContain('Total Revenue');
    expect(html).toContain('Sin ingresos netos en los dos períodos');
    expect(html).not.toContain('Ver valores por fecha');
  });

  it('links recent orders to real details, truncates long order codes cleanly, and formats persisted minor units', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await DashboardOverview({
        access,
        overview: {
          ...overview,
          activeCategories: 2,
          activeProducts: 10,
          awaitingPreparation: 37,
          recentOrders: [
            {
              id: 'real-order',
              orderNumber: 'ORD-CC8F-XTB5-HEHX',
              status: 'paid',
              createdAt: '2026-10-19T16:00:00Z',
              customerName: 'Camila Mendoza',
              currency: 'USD',
              totalAmountCents: 12345,
            },
          ],
        },
      }),
    );
    expect(html).toContain('/dashboard/orders?order=real-order');
    expect(html).toContain('Camila Mendoza');
    expect(html).toContain('title="ORD-CC8F-XTB5-HEHX"');
    expect(html).toContain('ORD-CC8F…HEHX');
    expect(html).toContain('123,45');
    expect(html).toContain('Revisar catálogo');
    expect(html).not.toContain('No tienes pedidos pagados pendientes');
    expect(html).toContain('37');
  });
});
