import { describe, it, expect, vi } from 'vitest';
import {
  GeminiBusinessAdvisorAdapter,
  parseAdvice,
} from '@/dashboard/infrastructure/gemini-business-advisor.adapter';
import type { BusinessAdvisorDigest } from '@/dashboard/application/ports/out/business-advisor.port';
import { prepareAdvisorRequest } from '@/dashboard/application/business-advisor-digest';
import { analyzeBusinessIntelligence } from '@/dashboard/domain/business-intelligence';

const digest: BusinessAdvisorDigest = {
  scope: 'logistics',
  locale: 'es',
  currency: 'USD',
  currencyExponent: 2,
  period: { start: '2026-10-18', end: '2026-10-24', days: 7 },
  sections: {
    logistics: {
      totalOrders: 12,
      cancellationRateBps: 0,
      statusCounts: [{ status: 'paid', count: 12 }],
      stages: [],
      stuckCount: 4,
      stuckThresholdHours: 48,
      unknownSinceCount: 0,
    },
  },
};
const good = JSON.stringify({
  summary: 'Resumen',
  tips: [
    { category: 'operations', title: 'Revisar pedidos', detail: 'Revisa los cuatro estancados.' },
  ],
});
const reply = (text: string): Response =>
  new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), {
    status: 200,
  });

const report = analyzeBusinessIntelligence(
  {
    observedAt: '2026-10-25T12:00:00Z',
    currency: 'USD',
    products: [
      {
        id: 'private-product-key',
        name: 'Private Product Name',
        sku: 'PRIVATE-SKU',
        category: 'Private Category',
        stock: 1,
        costCents: 100,
        priceCents: 200,
        status: 'active',
        hasVariants: false,
      },
    ],
    orders: [
      {
        id: 'private-order-key',
        createdAt: '2026-10-24T12:00:00Z',
        currency: 'USD',
        discountCents: 0,
        items: [{ productId: 'private-product-key', quantity: 2, subtotalCents: 400 }],
      },
    ],
    flowOrders: [],
  },
  { days: 7, leadTimeDays: 7, targetCoverageDays: 30 },
);

