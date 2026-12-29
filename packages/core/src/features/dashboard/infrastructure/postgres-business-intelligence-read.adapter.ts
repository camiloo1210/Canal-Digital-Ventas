import type postgres from 'postgres';
import type { BusinessIntelligenceReadPort } from '@/dashboard/application/ports/out/business-intelligence-read.port';
import { BusinessIntelligenceReadException } from '@/dashboard/application/exceptions/business-intelligence-read.exception';
import {
  analyzeBusinessIntelligence,
  type BusinessIntelligenceReport,
  type IntelligenceQuery,
  type IntelligenceSnapshot,
} from '@/dashboard/domain/business-intelligence';
import {
  CUSTOMER_ACTIVITY_PAGE_SIZE,
  CUSTOMER_FOLLOW_UP_DAYS,
  CUSTOMER_LAPSED_DAYS,
  type CustomerActivity,
  type CustomerActivitySelection,
} from '@/dashboard/domain/customer-activity';

interface SnapshotRow {
  observed_at: Date;
  currency: string;
  products: IntelligenceSnapshot['products'];
  orders: IntelligenceSnapshot['orders'];
  flow_orders: IntelligenceSnapshot['flowOrders'];
  commerce: NonNullable<IntelligenceSnapshot['commerce']>;
  customer_activity: Pick<CustomerActivity, 'asOf' | 'groups'> | null;
}

export class PostgresBusinessIntelligenceReadAdapter implements BusinessIntelligenceReadPort {
  constructor(private readonly sql: postgres.Sql<Record<string, unknown>>) {}

