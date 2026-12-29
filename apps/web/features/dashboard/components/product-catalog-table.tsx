import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import Image from 'next/image';
import { Box, ImageIcon, Layers, PackageMinus, PackagePlus } from 'lucide-react';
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

const signalStyles = {
  outOfStock: {
    icon: PackageMinus,
    tone: 'bg-destructive/10 text-destructive',
    border: 'border-l-destructive',
  },
  restock: { icon: PackagePlus, tone: 'bg-warning/15 text-foreground', border: 'border-l-warning' },
  noSales: { icon: Box, tone: 'bg-chart-5/15 text-foreground', border: 'border-l-chart-5' },
  variants: {
    icon: Layers,
    tone: 'bg-muted text-muted-foreground',
    border: 'border-l-transparent',
  },
} as const;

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
  const signalBadge = (product: AdminProductCatalogItem): React.JSX.Element | null => {
    if (!product.inventorySignal) return null;
    const { icon: Icon, tone } = signalStyles[product.inventorySignal];
    return (
      <span
        className={cn(
          'inline-flex max-w-full items-center gap-1 rounded-md px-1.5 py-0.5 text-xs leading-snug font-medium whitespace-normal tabular-nums',
          tone,
        )}
      >
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
        {product.inventorySignal === 'restock' && product.coverageDays !== null
          ? t('inventoryCoverage', { days: product.coverageDays })
          : t(`inventorySignal.${product.inventorySignal}`)}
      </span>
    );
  };

  return (
    <>
      <div className="hidden lg:block">
        <Table className="table-fixed">
          <caption className="sr-only">{t('productsTitle')}</caption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="w-[34%] pl-5">
                {t('product')}
              </TableHead>
              <TableHead scope="col" className="w-[16%]">
                {t('category')}
              </TableHead>
              <TableHead scope="col" className="w-[15%] text-right">
                {t('price')}
              </TableHead>
              <TableHead scope="col" className="w-[17%] text-right">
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
              const linkId = 'product-link-' + product.id;

              return (
                <CatalogClickableRow key={product.id} linkId={linkId}>
                  <TableCell
                    className={cn(
                      'border-l-2 py-3.5 pl-5 align-middle whitespace-normal',
                      product.inventorySignal
                        ? signalStyles[product.inventorySignal].border
                        : 'border-l-transparent',
                    )}
                  >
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
                  <TableCell className="py-3.5 text-right align-middle whitespace-normal font-semibold tabular-nums [overflow-wrap:anywhere]">
                    {formatMoney(product.priceCents, product.currency, locale)}
                  </TableCell>
                  <TableCell className="py-3.5 text-right align-middle tabular-nums">
                    <div className="flex flex-col items-end gap-1">
                      {product.hasVariants ? null : (
                        <span className="font-medium">{number.format(product.stock)}</span>
                      )}
                      {signalBadge(product) ??
                        (product.hasVariants ? t('inventoryVariants') : null)}
                    </div>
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
          const mobileLinkId = 'product-mobile-link-' + product.id;
          return (
            <CatalogClickableCard
              key={product.id}
              linkId={mobileLinkId}
              className={cn(
                'space-y-2 border-l-2 p-3.5 sm:p-5',
                product.inventorySignal
                  ? signalStyles[product.inventorySignal].border
                  : 'border-l-transparent',
              )}
            >
              <div className="flex items-start gap-3">
                <ProductThumbnail product={product} />
                <div className="min-w-0 flex-1">
                  <Link
                    id={mobileLinkId}
                    href={editHref(product.id)}
                    className="inline-flex min-h-11 items-center break-words text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [overflow-wrap:anywhere]"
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
              <p className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
                {product.categoryName}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold tabular-nums [overflow-wrap:anywhere]">
                  {formatMoney(product.priceCents, product.currency, locale)}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {product.hasVariants
                    ? t('inventoryVariants')
                    : t('units', { count: product.stock })}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <CatalogStatusBadge status={product.status} label={t(product.status)} />
                {signalBadge(product)}
              </div>
            </CatalogClickableCard>
          );
        })}
      </ul>
    </>
  );
}
