'use client';

import { HorizontalControlRail } from '@/components/ui/horizontal-control-rail';
import { useActionState, useRef, useState } from 'react';
import { TenantIdField } from '@/features/dashboard/components/tenant-scope';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  createProductAction,
  updateProductAction,
} from '@/features/products/actions/products.actions';
import {
  ProductFormFields,
  type CategoryOption,
} from '@/features/products/components/product-form-fields';
import type {
  ProductActionState,
  ProductEditValues,
} from '@/features/products/schemas/product-form.schema';
import {
  CatalogFormFeedback,
  useCatalogFormErrors,
} from '@/features/dashboard/components/catalog-form-feedback';
import { CatalogFormActions } from '@/features/dashboard/components/catalog-form-actions';
import {
  PRODUCT_FIELD_SECTION,
  PRODUCT_FORM_SECTIONS,
  type ProductFormSectionId,
} from '@/features/products/components/product-form-sections';
import { cn } from '@/lib/utils';

const initialState: ProductActionState = { success: false, error: null };

export function ProductForm({
  categories,
  currency,
  product,
}: {
  categories: CategoryOption[];
  currency: string;
  product?: ProductEditValues;
}): React.JSX.Element {
  const [activeSection, setActiveSection] = useState<ProductFormSectionId>('section-basic');
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(!product);
  const uploadingRef = useRef(false);
  const tabRefs = useRef<Partial<Record<ProductFormSectionId, HTMLButtonElement | null>>>({});

  const [state, formAction, pending] = useActionState(
    async (prevState: ProductActionState, formData: FormData): Promise<ProductActionState> => {
      const result = await (product ? updateProductAction : createProductAction)(
        prevState,
        formData,
      );
      const firstErrorField = Object.keys(result.fieldErrors ?? {})[0];
      const errorSection = firstErrorField ? PRODUCT_FIELD_SECTION[firstErrorField] : undefined;
      if (errorSection) {
        setActiveSection(errorSection);
      }
      return result;
    },
    initialState,
  );

  const handleUploadingChange = (value: boolean): void => {
    uploadingRef.current = value;
    setUploading(value);
  };
  const markDirty = (): void => {
    setDirty(true);
  };

  const t = useTranslations('CatalogForms');
  const p = useTranslations('Products');
  const revision = state.revision ?? 0;
  const { visibleErrors, clearField } = useCatalogFormErrors(state.fieldErrors, revision);
  const error =
    Object.keys(state.fieldErrors ?? {}).length > 0 && Object.keys(visibleErrors).length === 0
      ? null
      : state.error;

  const errorCountBySection = new Map<ProductFormSectionId, number>();
  for (const [fieldName, messages] of Object.entries(visibleErrors)) {
    if (!messages?.length) continue;
    const sectionId = PRODUCT_FIELD_SECTION[fieldName];
    if (sectionId) {
      errorCountBySection.set(sectionId, (errorCountBySection.get(sectionId) ?? 0) + 1);
    }
  }

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number): void => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % PRODUCT_FORM_SECTIONS.length;
    else if (event.key === 'ArrowLeft')
      nextIndex = (index - 1 + PRODUCT_FORM_SECTIONS.length) % PRODUCT_FORM_SECTIONS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = PRODUCT_FORM_SECTIONS.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextSection = PRODUCT_FORM_SECTIONS[nextIndex].id;
    setActiveSection(nextSection);
    tabRefs.current[nextSection]?.focus();
  };

  const labels: Record<string, string> = {
    name: p('form_name'),
    sku: p('form_sku'),
    categoryId: p('form_category'),
    description: p('form_description'),
    price: t('price', { currency }),
    cost: t('cost', { currency }),
    wholesalePrice: t('wholesalePrice', { currency }),
    wholesaleMinQuantity: p('form_wholesale_min'),
    stock: t('stock'),
    image: p('form_image'),
    isVatExempt: p('form_vat'),
    weightKg: t('weightKg'),
    lengthCm: t('lengthCm'),
    widthCm: t('widthCm'),
    heightCm: t('heightCm'),
  };

  return (
    <form
      action={formAction}
      noValidate
      className="max-w-4xl space-y-6"
      onInput={markDirty}
      onChange={markDirty}
      onReset={(event): void => event.preventDefault()}
      onSubmit={(event): void => {
        if (uploadingRef.current) {
          event.preventDefault();
          toast.error(t('saveBlockedWhileUploading'));
          return;
        }
        if (!navigator.onLine) {
          event.preventDefault();
          toast.error(p('offline_error'));
        }
      }}
    >
      <TenantIdField />
      {product && (
        <>
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="expectedVersion" value={product.version} />
        </>
      )}
      <CatalogFormFeedback
        error={error}
        fieldErrors={visibleErrors}
        labels={labels}
        revision={revision}
        onSelectField={(fieldName): void => {
          const targetSection = PRODUCT_FIELD_SECTION[fieldName];
          if (targetSection) setActiveSection(targetSection);
        }}
      />

      <HorizontalControlRail activeKey={activeSection} className="border-b border-border/80 pb-3">
        <div
          role="tablist"
          aria-label={t('navLabel')}
          className="flex w-max items-center gap-1.5 whitespace-nowrap"
        >
          {PRODUCT_FORM_SECTIONS.map((section, index): React.JSX.Element => {
            const selected = activeSection === section.id;
            const sectionErrors = errorCountBySection.get(section.id) ?? 0;
            return (
              <button
                key={section.id}
                ref={(el): void => {
                  tabRefs.current[section.id] = el;
                }}
                id={'tab-' + section.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={section.id}
                tabIndex={selected ? 0 : -1}
                onClick={(): void => setActiveSection(section.id)}
                onKeyDown={(event): void => handleTabKeyDown(event, index)}
                className={cn(
                  'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
                  selected
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <span>{t(section.labelKey)}</span>
                {sectionErrors > 0 && (
                  <span
                    className={cn(
                      'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums',
                      selected
                        ? 'bg-destructive text-destructive-foreground'
                        : 'bg-destructive/15 text-destructive',
                    )}
                  >
                    {sectionErrors}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </HorizontalControlRail>

      <fieldset disabled={pending} aria-busy={pending} className="min-w-0 disabled:opacity-70">
        <ProductFormFields
          categories={categories}
          currency={currency}
          defaultValues={state.values ?? product}
          galleryUrls={product?.galleryUrls}
          managed={Boolean(product)}
          revision={revision}
          fieldErrors={visibleErrors}
          clearField={clearField}
          onUploadingChange={handleUploadingChange}
          onFieldInteract={markDirty}
          activeSection={activeSection}
        />
      </fieldset>

      <CatalogFormActions
        cancelHref="/dashboard/catalog/products"
        label={t(product ? 'saveChanges' : 'createProduct')}
        pendingLabel={t('saving')}
        blocked={uploading}
        blockedMessage={t('saveBlockedWhileUploading')}
        unchanged={Boolean(product) && !dirty && !state.error}
      />
    </form>
  );
}