describe('Gemini business advisor', (): void => {
  it('sends the digest with the key in a header, not in the URL, and parses structured output', async (): Promise<void> => {
    const fetcher = vi.fn().mockResolvedValue(reply(good));
    const advice = await new GeminiBusinessAdvisorAdapter('secret', 'gemini-test', fetcher).advise(
      digest,
    );
    expect(advice.tips[0].category).toBe('operations');
    const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/models/gemini-test:generateContent');
    expect(url).not.toContain('secret');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('secret');
    const body = JSON.parse(init.body as string) as {
      contents: { parts: { text: string }[] }[];
      systemInstruction: { parts: { text: string }[] };
    };
    expect(JSON.parse(body.contents[0].parts[0].text)).toEqual(digest);
    expect(body.systemInstruction.parts[0].text).toContain(
      'order fulfillment and operations specialist',
    );
  });
  it.each([
    ['summary', 'e-commerce business strategist'],
    ['sales', 'e-commerce sales and customer retention specialist'],
    ['finance', 'retail profitability and management accounting analyst'],
    ['inventory', 'retail inventory and replenishment planner'],
    ['logistics', 'e-commerce order fulfillment and operations specialist'],
  ] as const)(
    'sends the %s specialist prompt without names or operational identifiers',
    async (scope, role): Promise<void> => {
      const { digest } = prepareAdvisorRequest(report, 'es', scope);
      const fetcher = vi.fn().mockResolvedValue(reply(good));
      await new GeminiBusinessAdvisorAdapter('test-key', undefined, fetcher).advise(digest);

      const [, init] = fetcher.mock.calls[0] as [string, RequestInit];
      const body = init.body as string;
      const sent = JSON.parse(body) as {
        systemInstruction: { parts: { text: string }[] };
        contents: { parts: { text: string }[] }[];
      };
      expect(sent.systemInstruction.parts[0].text).toMatch(new RegExp(`^You are an? ${role}`));
      expect(JSON.parse(sent.contents[0].parts[0].text)).toEqual(digest);
      for (const value of [
        'Private Product Name',
        'Private Category',
        'PRIVATE-SKU',
        'private-product-key',
        'private-order-key',
        'test-key',
      ])
        expect(body).not.toContain(value);
    },
  );
  it('reports a missing key without calling the network', async (): Promise<void> => {
    const fetcher = vi.fn();
    await expect(
      new GeminiBusinessAdvisorAdapter(undefined, 'm', fetcher).advise(digest),
    ).rejects.toMatchObject({ name: 'BusinessAdvisorException', reason: 'not_configured' });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('translates HTTP and network failures without leaking provider detail', async (): Promise<void> => {
    for (const fetcher of [
      vi.fn().mockResolvedValue(new Response('quota detail', { status: 429 })),
      vi.fn().mockRejectedValue(new Error('socket hang up')),
    ])
      await expect(
        new GeminiBusinessAdvisorAdapter('k', 'm', fetcher).advise(digest),
      ).rejects.toMatchObject({
        reason: 'unavailable',
        message: 'Unable to generate business advice',
      });
  });
  it('keeps only the HTTP status when the provider error body echoes request data', async (): Promise<void> => {
    const errorResponse = new Response('Private Product Name', { status: 429 });
    const readBody = vi.spyOn(errorResponse, 'text');
    const fetcher = vi.fn().mockResolvedValue(errorResponse);
    await expect(
      new GeminiBusinessAdvisorAdapter('k', 'm', fetcher).advise(digest),
    ).rejects.toMatchObject({
      originalError: { message: 'Gemini responded with HTTP 429' },
    });
    expect(readBody).not.toHaveBeenCalled();
  });
  it('rejects malformed or empty model output', async (): Promise<void> => {
    for (const text of ['not json', '{}', JSON.stringify({ summary: 's', tips: [] })])
      await expect(
        new GeminiBusinessAdvisorAdapter('k', 'm', vi.fn().mockResolvedValue(reply(text))).advise(
          digest,
        ),
      ).rejects.toMatchObject({ reason: 'invalid_response' });
  });
  it('translates malformed response envelopes into typed invalid-response errors', async (): Promise<void> => {
    for (const payload of [
      null,
      [],
      {},
      { candidates: null },
      { candidates: [null] },
      { candidates: [{ content: null }] },
      { candidates: [{ content: { parts: [null] } }] },
      { candidates: [{ content: { parts: [{ text: 42 }] } }] },
    ]) {
      const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(payload)));
      await expect(
        new GeminiBusinessAdvisorAdapter('k', 'm', fetcher).advise(digest),
      ).rejects.toMatchObject({ name: 'BusinessAdvisorException', reason: 'invalid_response' });
    }
  });
  it('translates invalid response JSON into a typed invalid-response error', async (): Promise<void> => {
    const fetcher = vi.fn().mockResolvedValue(new Response('not json'));
    await expect(
      new GeminiBusinessAdvisorAdapter('k', 'm', fetcher).advise(digest),
    ).rejects.toMatchObject({ name: 'BusinessAdvisorException', reason: 'invalid_response' });
  });
  it('drops tips outside the contract, caps lengths and the tip count', (): void => {
    const tips = [
      { category: 'hacking', title: 'x', detail: 'y' },
      { category: 'pricing', title: '', detail: 'y' },
      ...Array.from({ length: 12 }, (_, index): object => ({
        category: 'growth',
        title: `t${index}`,
        detail: 'd'.repeat(2000),
      })),
    ];
    const advice = parseAdvice(JSON.stringify({ summary: 's', tips }));
    expect(advice.tips).toHaveLength(8);
    expect(advice.tips.every((tip): boolean => tip.detail.length <= 700)).toBe(true);
  });
  it('trims api key whitespace and uses default gemini-2.5-flash-lite model when omitted', async (): Promise<void> => {
    const fetcher = vi.fn().mockResolvedValue(reply(good));
    await new GeminiBusinessAdvisorAdapter('  secret-key  ', undefined, fetcher).advise(digest);
    const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/models/gemini-2.5-flash-lite:generateContent');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('secret-key');
    const parsedBody = JSON.parse(init.body as string) as {
      generationConfig: { temperature?: number };
    };
    expect(parsedBody.generationConfig.temperature).toBe(0.4);
  });
  it('omits temperature from generation config when model starts with gemini-3', async (): Promise<void> => {
    const fetcher = vi.fn().mockResolvedValue(reply(good));
    await new GeminiBusinessAdvisorAdapter('secret', 'gemini-3-flash', fetcher).advise(digest);
    const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('/models/gemini-3-flash:generateContent');
    const parsedBody = JSON.parse(init.body as string) as {
      generationConfig: { temperature?: number };
    };
    expect(parsedBody.generationConfig.temperature).toBeUndefined();
  });
});
