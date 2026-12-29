import { Suspense } from 'react';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { Plus } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { requireDashboardPermission } from '@/features/dashboard/queries/dashboard-context.query';
import { UserPermission, type AdminCatalogCategoryOption } from '@canaldigital/packages/core';
import { getAdminCatalogReadRepository } from '@/features/dashboard/di/dashboard.di';
import {
  parseCatalogQuery,
  type CatalogKind,
  type CatalogSearchParams,
} from '@/features/dashboard/queries/catalog-query';
import { TenantScope } from '@/features/dashboard/components/tenant-scope';
import { tenantParam } from '@/features/dashboard/utils/tenant-scope';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CatalogToolbar } from '@/features/dashboard/components/catalog-toolbar';
import {
  CatalogResults,
  CatalogResultsSkeleton,
} from '@/features/dashboard/components/catalog-results';

export async function AdminCatalogScreen({
  kind,
  searchParams,
}: {
  kind: CatalogKind;
  searchParams: Promise<CatalogSearchParams>;
}): Promise<React.JSX.Element> {
  const [t, params] = await Promise.all([getTranslations('AdminCatalog'), searchParams]);
  const { userId, tenantId } = await requireDashboardPermission(
    [UserPermission.VIEW_CATALOG, UserPermission.MANAGE_CATALOG],
    tenantParam(params.tenant),
  );
  const query = parseCatalogQuery(params, kind);
  const title = t(kind === 'products' ? 'productsTitle' : 'categoriesTitle');
  let categoryOptions: AdminCatalogCategoryOption[] | null = [];
  if (kind === 'products') {
    try {
      categoryOptions = await getAdminCatalogReadRepository().listProductCategoriesForManager(
        userId,
        tenantId,
      );
    } catch (error: unknown) {
      console.error('[AdminCatalog] Could not load category options', error);
      categoryOptions = null;
    }
  }
  return (
    <TenantScope tenantId={tenantId}>
      <div className="flex min-w-0 flex-1 flex-col">
        <PageHeader breadcrumbs={[{ label: title, href: null }]} />
        <div
          className={cn(
            'mx-auto w-full min-w-0 px-4 lg:px-8',
            kind === 'products'
              ? 'max-w-[96rem] space-y-4 py-5 sm:space-y-5 lg:py-7'
              : 'max-w-7xl space-y-6 py-6 lg:py-8',
          )}
        >
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h1
                className={cn(
                  'text-2xl font-semibold tracking-[-0.025em] text-balance',
                  kind === 'products' ? 'sm:text-4xl' : 'sm:text-3xl',
                )}
              >
                {title}
              </h1>
              {kind === 'categories' && (
                <p className="max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">
                  {t('categoriesDescription')}
                </p>
              )}
            </div>
            <Button
              nativeButton={false}
              role="link"
              render={<Link href={'/dashboard/catalog/' + kind + '/new'} />}
              className="min-h-11"
            >
              <Plus aria-hidden="true" className="size-4" />
              {t(kind === 'products' ? 'newProduct' : 'newCategory')}
            </Button>
          </header>
          <CatalogToolbar kind={kind} query={query} categoryOptions={categoryOptions} />
          <Suspense
            key={JSON.stringify(query)}
            fallback={<CatalogResultsSkeleton label={t('loading')} kind={kind} />}
          >
            <CatalogResults kind={kind} query={query} userId={userId} tenantId={tenantId} />
          </Suspense>
        </div>
      </div>
    </TenantScope>
  );
}