  async findForManager(
    userId: string,
    tenantId: string,
    query: IntelligenceQuery,
    customers?: CustomerActivitySelection,
  ): Promise<BusinessIntelligenceReport | null> {
    const requestedPage = customers?.page ?? 1;
    try {
      // Authorization and every projection share one statement/snapshot. No report is cached across actors.
      const rows = await this.sql<SnapshotRow[]>`
        WITH authorized AS (
          SELECT t.id,t.base_currency FROM core.tenants t
          WHERE EXISTS (SELECT 1 FROM core.tenant_memberships m WHERE m.tenant_id=t.id
            AND m.user_id=${userId}::uuid AND m.status='active' AND core.member_has_permission(m.user_id, m.tenant_id, ARRAY['VIEW_REPORTS']::text[]))
          AND t.id=${tenantId}::uuid
        ), bounds AS (
          SELECT CASE WHEN ${query.endDate ?? null}::date IS NULL
              THEN date_trunc('day',current_timestamp AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'
              ELSE ((${query.endDate ?? null}::date + 1)::timestamp AT TIME ZONE 'UTC') END AS ends,
            ${query.days}::int AS days
        ), customer_scope AS (
          SELECT a.id,b.ends,b.days,(b.ends AT TIME ZONE 'UTC')::date - 1 AS as_of,
            ${CUSTOMER_ACTIVITY_PAGE_SIZE}::int AS page_size
          FROM authorized a CROSS JOIN bounds b
          WHERE ${customers !== undefined}::boolean
            AND core.member_has_permission(${userId}::uuid,a.id,ARRAY['VIEW_ORDERS','MANAGE_ORDERS']::text[])
        ), customer_purchases AS (
          SELECT o.customer_id,c.name,max(o.created_at) AS last_purchase,
            s.as_of - (max(o.created_at) AT TIME ZONE 'UTC')::date AS days_since_purchase,
            count(*) FILTER (WHERE o.created_at>=s.ends-s.days*interval '24 hours')::int AS period_orders
          FROM customer_scope s
          JOIN sales.orders o ON o.tenant_id=s.id
          JOIN sales.customers c ON c.id=o.customer_id AND c.tenant_id=o.tenant_id
          WHERE o.status IN ('paid','processing','shipped','delivered') AND o.created_at<s.ends
          GROUP BY o.customer_id,c.name,s.as_of
        ), customer_ranked AS (
          SELECT p.*,g.segment,row_number() OVER (PARTITION BY g.segment ORDER BY
            CASE WHEN g.segment='top' THEN p.period_orders END DESC,
            CASE WHEN g.segment='followUp' THEN -p.days_since_purchase ELSE p.days_since_purchase END,
            p.last_purchase DESC,p.customer_id) AS rank
          FROM customer_purchases p
          CROSS JOIN LATERAL (VALUES
            ('top',p.period_orders>0),
            ('followUp',p.days_since_purchase>=${CUSTOMER_FOLLOW_UP_DAYS} AND p.days_since_purchase<${CUSTOMER_LAPSED_DAYS}),
            ('lapsed',p.days_since_purchase>=${CUSTOMER_LAPSED_DAYS})
          ) g(segment,matches)
          WHERE g.matches
        ), customer_groups AS (
          SELECT r.segment,count(*)::int AS total,max(r.period_orders) AS max_orders,
            max(r.name) FILTER (WHERE r.rank=1) AS first_name,
            least(CASE WHEN r.segment=${customers?.group ?? null}::text THEN greatest(1,${requestedPage}::int) ELSE 1 END,
              (count(*)::int-1)/s.page_size+1) AS page
          FROM customer_ranked r CROSS JOIN customer_scope s
          GROUP BY r.segment,s.page_size
        )
        SELECT current_timestamp AS observed_at,a.base_currency AS currency,
          coalesce((SELECT jsonb_agg(jsonb_build_object(
            'id',p.id,'name',p.name,'sku',p.sku,'category',c.name,'stock',p.stock,
            'costCents',p.cost_cents,'priceCents',p.price_cents,'status',p.status,'hasVariants',p.has_variants
          ) ORDER BY p.name,p.id) FROM catalog.products p
            JOIN catalog.categories c ON c.id=p.category_id AND c.tenant_id=p.tenant_id
            WHERE p.tenant_id=a.id),'[]'::jsonb) AS products,
          coalesce((SELECT jsonb_agg(jsonb_build_object(
            'id',o.id,'createdAt',o.created_at,'currency',o.currency,'discountCents',o.discount_amount_cents,
            'items',(SELECT coalesce(jsonb_agg(jsonb_build_object(
              'productId',i.product_id,'quantity',i.quantity,'subtotalCents',i.subtotal_cents
            ) ORDER BY i.id),'[]'::jsonb) FROM sales.order_items i WHERE i.order_id=o.id)
          ) ORDER BY o.created_at,o.id) FROM sales.orders o CROSS JOIN bounds b
            WHERE o.tenant_id=a.id AND o.status IN ('paid','processing','shipped','delivered')
              AND o.created_at>=b.ends - (b.days * 2) * interval '1 day' AND o.created_at<b.ends
          ),'[]'::jsonb) AS orders,
          coalesce((SELECT jsonb_agg(jsonb_build_object(
            'id',fo.id,'orderNumber',fo.order_number,'status',fo.status,'createdAt',fo.created_at,
            'transitions',(SELECT coalesce(jsonb_agg(jsonb_build_object('status',h.to_status,'at',h.changed_at)
              ORDER BY h.changed_at,h.id),'[]'::jsonb) FROM sales.order_status_history h WHERE h.order_id=fo.id AND h.from_status IS NOT NULL)
          ) ORDER BY fo.created_at,fo.id) FROM sales.orders fo CROSS JOIN bounds fb
            WHERE fo.tenant_id=a.id AND (
              (fo.created_at>=fb.ends - fb.days * interval '1 day' AND fo.created_at<fb.ends)
              OR fo.status IN ('confirmed','pending_payment','paid','processing','shipped'))
          ),'[]'::jsonb) AS flow_orders
        , jsonb_build_object(
            'buyers', buyers.total,
            'returningBuyers', buyers.returning,
            'refundedCents', (
              SELECT coalesce(sum(p.refunded_amount_cents),0)::text
              FROM sales.payments p
              JOIN sales.orders o ON o.id=p.order_id AND o.tenant_id=p.tenant_id
              WHERE p.tenant_id=a.id AND p.currency=a.base_currency
                AND p.environment='production' AND p.refunded_amount_cents>0
                AND o.created_at>=b.ends-b.days*interval '1 day' AND o.created_at<b.ends
            )
          ) AS commerce,
          (SELECT jsonb_build_object('asOf',s.as_of,'groups',coalesce((
            SELECT jsonb_object_agg(g.segment,jsonb_build_object(
              'total',g.total,'page',g.page,'firstCustomerName',g.first_name,'maxOrders',g.max_orders,
              'rows',(
                SELECT jsonb_agg(jsonb_build_object(
                  'name',r.name,'lastPurchaseDate',(r.last_purchase AT TIME ZONE 'UTC')::date,
                  'daysSincePurchase',r.days_since_purchase,'periodOrders',r.period_orders,
                  'rank',r.rank,'lastOrderId',latest.id
                ) ORDER BY r.rank)
                FROM customer_ranked r
                CROSS JOIN LATERAL (
                  SELECT o.id FROM sales.orders o WHERE o.tenant_id=s.id AND o.customer_id=r.customer_id
                    AND o.created_at=r.last_purchase AND o.status IN ('paid','processing','shipped','delivered')
                  ORDER BY o.id DESC LIMIT 1
                ) latest
                WHERE r.segment=g.segment AND r.rank>(g.page-1)*s.page_size AND r.rank<=g.page*s.page_size
              )
            )) FROM customer_groups g
          ),'{}'::jsonb)) FROM customer_scope s) AS customer_activity
        FROM authorized a CROSS JOIN bounds b
        CROSS JOIN LATERAL (
          SELECT count(*)::int AS total,
            count(*) FILTER (WHERE EXISTS (
              SELECT 1 FROM sales.orders prior
              WHERE prior.tenant_id=a.id AND prior.customer_id=current_buyer.customer_id
                AND prior.status IN ('paid','processing','shipped','delivered')
                AND prior.created_at<b.ends-b.days*interval '1 day'
            ))::int AS returning
          FROM (
            SELECT DISTINCT o.customer_id FROM sales.orders o
            WHERE o.tenant_id=a.id AND o.status IN ('paid','processing','shipped','delivered')
              AND o.created_at>=b.ends-b.days*interval '1 day' AND o.created_at<b.ends
          ) current_buyer
        ) buyers`;
      const row = rows[0];
      return row
        ? analyzeBusinessIntelligence(
            {
              observedAt: row.observed_at.toISOString(),
              currency: row.currency,
              products: row.products,
              orders: row.orders,
              flowOrders: row.flow_orders,
              commerce: row.commerce,
              customerActivity: row.customer_activity
                ? {
                    ...row.customer_activity,
                    pageSize: CUSTOMER_ACTIVITY_PAGE_SIZE,
                    followUpDays: CUSTOMER_FOLLOW_UP_DAYS,
                    lapsedDays: CUSTOMER_LAPSED_DAYS,
                  }
                : undefined,
            },
            query,
          )
        : null;
    } catch (error: unknown) {
      throw new BusinessIntelligenceReadException(error);
    }
  }
}
