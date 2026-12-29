import type {
  BusinessIntelligenceReport,
  IntelligenceProductResult,
  IntelligenceSignal,
  OrderFlowReport,
} from '@/dashboard/domain/business-intelligence';

export type AdviceLocale = 'es' | 'en';

export const ADVICE_SCOPES = ['summary', 'sales', 'finance', 'inventory', 'logistics'] as const;
export type AdviceScope = (typeof ADVICE_SCOPES)[number];

export const ADVICE_CATEGORIES = [
  'promotions',
  'bestSellers',
  'restock',
  'pricing',
  'operations',
  'growth',
] as const;
export type AdviceCategory = (typeof ADVICE_CATEGORIES)[number];

export interface BusinessAdviceTip {
  readonly category: AdviceCategory;
  readonly title: string;
  readonly detail: string;
}

export interface BusinessAdvice {
  readonly summary: string;
  readonly tips: readonly BusinessAdviceTip[];
}

type ProductReference = { readonly productRef: number };
type SalesProduct = ProductReference &
  Pick<IntelligenceProductResult, 'unitsSold' | 'revenueCents'>;
type FinanceProduct = SalesProduct &
  Pick<IntelligenceProductResult, 'estimatedProfitCents' | 'marginBps'>;
type InventoryProduct = ProductReference &
  Pick<
    IntelligenceProductResult,
    'signal' | 'unitsSold' | 'stock' | 'coverageDays' | 'restockUnits'
  >;

/**
 * Aggregates without identities. Product references are numbered within a single request.
 */
interface DigestMetadata {
  readonly locale: AdviceLocale;
  readonly currency: string;
  /** Decimal places of the currency's minor unit (0 for CLP, 2 for USD): divide money by 10^exponent. */
  readonly currencyExponent: number;
  readonly period: { readonly start: string; readonly end: string; readonly days: number };
}

export interface AdvisorSections {
  readonly sales: Pick<
    BusinessIntelligenceReport,
    | 'revenueCents'
    | 'previousRevenueCents'
    | 'revenueChangeBps'
    | 'excludedCurrencyOrders'
    | 'orderCount'
    | 'unitsSold'
    | 'averageOrderCents'
    | 'returningBuyerRateBps'
  > & {
    /** Revenue grouped by weekday, 0 = Sunday .. 6 = Saturday, across the whole period. */
    readonly revenueByWeekday: readonly {
      weekday: number;
      revenueCents: number;
      unitsSold: number;
    }[];
    readonly topByRevenue: readonly SalesProduct[];
    readonly topByUnits: readonly SalesProduct[];
    readonly buyerActivity: {
      readonly buyersInPeriod: number;
      readonly buyersToFollowUp: number;
      readonly lapsedBuyers: number;
      readonly followUpDays: number;
      readonly lapsedDays: number;
      readonly asOf: string;
    } | null;
  };
  readonly finance: Pick<
    BusinessIntelligenceReport,
    'estimatedProfitCents' | 'marginBps' | 'refundedCents' | 'excludedCurrencyOrders'
  > & {
    readonly profitByDay: readonly {
      date: string;
      previousDate: string;
      estimatedProfitCents: number;
      previousEstimatedProfitCents: number;
    }[];
    readonly mostProfitableProducts: readonly FinanceProduct[];
    readonly leastProfitableProducts: readonly FinanceProduct[];
  };
  readonly inventory: Pick<
    BusinessIntelligenceReport,
    'inventoryCostCents' | 'unsoldProductCount' | 'unsoldInventoryCents' | 'restockCount'
  > & {
    readonly leadTimeDays: number;
    readonly targetCoverageDays: number;
    readonly signalCounts: Partial<Record<IntelligenceSignal, number>>;
    readonly restockPriorities: readonly InventoryProduct[];
    readonly slowMovers: readonly InventoryProduct[];
  };
  readonly logistics: Pick<BusinessIntelligenceReport, 'cancellationRateBps'> &
    Pick<
      OrderFlowReport,
      | 'totalOrders'
      | 'statusCounts'
      | 'stages'
      | 'stuckCount'
      | 'stuckThresholdHours'
      | 'unknownSinceCount'
    >;
}

export type BusinessAdvisorDigest = DigestMetadata &
  (
    | { readonly scope: 'summary'; readonly sections: AdvisorSections }
    | {
        [Section in keyof AdvisorSections]: {
          readonly scope: Section;
          readonly sections: Pick<AdvisorSections, Section>;
        };
      }[keyof AdvisorSections]
  );

export interface BusinessAdvisorPort {
  advise(digest: BusinessAdvisorDigest): Promise<BusinessAdvice>;
}
