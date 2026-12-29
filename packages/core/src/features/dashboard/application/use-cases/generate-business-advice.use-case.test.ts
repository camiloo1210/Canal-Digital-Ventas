import { describe, it, expect, vi } from 'vitest';
import { GenerateBusinessAdviceUseCase } from '@/dashboard/application/use-cases/generate-business-advice.use-case';
import { prepareAdvisorRequest } from '@/dashboard/application/business-advisor-digest';
import { BusinessAdviceAccessDeniedException } from '@/dashboard/application/exceptions/business-advisor.exception';
import {
  analyzeBusinessIntelligence,
  type IntelligenceSnapshot,
} from '@/dashboard/domain/business-intelligence';

const query = { days: 7, leadTimeDays: 7, targetCoverageDays: 30 };
const snapshot: IntelligenceSnapshot = {
  observedAt: '2026-10-25T12:00:00.000Z',
  currency: 'USD',
  products: [
    {
      id: 'a',
      name: 'Coffee',
      sku: 'PRIVATE-SKU-A',
      category: 'Drinks',
      stock: 2,
      costCents: 100,
      priceCents: 300,
      status: 'active',
      hasVariants: false,
    },
    {
      id: 'b',
      name: 'Tea',
      sku: 'PRIVATE-SKU-B',
      category: 'Drinks',
      stock: 50,
      costCents: 200,
      priceCents: 250,
      status: 'active',
      hasVariants: false,
    },
  ],
  orders: [
    {
      id: 'o1',
      createdAt: '2026-10-24T12:00:00Z',
      currency: 'USD',
      discountCents: 0,
      items: [{ productId: 'a', quantity: 7, subtotalCents: 2100 }],
    },
  ],
  flowOrders: [
    {
      id: 'private-order-id',
      orderNumber: 'PRIVATE-ORDER-NUMBER',
      status: 'processing',
      createdAt: '2026-10-22T12:00:00Z',
      transitions: [{ status: 'processing', at: '2026-10-22T12:30:00Z' }],
    },
  ],
  commerce: { buyers: 5, returningBuyers: 2, refundedCents: '200' },
  customerActivity: {
    asOf: '2026-10-24',
    pageSize: 5,
    followUpDays: 30,
    lapsedDays: 60,
    groups: {
      followUp: { total: 3, page: 1, firstCustomerName: 'Private Buyer', maxOrders: 0, rows: [] },
    },
  },
};
const report = analyzeBusinessIntelligence(snapshot, query);

const privateValues = [
  '"id"',
  '"name"',
  '"category"',
  'sku',
  'email',
  'orderNumber',
  'Private Buyer',
  'PRIVATE-ORDER-NUMBER',
  'private-order-id',
  'PRIVATE-SKU-A',
  'PRIVATE-SKU-B',
  'Coffee',
  'Tea',
  'Drinks',
] as const;

describe('advisor digest', (): void => {
  it('keeps all report aggregates and assigns references without sharing names or identifiers', (): void => {
    const { digest, productNames } = prepareAdvisorRequest(report, 'es', 'summary');
    if (digest.scope !== 'summary') throw new Error('Expected summary context');
    const { sales, finance, inventory, logistics } = digest.sections;
    expect(sales.revenueCents).toBe(2100);
    expect(sales.topByRevenue[0]).toEqual({
      productRef: 1,
      unitsSold: 7,
      revenueCents: 2100,
    });
    expect(sales.buyerActivity).toMatchObject({ buyersToFollowUp: 3 });
    expect(sales.topByUnits[0].productRef).toBe(1);
    expect(finance.mostProfitableProducts[0].productRef).toBe(1);
    expect(inventory.slowMovers[0].productRef).toBe(2);
    expect(Array.from(productNames.entries())).toEqual([
      [1, 'Coffee'],
      [2, 'Tea'],
    ]);
    expect(finance.refundedCents).toBe(200);
    expect(logistics.stuckCount).toBe(1);
    expect(sales.revenueByWeekday).toHaveLength(7);
    // 2026-10-24 is a Saturday.
    expect(sales.revenueByWeekday[6].revenueCents).toBe(2100);
    const serialized = JSON.stringify(digest);
    for (const secret of privateValues) expect(serialized).not.toContain(secret);
  });
  it.each(['sales', 'finance', 'inventory', 'logistics'] as const)(
    'sends only %s facts and the shared period metadata',
    (scope): void => {
      const { digest } = prepareAdvisorRequest(report, 'es', scope);
      const { digest: summary } = prepareAdvisorRequest(report, 'es', 'summary');
      if (summary.scope !== 'summary') throw new Error('Expected summary context');
      expect(digest).toEqual({
        scope,
        locale: 'es',
        currency: 'USD',
        currencyExponent: 2,
        period: { start: '2026-10-18', end: '2026-10-24', days: 7 },
        sections: { [scope]: summary.sections[scope] },
      });
      const serialized = JSON.stringify(digest);
      for (const secret of privateValues) expect(serialized).not.toContain(secret);
      if (scope !== 'sales') expect(serialized).not.toContain('buyersToFollowUp');
      if (scope !== 'inventory') expect(serialized).not.toContain('restockUnits');
      if (scope !== 'finance') expect(serialized).not.toContain('marginBps');
      if (scope !== 'logistics') expect(serialized).not.toContain('stuckCount');
    },
  );
});

