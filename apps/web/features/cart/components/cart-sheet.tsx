'use client';

import {
  quoteCartLine,
  quoteCartSubtotal,
  isCartQuoteWithinLimit,
} from '@canaldigital/packages/core/cart-pricing';

import * as React from 'react';
import { useCartStore } from '@/features/cart/store/cart.store';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Plus, Minus, Trash2, Loader2, ImageOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { formatMoney } from '@/lib/money';
import { useLocale, useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

interface CartSheetProps {
  labels: {
    title: string;
    empty: string;
    checkout: string;
    subtotal: string;
    taxesNote: string;
  };
}

export function CartSheet({ labels }: CartSheetProps): React.JSX.Element | null {
  const cartStore = useCartStore();
  const t = useTranslations('Storefront.cartControls');
  const locale = useLocale();
  const router = useRouter();
  const [isOpen, setIsOpen] = React.useState(false);
  const [navigating, startTransition] = React.useTransition();

  // Hydration safety for Zustand
  const [isMounted, setIsMounted] = React.useState(false);
  React.useEffect((): void => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
  }, []);

  if (!isMounted) return <span aria-hidden="true" className="block size-11 shrink-0" />;

  const numberFormat = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const quoteSupported = isCartQuoteWithinLimit(cartStore.items);
  const totalItems = cartStore.items.reduce((sum, item): number => sum + item.quantity, 0);
  const cartCurrency = cartStore.items[0]?.currency;
  const informationalSubtotal = quoteSupported ? quoteCartSubtotal(cartStore.items) : null;
  const hasOutOfStockItem = cartStore.items.some(
    (item): boolean => item.maxQuantity !== undefined && item.maxQuantity <= 0,
  );
  const checkoutDisabled = !quoteSupported || hasOutOfStockItem || navigating;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        aria-label={totalItems > 0 ? `${t('open')} (${totalItems})` : t('open')}
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative size-11 focus-visible:ring-2 focus-visible:ring-ring"
          />
        }
      >
        <ShoppingCart aria-hidden="true" className="size-5" />
        {totalItems > 0 && (
          <Badge
            variant="destructive"
            aria-hidden="true"
            className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center px-1 text-xs tabular-nums"
          >
            {totalItems}
          </Badge>
        )}
      </SheetTrigger>
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {t('count', { count: totalItems })}
      </span>
      <SheetContent
        side="right"
        closeLabel={t('close')}
        className="flex min-h-0 flex-col gap-0 p-0 data-[side=right]:h-dvh data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="shrink-0 border-b px-6 py-5 pr-16">
          <SheetTitle className="flex items-center gap-2 text-base font-semibold">
            <ShoppingCart aria-hidden="true" className="size-5 shrink-0" />
            <span>{labels.title}</span>
            <Badge
              variant="secondary"
              className="ml-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums"
            >
              {numberFormat.format(totalItems)}
            </Badge>
          </SheetTitle>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {cartStore.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center text-muted-foreground">
              <div className="flex size-16 items-center justify-center rounded-full bg-muted/60">
                <ShoppingCart aria-hidden="true" className="size-8 opacity-40" />
              </div>
              <p className="text-sm">{labels.empty}</p>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={(): void => setIsOpen(false)}
              >
                {t('continueShopping')}
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {cartStore.items.map((item): React.JSX.Element => {
                const quote = quoteCartLine(item);
                const isItemOutOfStock = item.maxQuantity !== undefined && item.maxQuantity <= 0;
                const hasWholesale =
                  item.wholesalePriceCents !== null && item.wholesaleMinQuantity !== null;
                const wholesaleApplied =
                  hasWholesale &&
                  quote.unitPriceCents === item.wholesalePriceCents &&
                  item.wholesalePriceCents !== item.retailPriceCents;
                const wholesaleMissing =
                  hasWholesale && !wholesaleApplied
                    ? Math.max(0, item.wholesaleMinQuantity! - item.quantity)
                    : 0;

                return (
                  <li key={item.productId} className="group flex gap-3.5 py-4 first:pt-0 last:pb-0">
                    <div
                      className={cn(
                        'relative size-18 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted/40',
                        isItemOutOfStock && 'opacity-55',
                      )}
                    >
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="72px"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-muted-foreground/50">
                          <ImageOff aria-hidden="true" className="size-5" />
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <h4 className="line-clamp-2 text-sm font-medium leading-snug text-foreground [overflow-wrap:anywhere]">
                            {item.name}
                          </h4>
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {t('each', {
                              price: formatMoney(quote.unitPriceCents, item.currency, locale),
                            })}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="-mt-1 -mr-2 size-10 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={(): void => cartStore.removeItem(item.productId)}
                          aria-label={t('remove', { name: item.name })}
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </Button>
                      </div>

                      {isItemOutOfStock ? (
                        <p role="alert" className="text-xs font-medium text-destructive">
                          {t('itemOutOfStock')}
                        </p>
                      ) : wholesaleApplied ? (
                        <Badge
                          variant="secondary"
                          className="w-fit text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                        >
                          {t('wholesaleApplied')}
                        </Badge>
                      ) : wholesaleMissing > 0 ? (
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {t('wholesaleRemaining', {
                            count: numberFormat.format(wholesaleMissing),
                            price: formatMoney(item.wholesalePriceCents!, item.currency, locale),
                          })}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center rounded-lg border border-border bg-background">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-10 rounded-none rounded-l-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={t('decrease', { name: item.name })}
                            onClick={(): void =>
                              cartStore.updateQuantity(item.productId, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1 || isItemOutOfStock}
                          >
                            <Minus aria-hidden="true" className="size-3.5" />
                          </Button>
                          <span className="min-w-8 px-1 text-center text-xs font-semibold tabular-nums">
                            {numberFormat.format(item.quantity)}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-10 rounded-none rounded-r-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={t('increase', { name: item.name })}
                            onClick={(): void =>
                              cartStore.updateQuantity(item.productId, item.quantity + 1)
                            }
                            disabled={
                              isItemOutOfStock ||
                              !Number.isSafeInteger(item.quantity + 1) ||
                              (item.maxQuantity !== undefined && item.quantity >= item.maxQuantity)
                            }
                          >
                            <Plus aria-hidden="true" className="size-3.5" />
                          </Button>
                        </div>

                        <span className="text-sm font-semibold text-foreground tabular-nums">
                          {formatMoney(quote.totalCents, item.currency, locale)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cartStore.items.length > 0 && cartStore.tenantSlug && (
          <SheetFooter className="flex shrink-0 flex-col gap-3.5 border-t bg-muted/15 px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="w-full space-y-1">
              <div className="flex items-baseline justify-between gap-3 text-base font-semibold">
                <span>{labels.subtotal}</span>
                <span className="tabular-nums">
                  {quoteSupported && cartCurrency
                    ? formatMoney(informationalSubtotal, cartCurrency, locale)
                    : t('totalUnsupported')}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">{labels.taxesNote}</p>
            </div>
            {!quoteSupported && (
              <p role="alert" className="text-xs text-destructive">
                {t('totalUnsupported')}
              </p>
            )}
            {hasOutOfStockItem && (
              <p role="alert" className="text-xs text-destructive">
                {t('checkoutBlockedOutOfStock')}
              </p>
            )}
            <Button
              type="button"
              disabled={checkoutDisabled}
              aria-busy={navigating}
              className="h-11 w-full rounded-xl text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring"
              onClick={(): void => {
                startTransition((): void => {
                  setIsOpen(false);
                  router.push(`/store/${cartStore.tenantSlug}/checkout`);
                });
              }}
            >
              {navigating && (
                <Loader2
                  aria-hidden="true"
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
              )}
              <span>{labels.checkout}</span>
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
