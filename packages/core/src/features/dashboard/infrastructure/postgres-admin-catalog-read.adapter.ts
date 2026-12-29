import type postgres from 'postgres';
import type {
  AdminCatalogReadPort,
  AdminCatalogQuery,
  AdminCatalogPage,
  AdminCatalogCategoryOption,
  AdminProductCatalogItem,
  AdminProductCatalogPage,
  AdminCategoryCatalogItem,
  ProductFormContextReadModel,
} from '@/dashboard/application/ports/out/admin-catalog-read.port';
import { AdminCatalogReadException } from '@/dashboard/application/exceptions/admin-catalog-read.exception';

import {
  DEFAULT_INVENTORY_LEAD_TIME_DAYS,
  DEFAULT_INVENTORY_LOOKBACK_DAYS,
} from '@/dashboard/domain/inventory-defaults';

interface CatalogRow<T> {
  total: number;
  items: T[];
}

interface ProductCatalogRow extends CatalogRow<AdminProductCatalogItem> {
  inventoryCounts: AdminProductCatalogPage['inventory']['counts'];
  canViewDemand: boolean;
}

function pattern(q: string): string {
  return '%' + q.replace(/[\\%_]/g, '\\$&') + '%';
}

function toPage<T>(
  row: CatalogRow<T> | undefined,
  query: AdminCatalogQuery,
): AdminCatalogPage<T> | null {
  if (!row) return null;
  return {
    items: row.items,
    totalItems: row.total,
    totalPages: Math.max(1, Math.ceil(row.total / query.limit)),
    currentPage: query.page,
  };
}

export class PostgresAdminCatalogReadAdapter implements AdminCatalogReadPort {
  constructor(private readonly sql: postgres.Sql<Record<string, unknown>>) {}

  async listProductCategoriesForManager(
    userId: string,
    tenantId: string,
  ): Promise<AdminCatalogCategoryOption[]> {
    try {
      return await this.sql<AdminCatalogCategoryOption[]>`
        SELECT c.id, c.name
        FROM catalog.categories c
        JOIN core.tenant_memberships m ON m.tenant_id=c.tenant_id
        WHERE c.tenant_id=${tenantId}::uuid AND m.user_id=${userId}::uuid
          AND m.status='active'
          AND core.member_has_permission(m.user_id, m.tenant_id, ARRAY['VIEW_CATALOG','MANAGE_CATALOG']::text[])
        ORDER BY c.name, c.id`;
    } catch (error: unknown) {
      throw new AdminCatalogReadException(error);
    }
  }

  async findProductFormContextForManager(
    userId: string,
    tenantId: string,
    currentCategoryId?: string,
  ): Promise<ProductFormContextReadModel | null> {
    try {
      const rows = await this.sql<ProductFormContextReadModel[]>`
        SELECT t.base_currency AS currency,
          coalesce((SELECT jsonb_agg(c ORDER BY c.name,c.id) FROM (
            SELECT id,name,status FROM catalog.categories
            WHERE tenant_id=t.id AND (status='active' OR id=${currentCategoryId ?? null}::uuid)
          ) c),'[]'::jsonb) AS categories
        FROM core.tenants t JOIN core.tenant_memberships m ON m.tenant_id=t.id
        WHERE t.id=${tenantId}::uuid AND m.user_id=${userId}::uuid
          AND m.status='active' AND core.member_has_permission(m.user_id, m.tenant_id, ARRAY['MANAGE_CATALOG']::text[])`;
      return rows[0] ?? null;
    } catch (error: unknown) {
      throw new AdminCatalogReadException(error);
    }
  }

