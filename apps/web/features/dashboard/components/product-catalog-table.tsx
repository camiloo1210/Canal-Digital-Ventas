import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import Image from 'next/image';
import { ImageIcon } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import type { AdminProductCatalogItem } from '@canaldigital/packages/core';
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
import { ProductCardActions } from '@/features/products/components/product-card-actions';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

const LOW_STOCK_THRESHOLD = 5;

function ProductThumbnail({ product }: { product: AdminProductCatalogItem }): React.JSX.Element {
  return (
    <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-muted/50">
      {product.imageUrl ? (
        <Image src={product.imageUrl} alt="" fill sizes="40px" className="object-cover" />
      ) : (
        <ImageIcon aria-hidden="true" className="size-4 text-muted-foreground/70" />
      )}
    </div>
  );
}

export async function ProductCatalogTable({
  items,
}: {
  items: AdminProductCatalogItem[];
}): Promise<React.JSX.Element> {
  const [t, locale] = await Promise.all([getTranslations('AdminCatalog'), getLocale()]);
  const number = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const editHref = (id: string): string => '/dashboard/catalog/products/' + id + '/edit';

  return (
    <>
      <div className="hidden lg:block">
        <Table className="table-fixed">
          <caption className="sr-only">{t('productsTitle')}</caption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="w-[36%] pl-5">
                {t('product')}
              </TableHead>
              <TableHead scope="col" className="w-[18%]">
                {t('category')}
              </TableHead>
              <TableHead scope="col" className="w-[15%] text-right">
                {t('price')}
              </TableHead>
              <TableHead scope="col" className="w-[13%] text-right">
                {t('stock')}
              </TableHead>
              <TableHead scope="col" className="w-[14%] pl-6">
                {t('status')}
              </TableHead>
              <TableHead scope="col" className="w-14 pr-4 text-right">
                <span className="sr-only">{t('actions')}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((product): React.JSX.Element => {
              const isOutOfStock = product.stock === 0;
              const isLowStock = product.stock > 0 && product.stock < LOW_STOCK_THRESHOLD;
              const linkId = 'product-link-' + product.id;

              return (
                <CatalogClickableRow key={product.id} linkId={linkId}>
                  <TableCell className="py-3.5 pl-5 align-middle whitespace-normal">
                    <div className="flex items-center gap-3">
                      <ProductThumbnail product={product} />
                      <div className="min-w-0">
                        <Link
                          id={linkId}
                          href={editHref(product.id)}
                          className="inline-flex items-center break-words font-medium text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [overflow-wrap:anywhere]"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 break-all font-mono text-xs text-muted-foreground tabular-nums">
                          {t('sku')}: {product.sku || t('notProvided')}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3.5 align-middle whitespace-normal break-words text-sm text-muted-foreground">
                    {product.categoryName}
                  </TableCell>
                  <TableCell className="py-3.5 text-right align-middle whitespace-normal font-semibold tabular-nums">
                    {formatMoney(product.priceCents, product.currency, locale)}
                  </TableCell>
                  <TableCell className="py-3.5 text-right align-middle tabular-nums">
                    <span
                      className={cn(
                        'block font-medium',
                        isOutOfStock
                          ? 'font-semibold text-destructive'
                          : isLowStock
                            ? 'font-semibold text-warning'
                            : 'text-foreground',
                      )}
                    >
                      {number.format(product.stock)}
                    </span>
                    {isOutOfStock && (
                      <span className="block text-[11px] font-medium text-destructive">
                        {t('noStock')}
                      </span>
                    )}
                    {isLowStock && (
                      <span className="block text-[11px] font-medium text-warning">
                        {t('lowStock')}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="py-3.5 pl-6 align-middle">
                    <CatalogStatusBadge status={product.status} label={t(product.status)} />
                  </TableCell>
                  <TableCell className="py-3.5 pr-4 text-right align-middle">
                    <ProductCardActions
                      productId={product.id}
                      status={product.status}
                      productName={product.name}
                    />
                  </TableCell>
                </CatalogClickableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <ul className="divide-y divide-border lg:hidden">
        {items.map((product): React.JSX.Element => {
          const isOutOfStock = product.stock === 0;
          const isLowStock = product.stock > 0 && product.stock < LOW_STOCK_THRESHOLD;
          const mobileLinkId = 'product-mobile-link-' + product.id;
          return (
            <CatalogClickableCard
              key={product.id}
              linkId={mobileLinkId}
              className="space-y-3 p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <ProductThumbnail product={product} />
                <div className="min-w-0 flex-1">
                  <Link
                    id={mobileLinkId}
                    href={editHref(product.id)}
                    className="inline-flex min-h-10 items-center break-words text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [overflow-wrap:anywhere]"
                  >
                    {product.name}
                  </Link>
                  <p className="break-all font-mono text-xs text-muted-foreground tabular-nums">
                    {t('sku')}: {product.sku || t('notProvided')}
                  </p>
                </div>
                <ProductCardActions
                  productId={product.id}
                  status={product.status}
                  productName={product.name}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="min-w-0 break-words text-sm text-muted-foreground">
                  {product.categoryName}
                </p>
                <CatalogStatusBadge status={product.status} label={t(product.status)} />
              </div>
              <dl className="flex flex-wrap justify-between gap-4 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">{t('price')}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">
                    {formatMoney(product.priceCents, product.currency, locale)}
                  </dd>
                </div>
                <div className="text-right">
                  <dt className="text-xs text-muted-foreground">{t('stock')}</dt>
                  <dd
                    className={cn(
                      'mt-0.5 font-medium tabular-nums',
                      isOutOfStock
                        ? 'font-semibold text-destructive'
                        : isLowStock
                          ? 'font-semibold text-warning'
                          : 'text-foreground',
                    )}
                  >
                    {t('units', { count: product.stock })}
                    {isOutOfStock && <span className="ml-1.5 text-xs">· {t('noStock')}</span>}
                  </dd>
                </div>
              </dl>
            </CatalogClickableCard>
          );
        })}
      </ul>
    </>
  );
}
