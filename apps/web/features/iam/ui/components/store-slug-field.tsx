'use client';

import { useRef } from 'react';
import { CheckCircle2, Globe, Pencil, RotateCcw } from 'lucide-react';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { STORE_NAME_INPUT, STORE_SLUG_INPUT, inputPatternRegex } from '@/lib/input-attributes';
import { cn } from '@/lib/utils';

const SLUG_REGEX = inputPatternRegex(STORE_SLUG_INPUT);

export function normalizeStoreSlug(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, STORE_SLUG_INPUT.maxLength);
}

export function isValidStoreSlug(slug: string): boolean {
  const minLength = STORE_SLUG_INPUT.minLength ?? 3;
  return (
    slug.length >= minLength && slug.length <= STORE_SLUG_INPUT.maxLength && SLUG_REGEX.test(slug)
  );
}

export interface StoreSlugFieldProps {
  storeName: string;
  storeSlug: string;
  manualSlug: boolean;
  slugExpanded: boolean;
  storeUrlOrigin: string;
  storeNameError?: string;
  storeSlugError?: string;
  disabled?: boolean;
  labels: {
    storeName: string;
    storeNamePlaceholder: string;
    storeSlug: string;
    storeSlugPlaceholder: string;
    storeSlugEdit: string;
    storeSlugDone: string;
    storeSlugAutoReset: string;
    storeSlugValid: string;
    storeSlugPreviewLabel: string;
    storeSlugExample: string;
  };
  onStoreNameChange: (value: string) => void;
  onStoreNameBlur: () => void;
  onStoreSlugChange: (value: string) => void;
  onStoreSlugBlur: () => void;
  onResetAutoSlug: () => void;
  onToggleSlugExpanded: () => void;
}

export function StoreSlugField({
  storeName,
  storeSlug,
  manualSlug,
  slugExpanded,
  storeUrlOrigin,
  storeNameError,
  storeSlugError,
  disabled = false,
  labels,
  onStoreNameChange,
  onStoreNameBlur,
  onStoreSlugChange,
  onStoreSlugBlur,
  onResetAutoSlug,
  onToggleSlugExpanded,
}: StoreSlugFieldProps): React.JSX.Element {
  const slugInputRef = useRef<HTMLInputElement>(null);
  const hasNameError = Boolean(storeNameError);
  const hasSlugError = Boolean(storeSlugError);
  const isEditorOpen = slugExpanded || hasSlugError;
  const slugValid = storeSlug.length > 0 && !hasSlugError && isValidStoreSlug(storeSlug);
  const displayHost = storeUrlOrigin.replace(/\/+$/, '').replace(/^https?:\/\//, '');
  const previewSegment = storeSlug.trim() || labels.storeSlugExample;
  const slugDescribedBy = hasSlugError ? 'storeSlug-preview storeSlug-error' : 'storeSlug-preview';

  const handleToggleEditor = (): void => {
    const opening = !isEditorOpen;
    onToggleSlugExpanded();
    if (opening) {
      requestAnimationFrame((): void => {
        slugInputRef.current?.focus();
      });
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Field data-invalid={hasNameError ? 'true' : undefined} className="gap-1.5">
        <FieldLabel htmlFor="storeName">{labels.storeName}</FieldLabel>
        <Input
          id="storeName"
          name="storeName"
          type="text"
          {...STORE_NAME_INPUT}
          required
          disabled={disabled}
          value={storeName}
          placeholder={labels.storeNamePlaceholder}
          enterKeyHint={isEditorOpen ? 'next' : 'done'}
          aria-invalid={hasNameError ? 'true' : 'false'}
          aria-describedby={hasNameError ? 'storeName-error' : 'storeSlug-preview'}
          onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
            onStoreNameChange(e.target.value)
          }
          onBlur={onStoreNameBlur}
          className="h-11 text-base md:text-sm"
        />
        {storeNameError && <FieldError id="storeName-error">{storeNameError}</FieldError>}
      </Field>

      <div
        id="storeSlug-preview"
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground"
      >
        <span className="inline-flex min-w-0 items-center gap-1.5 break-all">
          <Globe className="size-3.5 shrink-0 text-muted-foreground/80" aria-hidden="true" />
          <span className="sr-only">{labels.storeSlugPreviewLabel}: </span>
          <span>{displayHost}/store/</span>
          <span
            className={cn(
              'font-medium',
              storeSlug.trim() ? 'text-foreground' : 'text-muted-foreground/75',
            )}
          >
            {previewSegment}
          </span>
          {slugValid && !isEditorOpen && (
            <CheckCircle2
              className="ml-0.5 size-3.5 shrink-0 text-success"
              aria-label={labels.storeSlugValid}
            />
          )}
        </span>

        <button
          type="button"
          disabled={disabled}
          aria-expanded={isEditorOpen}
          aria-controls="storeSlug"
          onClick={handleToggleEditor}
          className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md px-1.5 font-medium text-foreground/80 transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none cursor-pointer disabled:opacity-50"
        >
          {!isEditorOpen && <Pencil className="size-3" aria-hidden="true" />}
          {isEditorOpen ? labels.storeSlugDone : labels.storeSlugEdit}
        </button>
      </div>

      <Field
        data-invalid={hasSlugError ? 'true' : undefined}
        className={cn('gap-1.5', !isEditorOpen && 'sr-only')}
      >
        <div className="flex items-center justify-between gap-2">
          <FieldLabel htmlFor="storeSlug">{labels.storeSlug}</FieldLabel>
          <div className="flex items-center gap-2">
            {manualSlug && storeName.trim().length > 0 && (
              <button
                type="button"
                disabled={disabled}
                tabIndex={isEditorOpen ? 0 : -1}
                onClick={onResetAutoSlug}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none cursor-pointer"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                {labels.storeSlugAutoReset}
              </button>
            )}
            <span
              className={cn(
                'text-xs tabular-nums',
                storeSlug.length > STORE_SLUG_INPUT.maxLength
                  ? 'font-medium text-destructive'
                  : 'text-muted-foreground',
              )}
              aria-live="polite"
            >
              {storeSlug.length}/{STORE_SLUG_INPUT.maxLength}
            </span>
          </div>
        </div>

        <Input
          ref={slugInputRef}
          id="storeSlug"
          name="storeSlug"
          type="text"
          {...STORE_SLUG_INPUT}
          autoCapitalize="none"
          spellCheck={false}
          required
          disabled={disabled}
          tabIndex={isEditorOpen ? 0 : -1}
          value={storeSlug}
          placeholder={labels.storeSlugPlaceholder}
          enterKeyHint="done"
          aria-invalid={hasSlugError ? 'true' : 'false'}
          aria-describedby={slugDescribedBy}
          onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
            onStoreSlugChange(e.target.value)
          }
          onBlur={onStoreSlugBlur}
          className="h-11 text-base tracking-normal placeholder:text-muted-foreground/60 md:text-sm"
        />

        {storeSlugError && <FieldError id="storeSlug-error">{storeSlugError}</FieldError>}
      </Field>
    </div>
  );
}
