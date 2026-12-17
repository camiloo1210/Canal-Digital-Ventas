import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { getLocale, getTranslations } from 'next-intl/server';
import type { AdminCategoryCatalogItem } from '@canaldigital/packages/core';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import { CatalogStatusBadge } from '@/features/dashboard/components/catalog-status-badge';
import {
  CatalogClickableCard,
  CatalogClickableRow,
} from '@/features/dashboard/components/catalog-clickable-row';
import { CategoryCardActions } from '@/features/categories/components/category-card-actions';

export async function CategoryCatalogTable({
  items,
}: {
  items: AdminCategoryCatalogItem[];
}): Promise<React.JSX.Element> {
  const [t, locale] = await Promise.all([getTranslations('AdminCatalog'), getLocale()]);
  const number = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const editHref = (id: string): string => '/dashboard/catalog/categories/' + id + '/edit';
  const productsHref = (id: string): string =>
    '/dashboard/catalog/products?category=' + encodeURIComponent(id);

  return (
    <>
      <div className="hidden lg:block">
        <Table className="table-fixed">
          <caption className="sr-only">{t('categoriesTitle')}</caption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="w-[22%] pl-5 pr-4">
                {t('category')}
              </TableHead>
              <TableHead scope="col" className="w-[38%] pr-6">
                {t('description')}
              </TableHead>
              <TableHead scope="col" className="w-[12%] pr-10 text-right">
                {t('associatedProducts')}
              </TableHead>
              <TableHead scope="col" className="w-[20%] pl-4">
                {t('status')}
              </TableHead>
              <TableHead scope="col" className="w-[8%] pr-4 text-right">
                <span className="sr-only">{t('actions')}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((category): React.JSX.Element => {
              const linkId = 'category-link-' + category.id;
              const descriptionText = category.description || t('noDescription');
              const formattedCount = number.format(category.productCount);
              const viewProductsLabel = t('viewCategoryProducts', {
                count: category.productCount,
                name: category.name,
              });

              return (
                <CatalogClickableRow key={category.id} linkId={linkId}>
                  <TableCell className="py-2 pl-5 pr-4 align-middle whitespace-normal">
                    <Link
                      id={linkId}
                      href={editHref(category.id)}
                      className="inline-flex items-center break-words font-semibold text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [overflow-wrap:anywhere]"
                    >
                      {category.name}
                    </Link>
                  </TableCell>
                  <TableCell className="py-2 pr-6 align-middle">
                    <p
                      title={category.description ?? undefined}
                      className="truncate text-sm text-muted-foreground"
                    >
                      {descriptionText}
                    </p>
                  </TableCell>
                  <TableCell className="py-2 pr-10 text-right align-middle tabular-nums">
                    {category.productCount > 0 ? (
                      <Link
                        href={productsHref(category.id)}
                        aria-label={viewProductsLabel}
                        title={viewProductsLabel}
                        className="inline-flex min-h-8 items-center justify-end rounded px-1.5 font-medium text-foreground underline decoration-muted-foreground/40 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                      >
                        {formattedCount}
                      </Link>
                    ) : (
                      <span className="inline-flex min-h-8 items-center justify-end px-1.5 text-muted-foreground">
                        {formattedCount}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="py-2 pl-4 align-middle">
                    <CatalogStatusBadge status={category.status} label={t(category.status)} />
                  </TableCell>
                  <TableCell className="py-2 pr-4 text-right align-middle">
                    <CategoryCardActions category={category} />
                  </TableCell>
                </CatalogClickableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <ul className="divide-y divide-border lg:hidden">
        {items.map((category): React.JSX.Element => {
          const mobileLinkId = 'category-mobile-link-' + category.id;
          const viewProductsLabel = t('viewCategoryProducts', {
            count: category.productCount,
            name: category.name,
          });

          return (
            <CatalogClickableCard
              key={category.id}
              linkId={mobileLinkId}
              className="space-y-3 p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <Link
                  id={mobileLinkId}
                  href={editHref(category.id)}
                  className="inline-flex min-h-10 min-w-0 items-center break-words text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [overflow-wrap:anywhere]"
                >
                  {category.name}
                </Link>
                <CategoryCardActions category={category} />
              </div>
              <p className="truncate text-sm text-muted-foreground">
                {category.description || t('noDescription')}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                {category.productCount > 0 ? (
                  <Link
                    href={productsHref(category.id)}
                    aria-label={viewProductsLabel}
                    className="inline-flex min-h-9 items-center text-sm font-medium text-foreground tabular-nums underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t('productCount', { count: category.productCount })}
                  </Link>
                ) : (
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {t('productCount', { count: category.productCount })}
                  </p>
                )}
                <CatalogStatusBadge status={category.status} label={t(category.status)} />
              </div>
            </CatalogClickableCard>
          );
        })}
      </ul>
    </>
  );
}
