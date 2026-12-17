import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  getStoreProductReadRepository,
  getStorePurchaseInfoReadRepository,
} from '@/features/store/di/store.di';
import { getLocale, getTranslations } from 'next-intl/server';
import { Badge } from '@/components/ui/badge';
import { formatMoney } from '@/lib/money';
import { StoreProductStockBadge } from '@/features/store/components/store-product-stock-badge';
import { ProductImageCarousel } from '@/features/store/components/product-image-carousel';
import { getStoreViewerQuery } from '@/features/store/queries/store-viewer.query';
import { AddToCartButton } from '@/features/cart/components/add-to-cart-button';
import { cn } from '@/lib/utils';

export default async function ProductDetailPage(props: {
  params: Promise<{ tenantSlug: string; productId: string }>;
}): Promise<React.JSX.Element> {
  const params = await props.params;
  const { tenantSlug, productId } = params;

  const t = await getTranslations('Storefront');
  const locale = await getLocale();
  const numberFormat = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const repo = await getStoreProductReadRepository();

  const [viewer, product, purchaseInfo] = await Promise.all([
    getStoreViewerQuery(),
    repo.findDetail({ tenantSlug, productId }),
    getStorePurchaseInfoReadRepository()
      .findActive({ tenantSlug, productId })
      .catch((error: unknown): null => {
        console.error('[StorefrontProduct] purchase info unavailable', error);
        return null;
      }),
  ]);

  if (!product) {
    notFound();
  }

  const galleryImages =
    purchaseInfo && purchaseInfo.galleryUrls.length > 0
      ? purchaseInfo.galleryUrls
      : product.imageUrl
        ? [product.imageUrl]
        : [];
  const maxQuantity = purchaseInfo?.availableQuantity ?? 0;
  const isOutOfStock = !product.inStock || product.stockAvailability === 'OUT_OF_STOCK';
  const hasWholesale =
    product.wholesalePriceCents !== null && product.wholesaleMinQuantity !== null;
  const description = product.description?.trim() ?? '';

  return (
    <div className="flex min-h-screen flex-col">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <Link
          href={`/store/${tenantSlug}`}
          className="mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>{t('backToProducts')}</span>
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:sticky lg:top-6 lg:col-span-6 lg:self-start">
            <ProductImageCarousel images={galleryImages} alt={product.name} />
          </div>

          <div className="flex min-w-0 flex-col space-y-6 lg:col-span-6">
            <header className="space-y-2">
              {product.sku && (
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground tabular-nums">
                  {t('sku')}: {product.sku}
                </p>
              )}
              <h1 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.025em] text-foreground [overflow-wrap:anywhere] sm:text-3xl lg:text-4xl">
                {product.name}
              </h1>
            </header>

            <section
              aria-label={t('availability')}
              className="space-y-5 border-t border-border/80 pt-5"
            >
              <div className="space-y-2.5">
                <p
                  className={cn(
                    'text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl',
                    isOutOfStock ? 'text-muted-foreground' : 'text-foreground',
                  )}
                >
                  {formatMoney(product.priceCents, product.currency, locale)}
                </p>
                {hasWholesale && !isOutOfStock && (
                  <div className="flex flex-wrap items-center gap-2 text-sm tabular-nums">
                    <Badge variant="secondary">{t('wholesaleBadge')}</Badge>
                    <span className="font-medium text-foreground">
                      {formatMoney(product.wholesalePriceCents!, product.currency, locale)}
                    </span>
                    <span className="text-muted-foreground">
                      ({t('wholesaleMin')}: {numberFormat.format(product.wholesaleMinQuantity!)})
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4 text-sm">
                <span className="text-muted-foreground">{t('availability')}</span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {isOutOfStock && viewer.isAuthenticated && purchaseInfo ? (
                    <span className="font-medium text-destructive tabular-nums">
                      {t('purchase.limited', { count: maxQuantity })}
                    </span>
                  ) : (
                    <>
                      <StoreProductStockBadge availability={product.stockAvailability} />
                      {!isOutOfStock && viewer.isAuthenticated && purchaseInfo && (
                        <span className="font-medium text-foreground tabular-nums">
                          {t('purchase.limited', { count: maxQuantity })}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <AddToCartButton
                  key={product.id}
                  productId={product.id}
                  name={product.name}
                  retailPriceCents={product.priceCents}
                  currency={product.currency}
                  wholesalePriceCents={product.wholesalePriceCents}
                  wholesaleMinQuantity={product.wholesaleMinQuantity}
                  imageUrl={product.imageUrl ?? undefined}
                  inStock={product.inStock}
                  maxQuantity={maxQuantity}
                  showExactStock={viewer.isAuthenticated}
                  hasVariants={product.hasVariants}
                  tenantSlug={tenantSlug}
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t('purchase.stockConfirmation')}
                </p>
              </div>
            </section>

            {description && (
              <section
                aria-labelledby="product-about-heading"
                className="space-y-2.5 border-t border-border/80 pt-5"
              >
                <h2
                  id="product-about-heading"
                  className="text-base font-semibold tracking-tight text-foreground"
                >
                  {t('aboutThisProduct')}
                </h2>
                <p className="max-w-prose whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                  {description}
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
