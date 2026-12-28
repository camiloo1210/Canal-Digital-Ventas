import type postgres from 'postgres';
import type {
  DashboardOverviewPeriod,
  DashboardOverviewReadModel,
  DashboardOverviewReadPort,
  DashboardOverviewRevenueBucket,
} from '@/dashboard/application/ports/out/dashboard-overview-read.port';
import { DashboardOverviewReadException } from '@/dashboard/application/exceptions/dashboard-overview-read.exception';

const DAY_MS = 86_400_000;

interface OverviewRow {
  name: string;
  slug: string;
  currency: string;
  observed_at: Date;
  awaiting_preparation: number;
  processing: number;
  shipped: number;
  pending_payment: number;
  period_ends: Date;
  period_revenue: string;
  previous_revenue: string;
  period_orders: number;
  period_currency_orders: number;
  previous_orders: number;
  previous_currency_orders: number;
  previous_buying_customers: number;
  revenue_buckets: {
    bucket: number;
    current_cents: string;
    previous_cents: string;
  }[];
  lifetime_revenue: string;
  lifetime_orders: number;
  foreign_currency_orders: number;
  buying_customers: number;
  total_customers: number;
  active_products: number;
  active_categories: number;
  out_of_stock: number;
  low_stock?: number;
  without_image: number;
  recent_orders: {
    id: string;
    order_number: string;
    status: string;
    created_at: string;
    customer_name: string;
    total_amount_cents: number;
    currency: string;
  }[];
}

function safeInteger(value: string | bigint | number): number {
  const result = Number(value);
  if (!Number.isSafeInteger(result)) throw new Error('Overview value exceeds safe integer range');
  return result;
}

function averageOrderValue(revenue: bigint, count: number): number | null {
  if (count === 0) return null;
  const orders = BigInt(count);
  return safeInteger((revenue + orders / BigInt(2)) / orders);
}

function changeBps(
  current: bigint | number | null,
  previous: bigint | number | null,
): number | null {
  if (current === null || previous === null || BigInt(previous) === BigInt(0)) return null;
  const base = BigInt(previous);
  return safeInteger(((BigInt(current) - base) * BigInt(10_000)) / base);
}

function calendarDate(start: number, offset: number): string {
  return new Date(start + offset * DAY_MS).toISOString().slice(0, 10);
}

export class PostgresDashboardOverviewReadAdapter implements DashboardOverviewReadPort {
  constructor(private readonly sql: postgres.Sql<Record<string, unknown>>) {}