  async findProductsForManager(
    userId: string,
    tenantId: string,
    query: AdminCatalogQuery,
  ): Promise<AdminProductCatalogPage | null> {
    try {
      const categoryId = query.categoryId ?? null;
      const inventory = query.inventory ?? null;
      const days = DEFAULT_INVENTORY_LOOKBACK_DAYS;
      const leadTimeDays = DEFAULT_INVENTORY_LEAD_TIME_DAYS;
      const rows = await this.sql<ProductCatalogRow[]>`
        WITH authorized AS (
          SELECT t.id,t.base_currency,
            core.member_has_permission(m.user_id,m.tenant_id,ARRAY['VIEW_REPORTS']::text[]) AS can_view_demand
          FROM core.tenants t JOIN core.tenant_memberships m ON m.tenant_id=t.id
          WHERE t.id=${tenantId}::uuid AND m.user_id=${userId}::uuid
            AND m.status='active' AND core.member_has_permission(m.user_id, m.tenant_id, ARRAY['VIEW_CATALOG','MANAGE_CATALOG']::text[])
        ), demand AS (
          SELECT i.product_id,sum(i.quantity)::bigint AS units_sold
          FROM authorized a JOIN sales.orders o ON o.tenant_id=a.id AND a.can_view_demand
          JOIN sales.order_items i ON i.order_id=o.id
          CROSS JOIN LATERAL (
            SELECT date_trunc('day',current_timestamp AT TIME ZONE 'UTC') AS ends
          ) b
          WHERE o.status IN ('paid','processing','shipped','delivered')
            AND o.created_at>=((b.ends-${days}::int*interval '1 day') AT TIME ZONE 'UTC')
            AND o.created_at<(b.ends AT TIME ZONE 'UTC')
          GROUP BY i.product_id
        ), scoped AS (
          SELECT p.id,p.name,p.sku,c.id AS category_id,c.name AS "categoryName",p.price_cents AS "priceCents",
            t.base_currency AS currency,p.stock,p.status,p.image_url AS "imageUrl",p.created_at,p.has_variants AS "hasVariants",
            t.can_view_demand,d.units_sold,
            CASE WHEN t.can_view_demand AND p.status IN ('active','out_of_stock') AND NOT p.has_variants
              THEN (p.stock::bigint*${days}::int)/nullif(d.units_sold,0)
            END AS "coverageDays"
          FROM catalog.products p JOIN authorized t ON t.id=p.tenant_id
          JOIN catalog.categories c ON c.id=p.category_id AND c.tenant_id=p.tenant_id
          LEFT JOIN demand d ON d.product_id=p.id
        ), classified AS (
          -- Same signal precedence and integer coverage as the inventory report.
          SELECT s.*,CASE
            WHEN s.status NOT IN ('active','out_of_stock') THEN NULL
            WHEN s."hasVariants" THEN 'variants'
            WHEN s.stock=0 THEN 'outOfStock'
            WHEN s."coverageDays"<=${leadTimeDays}::int THEN 'restock'
            WHEN s.can_view_demand AND coalesce(s.units_sold,0)=0 THEN 'noSales'
          END AS "inventorySignal" FROM scoped s
        ), filtered AS (
          SELECT c.*,CASE c."inventorySignal" WHEN 'outOfStock' THEN 0 WHEN 'restock' THEN 1
            WHEN 'noSales' THEN 2 ELSE 3 END AS priority
          FROM classified c
          WHERE (${query.status}='all' OR c.status=${query.status})
            AND (${query.q}='' OR c.name ILIKE ${pattern(query.q)} OR c.sku ILIKE ${pattern(query.q)})
            AND (${categoryId}::uuid IS NULL OR c.category_id=${categoryId}::uuid)
            AND (${inventory}::text IS NULL OR c."inventorySignal"=${inventory}::text)
        )
        SELECT (SELECT count(*)::int FROM filtered) AS total,a.can_view_demand AS "canViewDemand",
          (SELECT jsonb_build_object(
            'outOfStock',count(*) FILTER (WHERE "inventorySignal"='outOfStock'),
            'restock',count(*) FILTER (WHERE "inventorySignal"='restock'),
            'noSales',count(*) FILTER (WHERE "inventorySignal"='noSales')
          ) FROM classified) AS "inventoryCounts",
          coalesce((SELECT jsonb_agg(to_jsonb(r)-'priority'-'created_at' ORDER BY r.priority,r.created_at DESC,r.id DESC) FROM (
            SELECT id,name,sku,"categoryName","priceCents",currency,stock,status,"imageUrl","hasVariants",
              "inventorySignal","coverageDays",priority,created_at
            FROM filtered ORDER BY priority,created_at DESC,id DESC
            LIMIT ${query.limit} OFFSET ${(query.page - 1) * query.limit}
          ) r),'[]'::jsonb) AS items
        FROM authorized a`;
      const row = rows[0];
      const page = toPage(row, query);
      return row && page
        ? {
            ...page,
            inventory: {
              counts: row.inventoryCounts,
              canViewDemand: row.canViewDemand,
              days,
              leadTimeDays,
            },
          }
        : null;
    } catch (error: unknown) {
      throw new AdminCatalogReadException(error);
    }
  }

  async findCategoriesForManager(
    userId: string,
    tenantId: string,
    query: AdminCatalogQuery,
  ): Promise<AdminCatalogPage<AdminCategoryCatalogItem> | null> {
    try {
      const rows = await this.sql<CatalogRow<AdminCategoryCatalogItem>[]>`
        WITH authorized AS (
          SELECT t.id FROM core.tenants t JOIN core.tenant_memberships m ON m.tenant_id=t.id
          WHERE t.id=${tenantId}::uuid AND m.user_id=${userId}::uuid
            AND m.status='active' AND core.member_has_permission(m.user_id, m.tenant_id, ARRAY['VIEW_CATALOG','MANAGE_CATALOG']::text[])
        ), filtered AS (
          SELECT c.id,c.name,c.description,c.status,c.created_at,c.tenant_id
          FROM catalog.categories c JOIN authorized t ON t.id=c.tenant_id
          WHERE (${query.status}='all' OR c.status=${query.status})
            AND (${query.q}='' OR c.name ILIKE ${pattern(query.q)})
        )
        SELECT (SELECT count(*)::int FROM filtered) AS total,
          coalesce((SELECT jsonb_agg(r ORDER BY r.created_at DESC,r.id DESC) FROM (
            SELECT c.id,c.name,c.description,c.status,c.created_at,
              (SELECT count(*)::int FROM catalog.products p WHERE p.tenant_id=c.tenant_id AND p.category_id=c.id) AS "productCount"
            FROM filtered c ORDER BY c.created_at DESC,c.id DESC
            LIMIT ${query.limit} OFFSET ${(query.page - 1) * query.limit}
          ) r),'[]'::jsonb) AS items
        FROM authorized`;
      return toPage(rows[0], query);
    } catch (error: unknown) {
      throw new AdminCatalogReadException(error);
    }
  }
}
