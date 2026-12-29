import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider, createTranslator } from 'next-intl';
import { DashboardOverviewFilters } from '@/features/dashboard/components/dashboard-overview-filters';
import {
  parseCustomerActivitySelection,
  parseIntelligencePeriod,
  parseIntelligenceQuery,
} from '@/features/dashboard/queries/business-intelligence-query';
import { BusinessIntelligenceFilters } from '@/features/dashboard/components/business-intelligence-filters';
import { visibleIntelligenceProducts } from '@/features/dashboard/components/business-intelligence-products';
import { BusinessIntelligenceDashboard } from '@/features/dashboard/components/business-intelligence-dashboard';
import { TenantScope } from '@/features/dashboard/components/tenant-scope';
import { analyzeBusinessIntelligence } from '@/dashboard/domain/business-intelligence';
import es from '@/messages/es.json';

vi.mock('@/features/dashboard/actions/business-advice.actions', (): object => ({
  generateBusinessAdviceAction: vi.fn(),
}));
vi.mock('next-intl/server', (): object => ({
  getTranslations: async (): Promise<
    ReturnType<typeof createTranslator<typeof es.BusinessIntelligence>>
  > => createTranslator({ locale: 'es', messages: es.BusinessIntelligence }),
}));

const report = analyzeBusinessIntelligence(
  {
    observedAt: '2026-10-25T12:00:00Z',
    currency: 'USD',
    orders: [],
    flowOrders: [
      {
        id: 'o1',
        orderNumber: 'ORD-1',
        status: 'paid',
        createdAt: '2026-10-01T00:00:00Z',
        transitions: [{ status: 'paid', at: '2026-10-01T00:00:00Z' }],
      },
    ],
    products: [
      {
        id: 'a',
        name: 'Café orgánico',
        category: 'Bebidas',
        sku: 'COF',
        costCents: 12345,
        priceCents: 18000,
        stock: 0,
        status: 'active',
        hasVariants: false,
      },
      {
        id: 'b',
        name: 'Té',
        category: 'Bebidas',
        sku: 'TEA',
        costCents: 200,
        priceCents: 300,
        stock: 5,
        status: 'active',
        hasVariants: false,
      },
    ],
  },
  { days: 30, leadTimeDays: 7, targetCoverageDays: 30 },
);

