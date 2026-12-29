import { TenantLink as Link, TenantParamField } from '@/features/dashboard/components/tenant-scope';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { PackageSearch } from 'lucide-react';
import type {
  AdminCatalogPage,
  AdminCatalogQuery,
  AdminCategoryCatalogItem,
  AdminProductCatalogPage,
} from '@canaldigital/packages/core';
import { getAdminCatalogReadRepository } from '@/features/dashboard/di/dashboard.di';
import { catalogHref, type CatalogKind } from '@/features/dashboard/queries/catalog-query';
import { ProductCatalogTable } from '@/features/dashboard/components/product-catalog-table';
import { ProductInventoryQueues } from '@/features/dashboard/components/product-inventory-queues';
import { CategoryCatalogTable } from '@/features/dashboard/components/category-catalog-table';
import { CatalogPagination } from '@/features/dashboard/components/catalog-pagination';
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from '@/components/ui/empty';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export async function CatalogResults({
  kind,
  query,
  userId,
  tenantId,
}: {
  kind: CatalogKind;
  query: AdminCatalogQuery;
  userId: string;
  tenantId: string;
}): Promise<React.JSX.Element> {
  const t = await getTranslations('AdminCatalog');
  let products: AdminProductCatalogPage | null = null;
  let categories: AdminCatalogPage<AdminCategoryCatalogItem> | null = null;
  let failed = false;
  try {
    const repository = getAdminCatalogReadRepository();
    if (kind === 'products')
      products = await repository.findProductsForManager(userId, tenantId, query);
    else categories = await repository.findCategoriesForManager(userId, tenantId, query);
  } catch (error: unknown) {
    console.error('[AdminCatalog]', error);
    failed = true;
  }
  const result = products ?? categories;
  if (!result)
    return (
      <Alert role="alert">
        <AlertTitle>{t(failed ? 'errorTitle' : 'accessTitle')}</AlertTitle>
        <AlertDescription>
          <p>{t(failed ? 'errorDescription' : 'accessDescription')}</p>
          {failed && (
            <form action={'/dashboard/catalog/' + kind} method="get">
              <input type="hidden" name="q" value={query.q} />
              <input type="hidden" name="status" value={query.status} />
              <input type="hidden" name="page" value={query.page} />
              {query.categoryId && <input type="hidden" name="category" value={query.categoryId} />}
              {query.inventory && <input type="hidden" name="inventory" value={query.inventory} />}
              <TenantParamField />
              <Button type="submit" variant="outline" className="mt-3 min-h-11">
                {t('retry')}
              </Button>
            </form>
          )}
        </AlertDescription>
      </Alert>
    );
  // Redirects must stay outside the query catch; Next.js uses a thrown redirect signal.
  if (query.page > result.totalPages)
    redirect(catalogHref(kind, query, result.totalPages, tenantId));
  const filtered = Boolean(
    query.q || query.status !== 'all' || query.categoryId || query.inventory,
  );
  const emptyQueue =
    query.inventory &&
    !query.q &&
    query.status === 'all' &&
    !query.categoryId &&
    (query.inventory === 'outOfStock' || products?.inventory.canViewDemand)
      ? query.inventory
      : null;
  return (
    <>
      {products && <ProductInventoryQueues inventory={products.inventory} query={query} />}
      <section
        aria-label={t(kind === 'products' ? 'productsTitle' : 'categoriesTitle')}
        className="overflow-x-clip rounded-xl border bg-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5">
          <p className="text-sm font-medium tabular-nums">
            {t('results', { count: result.totalItems })}
          </p>
          <p className="text-xs text-muted-foreground">{t(products ? 'inventorySort' : 'sort')}</p>
        </div>
        {result.items.length === 0 ? (
          <Empty className="min-h-72">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PackageSearch aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>
                {emptyQueue
                  ? t(`inventoryEmpty.${emptyQueue}`)
                  : t(
                      filtered
                        ? 'noResultsTitle'
                        : kind === 'products'
                          ? 'emptyProductsTitle'
                          : 'emptyCategoriesTitle',
                    )}
              </EmptyTitle>
              <EmptyDescription>
                {t(
                  emptyQueue
                    ? 'inventoryEmptyDescription'
                    : filtered
                      ? 'noResultsDescription'
                      : kind === 'products'
                        ? 'emptyProductsDescription'
                        : 'emptyCategoriesDescription',
                )}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                nativeButton={false}
                role="link"
                variant="outline"
                className="min-h-11"
                render={<Link href={'/dashboard/catalog/' + kind + (filtered ? '' : '/new')} />}
              >
                {t(filtered ? 'clear' : kind === 'products' ? 'newProduct' : 'newCategory')}
              </Button>
            </EmptyContent>
          </Empty>
        ) : products ? (
          <ProductCatalogTable items={products.items} />
        ) : categories ? (
          <CategoryCatalogTable items={categories.items} />
        ) : null}
        {(!products || result.totalPages > 1) && (
          <CatalogPagination
            kind={kind}
            query={query}
            totalItems={result.totalItems}
            totalPages={result.totalPages}
            tenantId={tenantId}
          />
        )}
      </section>
    </>
  );
}

export function CatalogResultsSkeleton({
  label,
  kind,
}: {
  label: string;
  kind?: CatalogKind;
}): React.JSX.Element {
  return (
    <div role="status" aria-label={label} aria-busy="true" className="space-y-4">
      {kind === 'products' && (
        <div aria-hidden="true" className="grid grid-cols-3 gap-2 sm:gap-4">
          <Skeleton className="h-28 rounded-xl motion-reduce:animate-none" />
          <Skeleton className="h-28 rounded-xl motion-reduce:animate-none" />
          <Skeleton className="h-28 rounded-xl motion-reduce:animate-none" />
        </div>
      )}
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <Skeleton aria-hidden="true" className="h-4 w-28 motion-reduce:animate-none" />
          <Skeleton aria-hidden="true" className="h-3.5 w-32 motion-reduce:animate-none" />
        </div>
        <div aria-hidden="true" className="divide-y divide-border px-5">
          {[0, 1, 2, 3, 4, 5].map((row): React.JSX.Element => (
            <div key={row} className="flex items-center justify-between gap-4 py-3.5">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Skeleton className="size-10 rounded-lg motion-reduce:animate-none" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-40 max-w-full motion-reduce:animate-none" />
                  <Skeleton className="h-3 w-28 max-w-full motion-reduce:animate-none" />
                </div>
              </div>
              <Skeleton className="hidden h-4 w-24 sm:block motion-reduce:animate-none" />
              <Skeleton className="h-4 w-20 motion-reduce:animate-none" />
              <Skeleton className="h-6 w-20 rounded-full motion-reduce:animate-none" />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t px-5 py-4">
          <Skeleton aria-hidden="true" className="h-4 w-36 motion-reduce:animate-none" />
          <Skeleton aria-hidden="true" className="h-9 w-32 motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
