import type {
  BusinessIntelligenceReport,
  IntelligenceProductResult,
  IntelligenceSignal,
} from '@/dashboard/domain/business-intelligence';
import type {
  AdviceLocale,
  AdviceScope,
  AdvisorSections,
  BusinessAdvisorDigest,
} from '@/dashboard/application/ports/out/business-advisor.port';
import { currencyExponent } from '@/shared/domain/money-format';

const LIST_LIMIT = 10;
type ProductRef = (item: IntelligenceProductResult) => number;

function salesProduct(
  item: IntelligenceProductResult,
  productRef: ProductRef,
): AdvisorSections['sales']['topByRevenue'][number] {
  return {
    productRef: productRef(item),
    unitsSold: item.unitsSold,
    revenueCents: item.revenueCents,
  };
}

function salesFacts(
  report: BusinessIntelligenceReport,
  productRef: ProductRef,
): AdvisorSections['sales'] {
  const weekdays = Array.from(
    { length: 7 },
    (_, weekday): { weekday: number; revenueCents: number; unitsSold: number } => ({
      weekday,
      revenueCents: 0,
      unitsSold: 0,
    }),
  );
  for (const point of report.daily) {
    const bucket = weekdays[new Date(`${point.date}T00:00:00Z`).getUTCDay()];
    bucket.revenueCents += point.revenueCents;
    bucket.unitsSold += point.unitsSold;
  }
  const activity = report.customerActivity;
  return {
    revenueCents: report.revenueCents,
    previousRevenueCents: report.previousRevenueCents,
    revenueChangeBps: report.revenueChangeBps,
    excludedCurrencyOrders: report.excludedCurrencyOrders,
    orderCount: report.orderCount,
    unitsSold: report.unitsSold,
    averageOrderCents: report.averageOrderCents,
    returningBuyerRateBps: report.returningBuyerRateBps,
    revenueByWeekday: weekdays,
    topByRevenue: report.productRankings.revenue.map(
      (item): AdvisorSections['sales']['topByRevenue'][number] => salesProduct(item, productRef),
    ),
    topByUnits: report.productRankings.units.map(
      (item): AdvisorSections['sales']['topByUnits'][number] => salesProduct(item, productRef),
    ),
    buyerActivity: activity
      ? {
          asOf: activity.asOf,
          followUpDays: activity.followUpDays,
          lapsedDays: activity.lapsedDays,
          buyersInPeriod: activity.groups.top?.total ?? 0,
          buyersToFollowUp: activity.groups.followUp?.total ?? 0,
          lapsedBuyers: activity.groups.lapsed?.total ?? 0,
        }
      : null,
  };
}

function financeFacts(
  report: BusinessIntelligenceReport,
  productRef: ProductRef,
): AdvisorSections['finance'] {
  const products = report.products
    .filter((item): boolean => item.unitsSold > 0)
    .sort(
      (a, b): number => a.estimatedProfitCents - b.estimatedProfitCents || a.id.localeCompare(b.id),
    );
  const financialProduct = (
    item: IntelligenceProductResult,
  ): AdvisorSections['finance']['leastProfitableProducts'][number] => ({
    ...salesProduct(item, productRef),
    estimatedProfitCents: item.estimatedProfitCents,
    marginBps: item.marginBps,
  });
  return {
    estimatedProfitCents: report.estimatedProfitCents,
    marginBps: report.marginBps,
    refundedCents: report.refundedCents,
    excludedCurrencyOrders: report.excludedCurrencyOrders,
    profitByDay: report.daily.map(
      ({
        date,
        previousDate,
        estimatedProfitCents,
        previousEstimatedProfitCents,
      }): AdvisorSections['finance']['profitByDay'][number] => ({
        date,
        previousDate,
        estimatedProfitCents,
        previousEstimatedProfitCents,
      }),
    ),
    mostProfitableProducts: products.slice(-LIST_LIMIT).reverse().map(financialProduct),
    leastProfitableProducts: products.slice(0, LIST_LIMIT).map(financialProduct),
  };
}