describe('business intelligence delivery', (): void => {
  it.each(['summary', 'sales', 'finance', 'inventory', 'logistics'] as const)(
    'renders one AI request with the %s scope and applied dates',
    (scope): void => {
      const html = renderToStaticMarkup(
        <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
          <BusinessIntelligenceDashboard report={report} initialArea={scope} />
        </NextIntlClientProvider>,
      );
      const fields = html.match(/<input[^>]*name="scope"[^>]*>/g);
      expect(fields).toHaveLength(1);
      expect(fields?.[0]).toContain(`value="${scope}"`);
      expect(html).toContain(es.BusinessIntelligence.advisorScope[scope]);
      expect(html).toContain('name="from" value="2026-09-25"');
      expect(html).toContain('name="to" value="2026-10-24"');
    },
  );
  it('keeps the customer queues in Sales, preserves the business and period, and links to the last paid order', (): void => {
    expect(
      parseCustomerActivitySelection({ customerGroup: 'followUp', customerPage: '2' }),
    ).toEqual({
      group: 'followUp',
      page: 2,
    });
    expect(parseCustomerActivitySelection({ customerGroup: ['top'], customerPage: '-2' })).toEqual({
      group: undefined,
      page: 1,
    });
    const tenant = '829f651b-3db4-4dc5-baa8-f16369083ba1';
    const lastOrder = '34aed711-92ac-4e82-9814-08b1db7a6556';
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <TenantScope tenantId={tenant}>
          <BusinessIntelligenceDashboard
            initialArea="sales"
            report={{
              ...report,
              query: { ...report.query, endDate: '2026-10-24' },
              customerActivity: {
                asOf: '2026-10-24',
                pageSize: 5,
                followUpDays: 30,
                lapsedDays: 60,
                groups: {
                  followUp: {
                    total: 6,
                    page: 1,
                    firstCustomerName: 'Ada Contreras',
                    maxOrders: 0,
                    rows: [
                      {
                        name: 'Ada Contreras',
                        lastOrderId: lastOrder,
                        lastPurchaseDate: '2026-09-24',
                        daysSincePurchase: 30,
                        periodOrders: 0,
                        rank: 1,
                      },
                    ],
                  },
                },
              },
            }}
          />
        </TenantScope>
      </NextIntlClientProvider>,
    );
    expect(html).toContain('Actividad de clientes');
    expect(html).toContain('Clientes para contactar');
    expect(html).toContain('30 días sin compra');
    expect(html).toContain(
      `from=2026-09-25&amp;to=2026-10-24&amp;customerPage=2&amp;tenant=${tenant}#bi-sales`,
    );
    expect(html).toContain(`/dashboard/orders?order=${lastOrder}&amp;tenant=${tenant}`);
    expect(html).not.toContain('NaN');
  });
  it('parses GET primitives and safely defaults malformed and repeated values', (): void => {
    expect(
      parseIntelligenceQuery({ days: '90', leadTimeDays: '14', targetCoverageDays: '45' }),
    ).toEqual({ days: 90, leadTimeDays: 14, targetCoverageDays: 45 });
    expect(
      parseIntelligenceQuery({ days: ['7', '90'], leadTimeDays: '-1', targetCoverageDays: 'oops' }),
    ).toEqual({ days: 30, leadTimeDays: 7, targetCoverageDays: 30 });
  });
  it('searches names, SKU and categories and filters precomputed signals', (): void => {
    expect(
      visibleIntelligenceProducts(report.products, 'cafe', 'all', 'revenue').map(
        (p): string => p.id,
      ),
    ).toEqual(['a']);
    expect(
      visibleIntelligenceProducts(report.products, 'tea', 'all', 'revenue').map(
        (p): string => p.id,
      ),
    ).toEqual(['b']);
    expect(
      visibleIntelligenceProducts(report.products, '', 'outOfStock', 'revenue').map(
        (p): string => p.id,
      ),
    ).toEqual(['a']);
    expect(visibleIntelligenceProducts(report.products, 'missing', 'all', 'revenue')).toEqual([]);
    expect(
      visibleIntelligenceProducts(
        [
          { ...report.products[0], estimatedProfitCents: 800 },
          { ...report.products[1], estimatedProfitCents: -200 },
        ],
        '',
        'all',
        'lowestProfit',
      ).map((product): string => product.id),
    ).toEqual(['b', 'a']);
  });
  it('renders honest empty data, assumptions, localized controls and product actions', async (): Promise<void> => {
    const summaryHtml = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard report={report} />
      </NextIntlClientProvider>,
    );
    const salesHtml = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard report={report} initialArea="sales" />
      </NextIntlClientProvider>,
    );
    const inventoryHtml = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard report={report} initialArea="inventory" />
      </NextIntlClientProvider>,
    );
    expect(salesHtml).toContain('Sin ventas en este período');
    expect(salesHtml).not.toContain('Actividad de clientes');
    expect(summaryHtml).toContain('Evolución de las ventas');
    expect(summaryHtml).toContain('Requiere atención');
    expect(summaryHtml).toContain('Cómo calculamos los indicadores');
    expect(inventoryHtml).toContain('Café orgánico');
    expect(inventoryHtml).toContain('Productos por señal');
    expect(inventoryHtml).toContain('conic-gradient');
    expect(inventoryHtml).toContain('/dashboard/catalog/products/a/edit');
    expect(inventoryHtml).toContain('divide-y divide-border');
    expect(inventoryHtml).not.toContain('rounded-lg border bg-muted/20 p-4');
    const filters = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceFilters query={report.query} maxDate="2026-10-25" />
      </NextIntlClientProvider>,
    );
    expect(filters).toContain('name="leadTimeDays"');
    expect(filters).toContain('value="30"');
    expect(summaryHtml).toContain('Sin base de comparación');
    expect(summaryHtml).not.toContain('NaN');
    expect(summaryHtml).not.toContain('Infinity');
  });
  it('renders compact collapsed period filters in the header popover', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceFilters query={report.query} maxDate="2026-10-25" />
      </NextIntlClientProvider>,
    );
    const disclosure = html.match(/<details id="bi-filters"[^>]*>/);
    expect(disclosure).not.toBeNull();
    expect(disclosure?.[0]).not.toMatch(/\sopen(?:\s|=|>)/);
    expect(html).toContain('aria-label="Configurar análisis y reposición"');
    expect(html).toContain('Últimos 30 días');
  });
  it('segments domains into real tabs and surfaces pending notes discreetly', (): void => {
    const summaryHtml = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard report={report} />
      </NextIntlClientProvider>,
    );
    for (const area of ['summary', 'sales', 'finance', 'inventory', 'logistics']) {
      expect(summaryHtml).toContain(`id="bi-tab-${area}"`);
    }
    expect(summaryHtml).toContain('id="bi-summary"');
    expect(summaryHtml).not.toContain('id="bi-finance"');
    expect(summaryHtml).not.toContain('id="bi-logistics"');

    const salesHtml = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard report={report} initialArea="sales" />
      </NextIntlClientProvider>,
    );
    expect(salesHtml).toContain('Período anterior');
    expect(salesHtml).toContain('Productos que impulsan tus ventas');
    expect(salesHtml).not.toContain('Ver nombres y valores completos');

    const financeHtml = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard report={report} initialArea="finance" />
      </NextIntlClientProvider>,
    );
    expect(financeHtml).toContain('Métricas aún no activas');
    expect(financeHtml).toContain('Evolución del beneficio estimado');
    expect(financeHtml).toContain('Utilidad operativa');
    expect(financeHtml).toContain('Rendimiento');

    const logisticsHtml = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard report={report} initialArea="logistics" />
      </NextIntlClientProvider>,
    );
    expect(logisticsHtml).toContain('Entregas a tiempo');
    expect(logisticsHtml).toContain(es.BusinessIntelligence.flowTitle);
    expect(logisticsHtml).toContain(es.BusinessIntelligence.flowStatus.paid);
    expect(logisticsHtml).toContain('conic-gradient');
  });

  it('shows the signed comparison and the exact-value disclosure when sales exist', (): void => {
    const first = report.daily[0];
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard
          report={{
            ...report,
            revenueCents: 7500,
            previousRevenueCents: 10000,
            revenueChangeBps: -2500,
            orderCount: 1,
            daily: [{ ...first, revenueCents: 7500, previousRevenueCents: 10000 }],
          }}
        />
      </NextIntlClientProvider>,
    );
    expect(html).toMatch(/[-−]25\s*%/);
    expect(html).toContain('lucide-arrow-down-right');
    expect(html).toContain('Explorar datos diarios');
  });
  it('accepts a valid custom date range and falls back to presets when it is invalid', (): void => {
    const now = new Date('2026-10-25T12:00:00Z');
    expect(
      parseIntelligenceQuery({ from: '2026-10-01', to: '2026-10-10', days: '7' }, now),
    ).toMatchObject({ days: 10, endDate: '2026-10-10' });
    for (const bad of [
      { from: '2026-10-10', to: '2026-10-01' },
      { from: '2026-10-01', to: '2026-10-26' },
      { from: '2025-01-01', to: '2026-10-25' },
      { from: '2026-02-30', to: '2026-03-02' },
      { from: 'x', to: '2026-10-10' },
      { from: '2026-10-01' },
    ])
      expect(parseIntelligenceQuery({ ...bad, days: '7' }, now)).toEqual({
        days: 7,
        leadTimeDays: 7,
        targetCoverageDays: 30,
      });
  });
  it('renders the order flow section cleanly inside the logistics tab', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard report={report} initialArea="logistics" />
      </NextIntlClientProvider>,
    );
    expect(html).toContain(es.BusinessIntelligence.flowTitle);
    expect(html).toContain(es.BusinessIntelligence.flowStatus.paid);
    expect(html).not.toContain('rounded-lg border bg-muted/20 p-4');
  });
  it('renders the date range inputs bound to the active custom range', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es}>
        <BusinessIntelligenceFilters
          query={{ days: 10, endDate: '2026-10-10', leadTimeDays: 7, targetCoverageDays: 30 }}
          maxDate="2026-10-25"
        />
      </NextIntlClientProvider>,
    );
    expect(html).toContain('name="from"');
    expect(html).toContain('value="2026-10-01"');
    expect(html).toContain('value="2026-10-10"');
    expect(html).toContain('max="2026-10-25"');
  });
  it('parses the overview period with the same range rules', (): void => {
    const now = new Date('2026-10-25T12:00:00Z');
    expect(parseIntelligencePeriod({ days: '90' }, now)).toEqual({ days: 90 });
    expect(parseIntelligencePeriod({ from: '2026-10-01', to: '2026-10-10' }, now)).toEqual({
      days: 10,
      endDate: '2026-10-10',
    });
    expect(parseIntelligencePeriod({ from: '2026-10-10', to: '2026-10-01' }, now)).toEqual({
      days: 30,
    });
  });
  it('renders overview date filters bound to the active range', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es}>
        <DashboardOverviewFilters
          period={{ days: 10, endDate: '2026-10-10' }}
          maxDate="2026-10-25"
        />
      </NextIntlClientProvider>,
    );
    expect(html).toContain('action="/dashboard"');
    expect(html).toContain('name="from"');
    expect(html).toContain('value="2026-10-01"');
    expect(html).toContain('value="2026-10-10"');
    expect(html).toContain('max="2026-10-25"');
  });
  it('discloses excluded foreign-currency money while keeping order/unit counts explicit', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <BusinessIntelligenceDashboard report={{ ...report, excludedCurrencyOrders: 1 }} />
      </NextIntlClientProvider>,
    );
    expect(html).toContain('solo en USD');
    expect(html).toContain('otras monedas');
    expect(html).toContain('unidades sí se incluyen');
  });
});
