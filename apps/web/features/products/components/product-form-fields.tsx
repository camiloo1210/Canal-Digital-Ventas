'use client';

import { useTranslations } from 'next-intl';
import type { ProductFormContextReadModel } from '@canaldigital/packages/core';
import { Input } from '@/components/ui/input';
import {
  DECIMAL_INPUT,
  SKU_INPUT,
  WHOLE_NUMBER_INPUT,
  type TextInputAttributes,
} from '@/lib/input-attributes';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldLabel, FieldDescription, FieldError } from '@/components/ui/field';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { ProductGalleryField } from '@/features/products/components/product-gallery-field';
import { type ProductFormSectionId } from '@/features/products/components/product-form-sections';
import {
  type ProductFormValues,
  type ProductFieldName,
} from '@/features/products/schemas/product-form.schema';
import { cn } from '@/lib/utils';

export type CategoryOption = ProductFormContextReadModel['categories'][number];

interface ProductFormFieldsProps {
  revision: number;
  fieldErrors: Partial<Record<ProductFieldName, string[]>>;
  categories: CategoryOption[];
  defaultValues?: Partial<ProductFormValues>;
  galleryUrls?: string[];
  managed: boolean;
  currency: string;
  clearField: (name: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  onFieldInteract?: () => void;
  activeSection?: ProductFormSectionId;
}

function ProductInput({
  name,
  label,
  value,
  required,
  help,
  inputMode,
  error,
  revision,
  clearField,
  onFieldInteract,
  money = false,
  mono = false,
  fractionDigits,
  limits,
}: {
  name: keyof ProductFormValues;
  label: string;
  value?: string;
  required?: boolean;
  help?: string;
  inputMode?: 'decimal' | 'numeric';
  error?: string;
  revision: number;
  clearField: (name: string) => void;
  onFieldInteract?: () => void;
  money?: boolean;
  mono?: boolean;
  fractionDigits?: number;
  /** Native length/pattern limits that mirror the schema. */
  limits?: Partial<Pick<TextInputAttributes, 'minLength' | 'maxLength' | 'pattern'>>;
}): React.JSX.Element {
  const isNumeric = Boolean(inputMode || money || fractionDigits);
  return (
    <Field data-invalid={Boolean(error)} className="min-w-0 gap-1.5">
      <FieldLabel htmlFor={name}>
        {label}
        {required && <span aria-hidden="true">*</span>}
      </FieldLabel>
      <Input
        key={name + revision}
        id={name}
        name={name}
        defaultValue={value ?? ''}
        required={required}
        {...(inputMode === 'numeric'
          ? WHOLE_NUMBER_INPUT
          : inputMode === 'decimal'
            ? DECIMAL_INPUT
            : {})}
        {...limits}
        aria-invalid={Boolean(error)}
        aria-describedby={
          [help ? name + '-help' : '', error ? name + '-error' : ''].filter(Boolean).join(' ') ||
          undefined
        }
        className={cn(
          'min-h-11 h-11 bg-card scroll-mt-6',
          isNumeric && 'tabular-nums',
          mono && 'font-mono uppercase',
        )}
        onChange={(): void => {
          clearField(name);
          onFieldInteract?.();
        }}
        onBlur={
          money || fractionDigits
            ? (event): void => {
                const digits = fractionDigits ?? 2;
                if (new RegExp(String.raw`^\d+(\.\d{1,${digits}})?$`).test(event.target.value)) {
                  const [whole, fraction = ''] = event.target.value.split('.');
                  event.target.value = whole + '.' + fraction.padEnd(digits, '0');
                }
              }
            : undefined
        }
      />
      {help && (
        <FieldDescription id={name + '-help'} className="text-xs">
          {help}
        </FieldDescription>
      )}
      {error && <FieldError id={name + '-error'}>{error}</FieldError>}
    </Field>
  );
}

export function ProductFormFields({
  categories,
  defaultValues,
  fieldErrors,
  revision,
  clearField,
  galleryUrls,
  managed,
  currency,
  onUploadingChange,
  onFieldInteract,
  activeSection,
}: ProductFormFieldsProps): React.JSX.Element {
  const t = useTranslations('CatalogForms');
  const p = useTranslations('Products');
  const errorFor = (name: ProductFieldName): string | undefined => fieldErrors[name]?.[0];
  const common = { revision, clearField, onFieldInteract };
  const categoryError = errorFor('categoryId');
  const items = categories.map((category): { value: string; label: string } => ({
    value: category.id,
    label:
      category.name + (category.status !== 'active' ? ' (' + t('unavailableCategory') + ')' : ''),
  }));

  const isTabbed = Boolean(activeSection);
  const isHidden = (sectionId: ProductFormSectionId): boolean =>
    Boolean(activeSection && activeSection !== sectionId);
  const panelProps = (
    sectionId: ProductFormSectionId,
  ): {
    id: ProductFormSectionId;
    role: 'tabpanel' | undefined;
    'aria-labelledby': string | undefined;
    hidden: boolean;
  } => ({
    id: sectionId,
    role: isTabbed ? 'tabpanel' : undefined,
    'aria-labelledby': isTabbed ? 'tab-' + sectionId : undefined,
    hidden: isHidden(sectionId),
  });

  return (
    <div className={cn('min-w-0', !isTabbed && 'space-y-8')}>
      <section
        {...panelProps('section-basic')}
        className={cn('space-y-5', isHidden('section-basic') && 'hidden')}
      >
        <div className="space-y-1">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t('basicTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('basicDescription')}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <ProductInput
            {...common}
            name="name"
            limits={{ minLength: 2, maxLength: 50 }}
            label={p('form_name')}
            value={defaultValues?.name}
            required
            help={t('productNameHelp')}
            error={errorFor('name')}
          />
          <ProductInput
            {...common}
            name="sku"
            mono
            limits={{
              minLength: SKU_INPUT.minLength,
              maxLength: SKU_INPUT.maxLength,
              pattern: SKU_INPUT.pattern,
            }}
            label={p('form_sku')}
            value={defaultValues?.sku}
            required
            help={t('skuHelp')}
            error={errorFor('sku')}
          />
        </div>
        <Field data-invalid={Boolean(categoryError)} className="gap-1.5">
          <FieldLabel htmlFor="categoryId">
            {p('form_category')}
            <span aria-hidden="true">*</span>
          </FieldLabel>
          <Select
            key={'category-' + revision}
            name="categoryId"
            required
            defaultValue={defaultValues?.categoryId || null}
            items={items}
            onValueChange={(): void => {
              clearField('categoryId');
              onFieldInteract?.();
            }}
          >
            <SelectTrigger
              id="categoryId"
              className="min-h-11 h-11 w-full bg-card scroll-mt-6"
              aria-invalid={Boolean(categoryError)}
              aria-describedby={categoryError ? 'categoryId-error' : 'categoryId-help'}
            >
              <SelectValue placeholder={p('form_category_placeholder')} />
            </SelectTrigger>
            <SelectContent>
              {items.map((item): React.JSX.Element => (
                <SelectItem
                  key={item.value}
                  value={item.value}
                  className="min-h-11 whitespace-normal"
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription id="categoryId-help" className="text-xs">
            {t('categoryHelp')}
          </FieldDescription>
          {categoryError && <FieldError id="categoryId-error">{categoryError}</FieldError>}
        </Field>
        <Field data-invalid={Boolean(errorFor('description'))} className="gap-1.5">
          <FieldLabel htmlFor="description">
            {p('form_description')}
            <span className="font-normal text-muted-foreground">{t('optional')}</span>
          </FieldLabel>
          <Textarea
            key={'description-' + revision}
            id="description"
            name="description"
            maxLength={200}
            defaultValue={defaultValues?.description ?? ''}
            className="min-h-28 bg-card scroll-mt-6"
            aria-invalid={Boolean(errorFor('description'))}
            aria-describedby={
              'description-help' + (errorFor('description') ? ' description-error' : '')
            }
            onChange={(): void => {
              clearField('description');
              onFieldInteract?.();
            }}
          />
          <FieldDescription id="description-help" className="text-xs">
            {t('descriptionHelp')}
          </FieldDescription>
          {errorFor('description') && (
            <FieldError id="description-error">{errorFor('description')}</FieldError>
          )}
        </Field>
      </section>

      <section
        {...panelProps('section-pricing')}
        className={cn(
          'space-y-5',
          !isTabbed && 'border-t border-border/80 pt-8',
          isHidden('section-pricing') && 'hidden',
        )}
      >
        <div className="space-y-1">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t('pricingTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('currencyHelp', { currency })}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <ProductInput
            {...common}
            name="price"
            label={t('price', { currency })}
            value={defaultValues?.price}
            required
            inputMode="decimal"
            money
            help={t('moneyHelp')}
            error={errorFor('price')}
          />
          <ProductInput
            {...common}
            name="cost"
            label={t('cost', { currency })}
            value={defaultValues?.cost}
            required
            inputMode="decimal"
            money
            help={t('costHelp')}
            error={errorFor('cost')}
          />
        </div>
        <div className="grid gap-5 md:grid-cols-2 md:items-start">
          <ProductInput
            {...common}
            name="stock"
            label={t('stock')}
            value={defaultValues?.stock ?? '0'}
            required
            inputMode="numeric"
            help={t('stockHelp')}
            error={errorFor('stock')}
          />
          <Field data-invalid={Boolean(errorFor('isVatExempt'))} className="md:pt-7">
            <div className="flex min-h-11 items-center gap-3">
              <Checkbox
                key={'vat-' + revision}
                id="isVatExempt"
                name="isVatExempt"
                value="on"
                defaultChecked={
                  defaultValues?.isVatExempt === 'on' || defaultValues?.isVatExempt === 'true'
                }
                onCheckedChange={(): void => {
                  clearField('isVatExempt');
                  onFieldInteract?.();
                }}
                aria-invalid={Boolean(errorFor('isVatExempt'))}
                aria-describedby={errorFor('isVatExempt') ? 'isVatExempt-error' : undefined}
              />
              <FieldLabel htmlFor="isVatExempt" className="min-h-11 flex-1 cursor-pointer">
                {p('form_vat')}
              </FieldLabel>
            </div>
            {errorFor('isVatExempt') && (
              <FieldError id="isVatExempt-error">{errorFor('isVatExempt')}</FieldError>
            )}
          </Field>
        </div>
      </section>

      <section
        {...panelProps('section-wholesale')}
        className={cn(
          'space-y-5',
          !isTabbed && 'border-t border-border/80 pt-8',
          isHidden('section-wholesale') && 'hidden',
        )}
      >
        <div className="space-y-1">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t('wholesaleTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('wholesaleHelp')}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <ProductInput
            {...common}
            name="wholesalePrice"
            label={t('wholesalePrice', { currency })}
            value={defaultValues?.wholesalePrice}
            inputMode="decimal"
            money
            error={errorFor('wholesalePrice')}
          />
          <ProductInput
            {...common}
            name="wholesaleMinQuantity"
            label={p('form_wholesale_min')}
            value={defaultValues?.wholesaleMinQuantity}
            inputMode="numeric"
            help={t('wholesaleQuantityHelp')}
            error={errorFor('wholesaleMinQuantity')}
          />
        </div>
      </section>

      <section
        {...panelProps('section-package')}
        className={cn(
          'space-y-5',
          !isTabbed && 'border-t border-border/80 pt-8',
          isHidden('section-package') && 'hidden',
        )}
      >
        <div className="space-y-1">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t('packageTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('packageHelp')}</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <ProductInput
            {...common}
            name="weightKg"
            label={t('weightKg')}
            value={defaultValues?.weightKg}
            inputMode="decimal"
            fractionDigits={3}
            help={t('weightHelp')}
            error={errorFor('weightKg')}
          />
          <ProductInput
            {...common}
            name="lengthCm"
            label={t('lengthCm')}
            value={defaultValues?.lengthCm}
            inputMode="decimal"
            fractionDigits={1}
            help={t('dimensionHelp')}
            error={errorFor('lengthCm')}
          />
          <ProductInput
            {...common}
            name="widthCm"
            label={t('widthCm')}
            value={defaultValues?.widthCm}
            inputMode="decimal"
            fractionDigits={1}
            help={t('dimensionHelp')}
            error={errorFor('widthCm')}
          />
          <ProductInput
            {...common}
            name="heightCm"
            label={t('heightCm')}
            value={defaultValues?.heightCm}
            inputMode="decimal"
            fractionDigits={1}
            help={t('dimensionHelp')}
            error={errorFor('heightCm')}
          />
        </div>
      </section>

      <section
        {...panelProps('section-images')}
        className={cn(
          'space-y-4',
          !isTabbed && 'border-t border-border/80 pt-8',
          isHidden('section-images') && 'hidden',
        )}
      >
        <div className="space-y-1">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t('imageTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('imageHelp')}</p>
        </div>
        <ProductGalleryField
          initialUrls={galleryUrls ?? []}
          managed={managed}
          error={errorFor('image')}
          clearField={clearField}
          onUploadingChange={onUploadingChange}
          onGalleryChange={onFieldInteract}
        />
      </section>
    </div>
  );
}