function inventoryFacts(
  report: BusinessIntelligenceReport,
  productRef: ProductRef,
): AdvisorSections['inventory'] {
  const signalCounts: Partial<Record<IntelligenceSignal, number>> = {};
  for (const item of report.products) {
    signalCounts[item.signal] = (signalCounts[item.signal] ?? 0) + 1;
  }
  const slow = report.products
    .filter((item): boolean => item.signal === 'noSales')
    .sort((a, b): number => {
      const aValue = BigInt(a.stock) * BigInt(a.costCents);
      const bValue = BigInt(b.stock) * BigInt(b.costCents);
      if (aValue === bValue) return a.id.localeCompare(b.id);
      return aValue > bValue ? -1 : 1;
    });
  const inventoryProduct = (
    item: IntelligenceProductResult,
  ): AdvisorSections['inventory']['restockPriorities'][number] => ({
    productRef: productRef(item),
    signal: item.signal,
    unitsSold: item.unitsSold,
    stock: item.stock,
    coverageDays: item.coverageDays,
    restockUnits: item.restockUnits,
  });
  return {
    inventoryCostCents: report.inventoryCostCents,
    unsoldProductCount: report.unsoldProductCount,
    unsoldInventoryCents: report.unsoldInventoryCents,
    restockCount: report.restockCount,
    leadTimeDays: report.query.leadTimeDays,
    targetCoverageDays: report.query.targetCoverageDays,
    signalCounts,
    restockPriorities: report.priorities.slice(0, LIST_LIMIT).map(inventoryProduct),
    slowMovers: slow.slice(0, LIST_LIMIT).map(inventoryProduct),
  };
}

function logisticsFacts(report: BusinessIntelligenceReport): AdvisorSections['logistics'] {
  const flow = report.orderFlow;
  return {
    cancellationRateBps: report.cancellationRateBps,
    totalOrders: flow.totalOrders,
    statusCounts: flow.statusCounts.map(
      ({ status, count }): AdvisorSections['logistics']['statusCounts'][number] => ({
        status,
        count,
      }),
    ),
    stages: flow.stages.map(
      ({ from, to, averageMinutes, samples }): AdvisorSections['logistics']['stages'][number] => ({
        from,
        to,
        averageMinutes,
        samples,
      }),
    ),
    stuckCount: flow.stuckCount,
    stuckThresholdHours: flow.stuckThresholdHours,
    unknownSinceCount: flow.unknownSinceCount,
  };
}

/** Only the selected section's allowlisted facts leave the application, unless it is the summary. */
function buildAdvisorDigest(
  report: BusinessIntelligenceReport,
  locale: AdviceLocale,
  scope: AdviceScope,
  productRef: ProductRef,
): BusinessAdvisorDigest {
  const metadata = {
    locale,
    currency: report.currency,
    currencyExponent: currencyExponent(report.currency),
    period: {
      start: report.daily[0].date,
      end: report.daily[report.daily.length - 1].date,
      days: report.query.days,
    },
  };
  switch (scope) {
    case 'sales':
      return { ...metadata, scope, sections: { sales: salesFacts(report, productRef) } };
    case 'finance':
      return { ...metadata, scope, sections: { finance: financeFacts(report, productRef) } };
    case 'inventory':
      return { ...metadata, scope, sections: { inventory: inventoryFacts(report, productRef) } };
    case 'logistics':
      return { ...metadata, scope, sections: { logistics: logisticsFacts(report) } };
    case 'summary':
      return {
        ...metadata,
        scope,
        sections: {
          sales: salesFacts(report, productRef),
          finance: financeFacts(report, productRef),
          inventory: inventoryFacts(report, productRef),
          logistics: logisticsFacts(report),
        },
      };
  }
}

/** Product names are resolved locally after the provider responds. */
export function prepareAdvisorRequest(
  report: BusinessIntelligenceReport,
  locale: AdviceLocale,
  scope: AdviceScope,
): { digest: BusinessAdvisorDigest; productNames: ReadonlyMap<number, string> } {
  const references = new Map<string, number>();
  const productNames = new Map<number, string>();
  const productRef: ProductRef = (item): number => {
    const existing = references.get(item.id);
    if (existing !== undefined) return existing;
    const ref = references.size + 1;
    references.set(item.id, ref);
    productNames.set(ref, item.name);
    return ref;
  };
  return { digest: buildAdvisorDigest(report, locale, scope, productRef), productNames };
}
