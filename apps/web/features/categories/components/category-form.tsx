'use client';

import { useActionState, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Archive, ArchiveRestore, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { CategoryStatus } from '@canaldigital/packages/core';
import {
  archiveCategoryAction,
  createCategoryAction,
  unarchiveCategoryAction,
  updateCategoryAction,
} from '@/features/categories/actions/categories.actions';
import type {
  CategoryActionState,
  CategoryFormValues,
} from '@/features/categories/schemas/category-form.schema';
import { CategoryFormFields } from '@/features/categories/components/category-form-fields';
import {
  CatalogFormFeedback,
  useCatalogFormErrors,
} from '@/features/dashboard/components/catalog-form-feedback';
import { CatalogStatusBadge } from '@/features/dashboard/components/catalog-status-badge';
import {
  TenantIdField,
  TenantLink as Link,
  useTenantId,
} from '@/features/dashboard/components/tenant-scope';
import { Button } from '@/components/ui/button';

const initialState: CategoryActionState = { success: false, error: null };

export interface CategoryEditValues extends CategoryFormValues {
  id: string;
  version: number;
  status?: CategoryStatus;
}

export function CategoryForm({ category }: { category?: CategoryEditValues }): React.JSX.Element {
  const router = useRouter();
  const tenantId = useTenantId();
  const [state, formAction, pending] = useActionState(
    category ? updateCategoryAction : createCategoryAction,
    initialState,
  );
  const t = useTranslations('CatalogForms');
  const c = useTranslations('Categories');
  const a = useTranslations('AdminCatalog');
  const revision = state.revision ?? 0;
  const { visibleErrors, clearField } = useCatalogFormErrors(state.fieldErrors, revision);
  const [draftName, setDraftName] = useState(category?.name ?? '');
  const [draftDescription, setDraftDescription] = useState(category?.description ?? '');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusPending, startStatusTransition] = useTransition();

  const error =
    Object.keys(state.fieldErrors ?? {}).length > 0 && Object.keys(visibleErrors).length === 0
      ? null
      : state.error;

  const isDirty = category
    ? draftName !== category.name || draftDescription !== category.description
    : draftName.trim().length > 0;
  const isArchived = category?.status === 'archived';
  const submitDisabled = pending || statusPending || !isDirty;

  const handleToggleStatus = (): void => {
    if (!category || statusPending) return;
    setStatusError(null);
    startStatusTransition(async (): Promise<void> => {
      try {
        const result = isArchived
          ? await unarchiveCategoryAction(category.id, tenantId)
          : await archiveCategoryAction(category.id, tenantId);
        if (!result.success) {
          setStatusError(result.error || a('actionError'));
          return;
        }
        toast.success(a(isArchived ? 'restored' : 'archivedSuccess'));
        router.refresh();
      } catch {
        setStatusError(a('actionError'));
      }
    });
  };

  return (
    <form
      action={formAction}
      noValidate
      className="space-y-6 border-t border-border pt-6"
      onReset={(event): void => event.preventDefault()}
      onSubmit={(event): void => {
        if (!navigator.onLine) {
          event.preventDefault();
          toast.error(c('offline_error'));
        }
      }}
    >
      <TenantIdField />
      {category && (
        <>
          <input type="hidden" name="categoryId" value={category.id} />
          <input type="hidden" name="expectedVersion" value={category.version} />
        </>
      )}

      <CatalogFormFeedback
        error={error}
        fieldErrors={visibleErrors}
        labels={{ name: c('form_name'), description: c('form_description') }}
        revision={revision}
      />

      {category?.status && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-medium text-muted-foreground">{a('status')}</span>
            <CatalogStatusBadge status={category.status} label={a(category.status)} />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || statusPending}
            aria-busy={statusPending}
            onClick={handleToggleStatus}
            className="min-h-10 gap-1.5"
          >
            {statusPending ? (
              <Loader2
                aria-hidden="true"
                className="size-4 animate-spin motion-reduce:animate-none"
              />
            ) : isArchived ? (
              <ArchiveRestore aria-hidden="true" className="size-4" />
            ) : (
              <Archive aria-hidden="true" className="size-4" />
            )}
            <span>{statusPending ? a('saving') : a(isArchived ? 'restore' : 'archive')}</span>
          </Button>
          {statusError && (
            <p role="alert" className="w-full text-xs text-destructive">
              {statusError}
            </p>
          )}
        </div>
      )}

      <fieldset
        disabled={pending}
        aria-busy={pending}
        className="min-w-0 space-y-5 disabled:opacity-70"
      >
        <div className="space-y-1">
          <h2 className="text-base font-semibold tracking-tight">{t('categoryTitle')}</h2>
          <p className="text-sm text-muted-foreground">{t('categoryDescription')}</p>
        </div>
        <CategoryFormFields
          revision={revision}
          defaultValues={state.values ?? category}
          fieldErrors={visibleErrors}
          clearField={clearField}
          onFieldChange={(field, value): void => {
            if (field === 'name') setDraftName(value);
            else setDraftDescription(value);
          }}
        />
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <p role="status" aria-live="polite" className="text-xs text-muted-foreground">
          {pending ? t('saving') : category && !isDirty ? t('noChanges') : ''}
        </p>
        <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-none">
          <Button
            nativeButton={false}
            role="link"
            render={<Link href="/dashboard/catalog/categories" />}
            disabled={pending}
            variant="outline"
            className="min-h-11 flex-1 sm:flex-none"
          >
            {t('cancel')}
          </Button>
          <Button
            type="submit"
            disabled={submitDisabled}
            aria-busy={pending}
            className="min-h-11 flex-1 sm:flex-none"
          >
            {pending ? (
              <Loader2
                aria-hidden="true"
                className="size-4 animate-spin motion-reduce:animate-none"
              />
            ) : (
              <Check aria-hidden="true" className="size-4" />
            )}
            <span>{pending ? t('saving') : t(category ? 'saveChanges' : 'createCategory')}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
