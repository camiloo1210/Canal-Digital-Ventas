'use client';

import * as React from 'react';
import { useActionState, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { EyeOff, ImagePlus, RotateCcw, Upload } from 'lucide-react';
import type { TenantBrandingReadModel } from '@canaldigital/packages/core';
import {
  updateStoreSettingsAction,
  type StoreSettingsState,
} from '@/features/store-settings/actions/store-settings.actions';
import {
  CatalogFormFeedback,
  useCatalogFormErrors,
} from '@/features/dashboard/components/catalog-form-feedback';
import { CatalogFormActions } from '@/features/dashboard/components/catalog-form-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { STORE_SLUG_INPUT } from '@/lib/input-attributes';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FieldError } from '@/components/ui/field';
import { TenantIdField } from '@/features/dashboard/components/tenant-scope';
import { cn } from '@/lib/utils';

interface SelectedImage {
  file: File;
  url: string;
}

function normalizeSlugOnBlur(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
}

function useSelectedImage(): [SelectedImage | null, (file: File | null) => void] {
  const [selection, setSelection] = useState<SelectedImage | null>(null);
  useEffect(
    (): (() => void) => (): void => {
      if (selection) URL.revokeObjectURL(selection.url);
    },
    [selection],
  );
  return [
    selection,
    (file: File | null): void =>
      setSelection(file ? { file, url: URL.createObjectURL(file) } : null),
  ];
}

function ImagePreview({
  file,
  savedUrl,
  alt,
  className,
}: {
  file: SelectedImage | null;
  savedUrl: string | null;
  alt: string;
  className: string;
}): React.JSX.Element | null {
  const src = file?.url ?? savedUrl;
  return src ? (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized={Boolean(file)}
      className={className}
      sizes="(max-width: 768px) 100vw, 400px"
    />
  ) : null;
}

function StoreImageUploadZone({
  id,
  name,
  removeInputName,
  label,
  helpText,
  previewAlt,
  file,
  savedUrl,
  removed,
  disabled,
  error,
  aspect,
  onSelectFile,
  onToggleRemove,
}: {
  id: string;
  name: string;
  removeInputName: string;
  label: string;
  helpText: string;
  previewAlt: string;
  file: SelectedImage | null;
  savedUrl: string | null;
  removed: boolean;
  disabled: boolean;
  error?: string;
  aspect: 'square' | 'banner';
  onSelectFile: (file: File | null) => void;
  onToggleRemove: () => void;
}): React.JSX.Element {
  const t = useTranslations('StoreSettings');
  const [dragging, setDragging] = useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const hasVisibleImage = !removed && Boolean(file?.url ?? savedUrl);
  const hasAnyImage = Boolean(file || savedUrl);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragging(false);
    if (disabled || removed) return;
    const dropped = event.dataTransfer.files?.[0] ?? null;
    if (dropped) onSelectFile(dropped);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {hasAnyImage && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={onToggleRemove}
            className="min-h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            {removed ? (
              <>
                <RotateCcw aria-hidden="true" className="size-3.5" />
                {t('restoreImage')}
              </>
            ) : (
              <>
                <EyeOff aria-hidden="true" className="size-3.5" />
                {t(aspect === 'square' ? 'removeLogo' : 'removeBanner')}
              </>
            )}
          </Button>
        )}
      </div>

      {removed && <input type="hidden" name={removeInputName} value="on" />}
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={removed || disabled}
        onChange={(event): void => onSelectFile(event.target.files?.[0] ?? null)}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-help${error ? ` ${id}-error` : ''}`}
        className="sr-only"
      />

      <div
        onDragOver={(event): void => {
          event.preventDefault();
          if (!disabled && !removed) setDragging(true);
        }}
        onDragLeave={(): void => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col gap-3 rounded-xl border border-dashed p-3.5 transition-colors motion-reduce:transition-none sm:flex-row sm:items-center',
          dragging
            ? 'border-primary bg-primary/5'
            : error
              ? 'border-destructive/60 bg-destructive/5'
              : 'border-border bg-muted/20',
          removed && 'opacity-65',
        )}
      >
        <div
          className={cn(
            'relative shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted',
            aspect === 'square' ? 'aspect-square size-20' : 'aspect-[3/1] w-full sm:w-44',
          )}
        >
          {hasVisibleImage ? (
            <ImagePreview
              file={file}
              savedUrl={savedUrl}
              alt={previewAlt}
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground/60">
              <ImagePlus aria-hidden="true" className="size-5" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <p
            id={`${id}-help`}
            className="break-words text-xs leading-relaxed text-muted-foreground tabular-nums"
          >
            {removed ? t('hiddenOnSave') : (file?.file.name ?? helpText)}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={removed || disabled}
              onClick={(): void => inputRef.current?.click()}
              className="min-h-10 gap-1.5"
            >
              <Upload aria-hidden="true" className="size-3.5" />
              {hasVisibleImage ? t('replaceImage') : t('uploadImage')}
            </Button>
            {!removed && <span className="text-xs text-muted-foreground">{t('dropHint')}</span>}
          </div>
        </div>
      </div>

      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

export function StoreSettingsForm({
  initial,
  publicOrigin = 'https://canaldigital.com',
}: {
  initial: TenantBrandingReadModel;
  publicOrigin?: string;
}): React.JSX.Element {
  const t = useTranslations('StoreSettings');
  const [savedText, setSavedText] = useState({
    name: initial.name,
    description: initial.description,
  });
  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [description, setDescription] = useState(initial.description);
  const [logo, setLogo] = useSelectedImage();
  const [banner, setBanner] = useSelectedImage();
  const [removeLogo, setRemoveLogo] = useState(false);
  const [removeBanner, setRemoveBanner] = useState(false);
  const [edited, setEdited] = useState(false);
  const [state, action, pending] = useActionState(
    async (previous: StoreSettingsState, formData: FormData): Promise<StoreSettingsState> => {
      if (logo) formData.set('logo', logo.file);
      if (banner) formData.set('banner', banner.file);
      const submittedName = String(formData.get('name') ?? '');
      const submittedDescription = String(formData.get('description') ?? '');
      const result = await updateStoreSettingsAction(previous, formData);
      setEdited(false);
      if (result.success) {
        setSavedText({ name: submittedName, description: submittedDescription });
        setLogo(null);
        setBanner(null);
        setRemoveLogo(false);
        setRemoveBanner(false);
      }
      return result;
    },
    { success: false, message: null },
  );
  const saved = state.saved ?? initial;
  const revision = state.revision ?? 0;
  const { visibleErrors, clearField } = useCatalogFormErrors(state.fieldErrors, revision);
  const errorFor = (field: string): string | undefined => visibleErrors[field]?.[0];

  const isDirty =
    name !== savedText.name ||
    slug !== saved.slug ||
    description !== savedText.description ||
    logo !== null ||
    banner !== null ||
    removeLogo ||
    removeBanner;

  const previewSlug = slug.trim() || saved.slug;
  const previewUrl = `${publicOrigin.replace(/^https?:\/\//, '')}/store/${previewSlug}`;

  return (
    <form
      action={action}
      noValidate
      onReset={(event): void => event.preventDefault()}
      onChange={(event): void => {
        setEdited(true);
        const field = event.target.getAttribute('name') ?? '';
        clearField(field === 'removeLogo' ? 'logo' : field === 'removeBanner' ? 'banner' : field);
      }}
      className="grid items-start gap-8 border-t pt-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]"
    >
      <TenantIdField />
      <input type="hidden" name="version" value={saved.version} />

      {(Boolean(state.message && !edited) || Object.keys(visibleErrors).length > 0) && (
        <div className="order-first col-span-full">
          <CatalogFormFeedback
            revision={revision}
            error={!state.success && !edited ? state.message : null}
            fieldErrors={visibleErrors}
            targets={{
              name: 'store-name',
              slug: 'store-slug',
              description: 'store-description',
              logo: 'store-logo',
              banner: 'store-banner',
            }}
            labels={{
              name: t('name'),
              slug: t('slug'),
              description: t('description'),
              logo: t('logo'),
              banner: t('banner'),
            }}
          />
          {state.success && !edited && (
            <p
              role="status"
              aria-live="polite"
              className="rounded-lg border border-success/30 bg-success/5 p-4 text-sm text-success"
            >
              {state.message}
            </p>
          )}
        </div>
      )}

      <div className="min-w-0 space-y-8">
        <fieldset
          disabled={pending}
          aria-busy={pending}
          className="min-w-0 space-y-8 disabled:opacity-70"
        >
          <section aria-labelledby="store-identity-heading" className="space-y-5">
            <div className="space-y-1">
              <h2 id="store-identity-heading" className="text-base font-semibold tracking-tight">
                {t('identity')}
              </h2>
              <p className="text-sm text-muted-foreground">{t('identityHelp')}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <Label htmlFor="store-name">{t('name')}</Label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {name.length}/100
                </span>
              </div>
              <Input
                id="store-name"
                name="name"
                minLength={3}
                maxLength={100}
                required
                value={name}
                onChange={(event): void => setName(event.target.value)}
                className="min-h-11 scroll-mt-6"
                aria-invalid={Boolean(errorFor('name'))}
                aria-describedby={errorFor('name') ? 'store-name-error' : 'store-name-help'}
              />
              <p id="store-name-help" className="text-xs text-muted-foreground tabular-nums">
                {t('nameHelp')}
              </p>
              {errorFor('name') && (
                <FieldError id="store-name-error">{errorFor('name')}</FieldError>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <Label htmlFor="store-slug">{t('slug')}</Label>
                <span className="text-xs text-muted-foreground tabular-nums">{slug.length}/50</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="shrink-0 font-mono text-sm text-muted-foreground"
                >
                  /store/
                </span>
                <Input
                  id="store-slug"
                  name="slug"
                  {...STORE_SLUG_INPUT}
                  required
                  value={slug}
                  aria-invalid={Boolean(errorFor('slug'))}
                  aria-describedby={
                    'store-slug-help' + (errorFor('slug') ? ' store-slug-error' : '')
                  }
                  autoCapitalize="none"
                  spellCheck={false}
                  onChange={(event): void => setSlug(event.target.value)}
                  onBlur={(): void => {
                    const normalized = normalizeSlugOnBlur(slug);
                    if (normalized && normalized !== slug) {
                      setSlug(normalized);
                      setEdited(true);
                    }
                  }}
                  className="min-h-11 scroll-mt-6 font-mono text-sm"
                />
              </div>
              <p id="store-slug-help" className="text-xs text-muted-foreground tabular-nums">
                {t('slugHelp')}
              </p>
              {slug.trim() !== saved.slug && (
                <p role="status" className="text-xs font-medium text-amber-800 dark:text-amber-300">
                  {t('slugChangeNotice')}
                </p>
              )}
              {errorFor('slug') && (
                <FieldError id="store-slug-error">{errorFor('slug')}</FieldError>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <Label htmlFor="store-description">{t('description')}</Label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {description.length}/255
                </span>
              </div>
              <Textarea
                id="store-description"
                name="description"
                rows={4}
                maxLength={255}
                value={description}
                onChange={(event): void => setDescription(event.target.value)}
                aria-invalid={Boolean(errorFor('description'))}
                aria-describedby={
                  'store-description-help' +
                  (errorFor('description') ? ' store-description-error' : '')
                }
                className="min-h-28 scroll-mt-6"
              />
              <p id="store-description-help" className="text-xs text-muted-foreground tabular-nums">
                {t('descriptionHelp')}
              </p>
              {errorFor('description') && (
                <FieldError id="store-description-error">{errorFor('description')}</FieldError>
              )}
            </div>
          </section>

          <section aria-labelledby="store-images-heading" className="space-y-5 border-t pt-8">
            <div className="space-y-1">
              <h2 id="store-images-heading" className="text-base font-semibold tracking-tight">
                {t('images')}
              </h2>
              <p className="text-sm text-muted-foreground tabular-nums">{t('imageHelp')}</p>
            </div>

            <StoreImageUploadZone
              id="store-logo"
              name="logo"
              removeInputName="removeLogo"
              label={t('logo')}
              helpText={t('logoHelp')}
              previewAlt={t('logoAlt')}
              file={logo}
              savedUrl={saved.logoUrl}
              removed={removeLogo}
              disabled={pending}
              error={errorFor('logo')}
              aspect="square"
              onSelectFile={(selected): void => {
                setLogo(selected);
                setRemoveLogo(false);
                setEdited(true);
                clearField('logo');
              }}
              onToggleRemove={(): void => {
                setRemoveLogo((prev): boolean => !prev);
                setLogo(null);
                setEdited(true);
                clearField('logo');
              }}
            />

            <StoreImageUploadZone
              id="store-banner"
              name="banner"
              removeInputName="removeBanner"
              label={t('banner')}
              helpText={t('bannerHelp')}
              previewAlt={t('bannerAlt')}
              file={banner}
              savedUrl={saved.bannerUrl}
              removed={removeBanner}
              disabled={pending}
              error={errorFor('banner')}
              aspect="banner"
              onSelectFile={(selected): void => {
                setBanner(selected);
                setRemoveBanner(false);
                setEdited(true);
                clearField('banner');
              }}
              onToggleRemove={(): void => {
                setRemoveBanner((prev): boolean => !prev);
                setBanner(null);
                setEdited(true);
                clearField('banner');
              }}
            />
          </section>
        </fieldset>

        <CatalogFormActions
          cancelHref="/dashboard"
          label={t('save')}
          pendingLabel={t('saving')}
          unchanged={!isDirty}
        />
      </div>

      <aside
        id="store-preview"
        className="order-first min-w-0 space-y-3.5 lg:order-last lg:sticky lg:top-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">{t('preview')}</h2>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            role="link"
            className="min-h-9 px-2.5 text-xs"
            render={
              <Link href={'/store/' + saved.slug} target="_blank" rel="noopener noreferrer" />
            }
          >
            {t('visit')}
          </Button>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex items-center gap-1.5 border-b border-border/70 bg-muted/40 px-3 py-2">
            <span className="size-2 rounded-full bg-border" aria-hidden="true" />
            <span className="size-2 rounded-full bg-border" aria-hidden="true" />
            <span className="size-2 rounded-full bg-border" aria-hidden="true" />
            <span className="ml-1.5 truncate font-mono text-[11px] text-muted-foreground">
              {previewUrl}
            </span>
          </div>
          <div className="relative aspect-[3/1] bg-muted">
            <ImagePreview
              file={removeBanner ? null : banner}
              savedUrl={removeBanner ? null : saved.bannerUrl}
              alt={t('bannerAlt')}
              className="object-cover"
            />
          </div>
          <div className="relative px-4 pb-5 pt-0">
            <div className="relative -mt-8 mb-3 aspect-square size-16 overflow-hidden rounded-xl border-4 border-card bg-muted">
              <ImagePreview
                file={removeLogo ? null : logo}
                savedUrl={removeLogo ? null : saved.logoUrl}
                alt={t('logoAlt')}
                className="object-cover"
              />
            </div>
            <h3 className="break-words text-lg font-semibold tracking-tight text-foreground">
              {name || t('name')}
            </h3>
            <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
              {description || t('descriptionPlaceholder')}
            </p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{t('previewHelp')}</p>
      </aside>
    </form>
  );
}
