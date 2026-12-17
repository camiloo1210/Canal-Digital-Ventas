'use client';

import {
  quoteCartLine,
  quoteCartSubtotal,
  isCartQuoteWithinLimit,
} from '@canaldigital/packages/core/cart-pricing';

import * as React from 'react';
import { useActionState, useEffect, useRef, useState } from 'react';
import { submitCheckoutAction } from '@/features/checkout/actions/checkout.actions';
import {
  checkoutFields,
  type CheckoutActionState,
  type CheckoutFieldName,
} from '@/features/checkout/schemas/checkout.schema';
import { useCartStore } from '@/features/cart/store/cart.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel, FieldSet, FieldLegend } from '@/components/ui/field';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { formatMoney } from '@/lib/money';
import { CopyTrackingButton } from '@/features/orders/components/copy-tracking-button';
import { cn } from '@/lib/utils';

const initialState: CheckoutActionState = { success: false, errorCode: null };

interface InitialCustomer {
  readonly name: string;
  readonly email: string;
}

function CheckoutFields({
  state,
  initialCustomer,
}: {
  state: CheckoutActionState;
  initialCustomer?: InitialCustomer;
}): React.JSX.Element {
  const t = useTranslations('Storefront.checkout');
  const summaryRef = useRef<HTMLDivElement>(null);
  const [edited, setEdited] = useState<Set<CheckoutFieldName>>(new Set());

  useEffect((): void => {
    if (state.errorCode) summaryRef.current?.focus();
  }, [state.errorCode, state.submissionId]);

  const errors = checkoutFields.filter(
    (field): boolean => Boolean(state.fieldErrors?.[field.name]) && !edited.has(field.name),
  );

  const defaultFor = (name: CheckoutFieldName): string => {
    const submitted = state.values?.[name];
    if (submitted !== undefined) return submitted;
    if (name === 'customer.email') return initialCustomer?.email ?? '';
    if (name === 'customer.name') return initialCustomer?.name ?? '';
    return '';
  };

  const hintFor = (name: CheckoutFieldName): string | null => {
    if (name === 'customer.email') return t('billingInfoDesc');
    if (name === 'customer.phone') return t('fieldHints.phone');
    if (name === 'customer.documentId') return t('fieldHints.documentId');
    return null;
  };

  return (
    <>
      {state.errorCode && (
        <Alert
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          variant="destructive"
          aria-labelledby="checkout-error-title"
          className="scroll-mt-24 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <AlertTitle id="checkout-error-title">{t('errorTitle')}</AlertTitle>
          <AlertDescription>
            <p>{state.message || t('genericError')}</p>
            {errors.length > 0 && (
              <ul className="list-disc pl-5">
                {errors.map((field): React.JSX.Element => (
                  <li key={field.name}>
                    <a
                      className="underline"
                      href={`#checkout-${field.label}`}
                      onClick={(event: React.MouseEvent<HTMLAnchorElement>): void => {
                        event.preventDefault();
                        document.getElementById(`checkout-${field.label}`)?.focus();
                      }}
                    >
                      {t(`fields.${field.label}`)}: {state.fieldErrors?.[field.name]}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </AlertDescription>
        </Alert>
      )}

      {(['customer', 'shipping'] as const).map((section, sectionIndex): React.JSX.Element => (
        <FieldSet
          key={section}
          className={cn('space-y-4', sectionIndex > 0 && 'border-t border-border/80 pt-6')}
        >
          <FieldLegend className="text-base font-semibold tracking-tight">
            {t(section === 'customer' ? 'customerDetails' : 'shippingDetails')}
          </FieldLegend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {checkoutFields
              .filter((field): boolean => field.section === section)
              .map((field): React.JSX.Element => {
                const isOptional = field.name === 'shipping.reference';
                const error = !edited.has(field.name) ? state.fieldErrors?.[field.name] : undefined;
                const hint = hintFor(field.name);
                const hintId = hint ? `checkout-${field.label}-help` : undefined;
                const errorId = error ? `checkout-${field.label}-error` : undefined;
                const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

                return (
                  <Field
                    key={field.name}
                    data-invalid={Boolean(error)}
                    className={
                      field.name === 'shipping.street' || field.name === 'shipping.reference'
                        ? 'sm:col-span-2'
                        : undefined
                    }
                  >
                    <FieldLabel htmlFor={`checkout-${field.label}`}>
                      <span>{t(`fields.${field.label}`)}</span>
                      {!isOptional && (
                        <span aria-hidden="true" className="ml-0.5 text-destructive">
                          *
                        </span>
                      )}
                    </FieldLabel>
                    <Input
                      {...('input' in field ? field.input : {})}
                      id={`checkout-${field.label}`}
                      name={field.name}
                      type={field.type}
                      autoComplete={field.autoComplete}
                      required={!isOptional}
                      maxLength={
                        'input' in field
                          ? field.input.maxLength
                          : field.name === 'customer.email'
                            ? 254
                            : 500
                      }
                      defaultValue={defaultFor(field.name)}
                      aria-invalid={Boolean(error)}
                      aria-describedby={describedBy}
                      className="min-h-11 scroll-mt-24 focus-visible:ring-2 focus-visible:ring-ring"
                      onChange={(): void =>
                        setEdited((previous): Set<CheckoutFieldName> =>
                          new Set(previous).add(field.name),
                        )
                      }
                    />
                    {hint && (
                      <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
                        {hint}
                      </p>
                    )}
                    {error && (
                      <p id={errorId} role="alert" className="text-xs text-destructive">
                        {error}
                      </p>
                    )}
                  </Field>
                );
              })}
          </div>
        </FieldSet>
      ))}
    </>
  );
}

export function CheckoutForm({
  tenantSlug,
  initialCustomer,
}: {
  tenantSlug: string;
  initialCustomer?: InitialCustomer;
}): React.JSX.Element {
  const locale = useLocale();
  const t = useTranslations('Storefront.checkout');
  const cartStore = useCartStore();
  const clearCart = useCartStore((store): (() => void) => store.clearCart);
  const confirmationHeadingRef = useRef<HTMLHeadingElement>(null);
  const [state, formAction, isPending] = useActionState(
    submitCheckoutAction.bind(null, tenantSlug),
    initialState,
  );
  useEffect((): void => {
    if (state.success) {
      clearCart();
      confirmationHeadingRef.current?.focus();
    }
  }, [state.success, clearCart]);

  if (state.success) {
    const confirmedOrder = state.confirmedOrder;
    const receiptEmail = state.receiptEmail || initialCustomer?.email || null;
    const orderDetailHref = confirmedOrder ? `/purchases/${confirmedOrder.orderId}` : '/purchases';

    return (
      <section
        role="status"
        aria-live="polite"
        aria-labelledby="checkout-confirmed-title"
        className="mx-auto flex max-w-lg flex-col items-center space-y-6 border-t border-border/80 py-10 text-center sm:py-12"
      >
        <div className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 aria-hidden="true" className="size-8" />
        </div>

        <div className="space-y-2">
          <h2
            id="checkout-confirmed-title"
            ref={confirmationHeadingRef}
            tabIndex={-1}
            className="text-2xl font-semibold tracking-[-0.025em] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-3xl"
          >
            {t('successTitle')}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t('successMessage')}
          </p>
        </div>

        {(confirmedOrder || receiptEmail) && (
          <dl className="w-full divide-y divide-border/70 border-y border-border/80 text-left text-sm">
            {confirmedOrder && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <dt className="text-muted-foreground">{t('orderNumberLabel')}</dt>
                  <dd className="flex items-center gap-1.5">
                    <span className="font-mono font-semibold text-foreground tabular-nums">
                      {confirmedOrder.orderNumber}
                    </span>
                    <CopyTrackingButton
                      value={confirmedOrder.orderNumber}
                      copyLabel={t('copyOrderNumber')}
                      copiedLabel={t('copiedOrderNumber')}
                    />
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3 py-3">
                  <dt className="text-muted-foreground">{t('confirmedTotalLabel')}</dt>
                  <dd className="font-semibold text-foreground tabular-nums">
                    {formatMoney(confirmedOrder.totalAmountCents, confirmedOrder.currency, locale)}
                  </dd>
                </div>
              </>
            )}
            {receiptEmail && (
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <dt className="text-muted-foreground">{t('receiptEmailLabel')}</dt>
                <dd className="font-medium text-foreground [overflow-wrap:anywhere]">
                  {receiptEmail}
                </dd>
              </div>
            )}
          </dl>
        )}

        <div className="flex w-full flex-col gap-3 pt-2 sm:w-auto sm:flex-row sm:items-center sm:justify-center">
          <Button
            nativeButton={false}
            className="h-11 rounded-xl px-5 font-medium focus-visible:ring-2 focus-visible:ring-ring"
            render={<Link href={orderDetailHref} />}
          >
            {confirmedOrder ? t('viewOrderDetail') : t('viewMyPurchases')}
          </Button>
          <Button
            nativeButton={false}
            variant="outline"
            className="h-11 rounded-xl px-5 font-medium focus-visible:ring-2 focus-visible:ring-ring"
            render={<Link href={`/store/${tenantSlug}`} />}
          >
            {t('continueShopping')}
          </Button>
        </div>
      </section>
    );
  }

  const quoteSupported = isCartQuoteWithinLimit(cartStore.items);
  const totalItems = cartStore.items.reduce((sum, item): number => sum + item.quantity, 0);
  const cartCurrency = cartStore.items[0]?.currency;
  const subtotal = quoteSupported ? quoteCartSubtotal(cartStore.items) : null;
  const cartPayload = cartStore.items.map((item): { productId: string; quantity: number } => ({
    productId: item.productId,
    quantity: item.quantity,
  }));

  return (
    <form
      action={formAction}
      className="grid items-start gap-8 border-t border-border/80 pt-6 lg:grid-cols-12"
      aria-busy={isPending}
    >
      <input type="hidden" name="cartItems" value={JSON.stringify(cartPayload)} />

      <fieldset
        disabled={isPending}
        className="min-w-0 space-y-6 disabled:opacity-70 lg:col-span-7"
      >
        <CheckoutFields
          key={state.submissionId ?? 'initial'}
          state={state}
          initialCustomer={initialCustomer}
        />
      </fieldset>

      <aside
        aria-labelledby="checkout-summary-heading"
        className="space-y-4 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:col-span-5"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="checkout-summary-heading" className="text-base font-semibold tracking-tight">
            {t('orderSummary')}
          </h2>
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {t('items', { count: totalItems })}
          </span>
        </div>

        <ul className="divide-y divide-border/70 border-t border-border/80 text-sm">
          {cartStore.items.map((item): React.JSX.Element => (
            <li key={item.productId} className="flex items-start justify-between gap-4 py-3">
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="font-medium text-foreground">{item.name}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground tabular-nums">
                  {t('lineQuantity', { count: item.quantity })}
                </span>
              </span>
              <span className="shrink-0 font-medium text-foreground tabular-nums">
                {formatMoney(quoteCartLine(item).totalCents, item.currency, locale)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2 border-t border-border/80 pt-4 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-muted-foreground">{t('shippingAndTax')}</dt>
            <dd className="text-right text-xs text-muted-foreground">
              {t('calculatedAtConfirmation')}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-border/70 pt-3 text-base font-semibold">
            <dt>{t('subtotal')}</dt>
            <dd className="tabular-nums">
              {quoteSupported && cartCurrency
                ? formatMoney(subtotal, cartCurrency, locale)
                : t('totalUnsupported')}
            </dd>
          </div>
        </dl>

        <p className="text-xs leading-relaxed text-muted-foreground">{t('totalsWarning')}</p>
        {!quoteSupported && (
          <p role="alert" className="text-xs text-destructive">
            {t('totalUnsupported')}
          </p>
        )}

        <Button
          type="submit"
          className="h-11 w-full rounded-xl font-medium focus-visible:ring-2 focus-visible:ring-ring"
          disabled={isPending || cartStore.items.length === 0 || !quoteSupported}
          aria-busy={isPending}
        >
          {isPending && (
            <Loader2
              aria-hidden="true"
              className="size-4 animate-spin motion-reduce:animate-none"
            />
          )}
          <span>{isPending ? t('processing') : t('submit')}</span>
        </Button>
      </aside>
    </form>
  );
}