describe('GenerateBusinessAdviceUseCase', (): void => {
  const advice = {
    summary: 'ok',
    tips: [{ category: 'promotions' as const, title: 't', detail: 'd' }],
  };
  it('passes the authenticated actor to the read port and the digest to the advisor', async (): Promise<void> => {
    const findForManager = vi.fn().mockResolvedValue(report);
    const advise = vi.fn().mockResolvedValue({
      summary: 'Review [[P1]]',
      tips: [{ category: 'promotions', title: 'Promote [[P1]]', detail: 'Feature [[P1]]' }],
    });
    const result = await new GenerateBusinessAdviceUseCase({ findForManager }, { advise }).execute({
      authenticatedUserId: 'user',
      tenantId: 'tenant',
      ...query,
      locale: 'en',
      scope: 'sales',
    });
    expect(result).toEqual({
      summary: 'Review Coffee',
      tips: [{ category: 'promotions', title: 'Promote Coffee', detail: 'Feature Coffee' }],
    });
    expect(findForManager).toHaveBeenCalledWith('user', 'tenant', query, { page: 1 });
    expect(advise).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'en', currency: 'USD', scope: 'sales' }),
    );
    expect(JSON.stringify(advise.mock.calls[0][0])).not.toContain('Coffee');
  });
  it('uses the summary for internal callers without a scope', async (): Promise<void> => {
    const findForManager = vi.fn().mockResolvedValue(report);
    const advise = vi.fn().mockResolvedValue(advice);
    await new GenerateBusinessAdviceUseCase({ findForManager }, { advise }).execute({
      authenticatedUserId: 'user',
      tenantId: 'tenant',
      ...query,
      locale: 'es',
    });
    expect(advise).toHaveBeenCalledWith(expect.objectContaining({ scope: 'summary' }));
  });
  it('never calls the advisor when the actor cannot see the report', async (): Promise<void> => {
    const advise = vi.fn();
    await expect(
      new GenerateBusinessAdviceUseCase(
        { findForManager: vi.fn().mockResolvedValue(null) },
        { advise },
      ).execute({
        authenticatedUserId: 'x',
        tenantId: 'tenant',
        ...query,
        locale: 'es',
        scope: 'summary',
      }),
    ).rejects.toBeInstanceOf(BusinessAdviceAccessDeniedException);
    expect(advise).not.toHaveBeenCalled();
  });
  it('reconstructs a custom range from primitive input fields', async (): Promise<void> => {
    const findForManager = vi.fn().mockResolvedValue(report);
    const advise = vi.fn().mockResolvedValue(advice);
    await new GenerateBusinessAdviceUseCase({ findForManager }, { advise }).execute({
      authenticatedUserId: 'user',
      tenantId: 'tenant',
      ...query,
      endDate: '2026-10-24',
      locale: 'es',
      scope: 'logistics',
    });
    expect(findForManager).toHaveBeenCalledWith(
      'user',
      'tenant',
      {
        ...query,
        endDate: '2026-10-24',
      },
      undefined,
    );
  });
});
