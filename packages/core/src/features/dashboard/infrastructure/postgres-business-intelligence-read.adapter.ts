import type postgres from 'postgres';
import type { BusinessIntelligenceReadPort } from '@/dashboard/application/ports/out/business-intelligence-read.port';
import { BusinessIntelligenceReadException } from '@/dashboard/application/exceptions/business-intelligence-read.exception';
import {
  analyzeBusinessIntelligence,
  type BusinessIntelligenceReport,
  type IntelligenceQuery,
  type IntelligenceSnapshot,
} from '@/dashboard/domain/business-intelligence';

interface SnapshotRow {
  observed_at: Date;
  currency: string;
  products: IntelligenceSnapshot['products'];
  orders: IntelligenceSnapshot['orders'];
  flow_orders: IntelligenceSnapshot['flowOrders'];
  commerce: NonNullable<IntelligenceSnapshot['commerce']>;
}

export class PostgresBusinessIntelligenceReadAdapter implements BusinessIntelligenceReadPort {
  constructor(private readonly sql: postgres.Sql<Record<string, unknown>>) {}

  async findForManager(
    userId: string,
    tenantId: string,
    query: IntelligenceQuery,
  ): Promise<BusinessIntelligenceReport | null> {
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
          ) AS commerce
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
            },
            query,
          )
        : null;
    } catch (error: unknown) {
      throw new BusinessIntelligenceReadException(error);
    }
  }
}