  async findForManager(
    userId: string,
    tenantId: string,
    period: DashboardOverviewPeriod,
  ): Promise<DashboardOverviewReadModel | null> {
    if (!Number.isInteger(period.days) || period.days < 1 || period.days > 366)
      throw new DashboardOverviewReadException(new Error('Invalid overview period'));
    try {
      const endDate = period.endDate ?? null;
      const bucketDays = Math.ceil(period.days / 12);
      // One statement gives counts and the recent list the same database snapshot.
      const rows = await this.sql<OverviewRow[]>`
        SELECT t.name,t.slug,t.base_currency AS currency,current_timestamp AS observed_at,
          b.ends AS period_ends,k.period_revenue,k.previous_revenue,k.period_orders,k.period_currency_orders,
          k.previous_orders,k.previous_currency_orders,k.previous_buying_customers,k.revenue_buckets,
          k.lifetime_revenue,k.lifetime_orders,k.buying_customers,k.foreign_currency_orders,
          (SELECT count(*)::int FROM sales.customers cu WHERE cu.tenant_id=t.id) AS total_customers,
          o.awaiting_preparation,o.processing,o.shipped,o.pending_payment,
          p.active_products,p.out_of_stock,p.low_stock,p.without_image,
          (SELECT count(*)::int FROM catalog.categories c WHERE c.tenant_id=t.id AND c.status='active') AS active_categories,
          coalesce((SELECT jsonb_agg(r ORDER BY r.created_at DESC,r.id DESC) FROM (
            SELECT ord.id,ord.order_number,ord.status,ord.created_at,ord.total_amount_cents,ord.currency,
              c.name AS customer_name
            FROM sales.orders ord JOIN sales.customers c ON c.id=ord.customer_id AND c.tenant_id=ord.tenant_id
            WHERE ord.tenant_id=t.id AND ord.status<>'draft'
            ORDER BY ord.created_at DESC,ord.id DESC LIMIT 5
          ) r),'[]'::jsonb) AS recent_orders
        FROM core.tenants t JOIN core.tenant_memberships m ON m.tenant_id=t.id
          AND m.user_id=${userId}::uuid AND m.status='active' AND core.member_has_permission(m.user_id, m.tenant_id, ARRAY['VIEW_OVERVIEW']::text[])
        CROSS JOIN LATERAL (
          SELECT CASE WHEN ${endDate}::date IS NULL
            THEN date_trunc('day',current_timestamp AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'
            ELSE ((${endDate}::date + 1)::timestamp AT TIME ZONE 'UTC') END AS ends
        ) b
        CROSS JOIN LATERAL (
          SELECT (b.ends AT TIME ZONE 'UTC')::date - ${period.days}::int AS current_start,
            (b.ends AT TIME ZONE 'UTC')::date - ${period.days}::int * 2 AS previous_start
        ) window_start
        CROSS JOIN LATERAL (
          -- Net merchandise per order: items minus discount capped at items (same policy as business intelligence).
          WITH net_orders AS MATERIALIZED (
            SELECT ord.customer_id,ord.currency,s.day,
              s.day>=window_start.current_start AND ord.created_at<b.ends AS in_current,
              s.day>=window_start.previous_start AND s.day<window_start.current_start AS in_previous,
              g.gross-least(ord.discount_amount_cents::bigint,g.gross) AS net
            FROM sales.orders ord
            CROSS JOIN LATERAL (SELECT (ord.created_at AT TIME ZONE 'UTC')::date AS day) s
            CROSS JOIN LATERAL (
              SELECT coalesce(sum(i.subtotal_cents),0)::bigint AS gross FROM sales.order_items i WHERE i.order_id=ord.id
            ) g
            WHERE ord.tenant_id=t.id AND ord.status IN ('paid','processing','shipped','delivered')
          )
          SELECT
            coalesce(sum(n.net) FILTER (WHERE n.currency=t.base_currency AND n.in_current),0)::text AS period_revenue,
            coalesce(sum(n.net) FILTER (WHERE n.currency=t.base_currency AND n.in_previous),0)::text AS previous_revenue,
            (count(*) FILTER (WHERE n.in_current))::int AS period_orders,
            (count(*) FILTER (WHERE n.currency=t.base_currency AND n.in_current))::int AS period_currency_orders,
            (count(*) FILTER (WHERE n.in_previous))::int AS previous_orders,
            (count(*) FILTER (WHERE n.currency=t.base_currency AND n.in_previous))::int AS previous_currency_orders,
            (count(DISTINCT n.customer_id) FILTER (WHERE n.in_previous))::int AS previous_buying_customers,
            coalesce(sum(n.net) FILTER (WHERE n.currency=t.base_currency),0)::text AS lifetime_revenue,
            (count(*) FILTER (WHERE n.currency<>t.base_currency))::int AS foreign_currency_orders,
            count(n.customer_id)::int AS lifetime_orders,
            (count(DISTINCT n.customer_id) FILTER (WHERE n.in_current))::int AS buying_customers,
            coalesce((SELECT jsonb_agg(series ORDER BY series.bucket) FROM (
              SELECT ((d.day - CASE WHEN d.in_current THEN window_start.current_start
                ELSE window_start.previous_start END) / ${bucketDays}::int) AS bucket,
                coalesce(sum(d.net) FILTER (WHERE d.in_current),0)::text AS current_cents,
                coalesce(sum(d.net) FILTER (WHERE d.in_previous),0)::text AS previous_cents
              FROM net_orders d
              WHERE d.currency=t.base_currency AND (d.in_current OR d.in_previous)
              GROUP BY 1
            ) series),'[]'::jsonb) AS revenue_buckets
          FROM net_orders n
        ) k
        CROSS JOIN LATERAL (
          SELECT count(*) FILTER (WHERE status='paid')::int AS awaiting_preparation,
            count(*) FILTER (WHERE status='processing')::int AS processing,
            count(*) FILTER (WHERE status='shipped')::int AS shipped,
            count(*) FILTER (WHERE status IN ('confirmed','pending_payment'))::int AS pending_payment
          FROM sales.orders WHERE tenant_id=t.id
        ) o
        CROSS JOIN LATERAL (
          SELECT count(*) FILTER (WHERE status='active')::int AS active_products,
            count(*) FILTER (WHERE status IN ('active','out_of_stock') AND stock=0)::int AS out_of_stock,
            count(*) FILTER (WHERE status='active' AND stock>0 AND stock<5)::int AS low_stock,
            count(*) FILTER (WHERE status='active' AND image_url IS NULL)::int AS without_image
          FROM catalog.products WHERE tenant_id=t.id
        ) p
        WHERE t.id=${tenantId}::uuid`;
      const row = rows[0];
      if (!row) return null;
      const currentStart = row.period_ends.getTime() - period.days * DAY_MS;
      const previousStart = currentStart - period.days * DAY_MS;
      const revenue = BigInt(row.period_revenue);
      const previous = BigInt(row.previous_revenue);
      const averageOrderValueCents = averageOrderValue(revenue, row.period_currency_orders);
      const previousAverageOrderValueCents = averageOrderValue(
        previous,
        row.previous_currency_orders,
      );
      const buckets = new Map(
        row.revenue_buckets.map((bucket): [number, OverviewRow['revenue_buckets'][number]] => [
          bucket.bucket,
          bucket,
        ]),
      );
      const revenueTrend = Array.from(
        { length: Math.ceil(period.days / bucketDays) },
        (_, index): DashboardOverviewRevenueBucket => {
          const from = index * bucketDays;
          const to = Math.min(from + bucketDays, period.days) - 1;
          const bucket = buckets.get(index);
          return {
            start: calendarDate(currentStart, from),
            end: calendarDate(currentStart, to),
            previousStart: calendarDate(previousStart, from),
            previousEnd: calendarDate(previousStart, to),
            revenueCents: safeInteger(bucket?.current_cents ?? 0),
            previousRevenueCents: safeInteger(bucket?.previous_cents ?? 0),
          };
        },
      );
      return {
        revenueTrend,
        kpis: {
          currency: row.currency,
          periodStart: calendarDate(currentStart, 0),
          periodEnd: calendarDate(currentStart, period.days - 1),
          previousPeriodStart: calendarDate(previousStart, 0),
          previousPeriodEnd: calendarDate(previousStart, period.days - 1),
          revenueCents: safeInteger(revenue),
          previousRevenueCents: safeInteger(previous),
          revenueChangeBps: changeBps(revenue, previous),
          excludedCurrencyOrders: row.foreign_currency_orders ?? 0,
          orderCount: row.period_orders,
          orderChangeBps: changeBps(row.period_orders, row.previous_orders),
          averageOrderValueCents,
          averageOrderChangeBps: changeBps(averageOrderValueCents, previousAverageOrderValueCents),
          lifetimeRevenueCents: safeInteger(row.lifetime_revenue),
          lifetimeOrderCount: row.lifetime_orders,
          totalCustomers: row.total_customers,
          buyingCustomers: row.buying_customers,
          buyingCustomersChangeBps: changeBps(row.buying_customers, row.previous_buying_customers),
        },
        tenantName: row.name,
        tenantSlug: row.slug,
        observedAt: row.observed_at.toISOString(),
        awaitingPreparation: row.awaiting_preparation,
        processing: row.processing,
        shipped: row.shipped,
        pendingPayment: row.pending_payment,
        activeProducts: row.active_products,
        activeCategories: row.active_categories,
        outOfStock: row.out_of_stock,
        lowStock: row.low_stock ?? 0,
        withoutImage: row.without_image,
        recentOrders: row.recent_orders.map(
          (order): DashboardOverviewReadModel['recentOrders'][number] => ({
            id: order.id,
            orderNumber: order.order_number,
            status: order.status,
            createdAt: new Date(order.created_at).toISOString(),
            customerName: order.customer_name,
            totalAmountCents: safeInteger(order.total_amount_cents),
            currency: order.currency,
          }),
        ),
      };
    } catch (error: unknown) {
      throw new DashboardOverviewReadException(error);
    }
  }
}
