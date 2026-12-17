'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from '@/components/ui/field';
import type {
  CategoryFormValues,
  CategoryFieldErrors,
} from '@/features/categories/schemas/category-form.schema';

const NAME_MAX = 100;
const DESCRIPTION_MAX = 200;

export function CategoryFormFields({
  revision,
  fieldErrors,
  defaultValues,
  clearField,
  onFieldChange,
}: {
  revision: number;
  fieldErrors: CategoryFieldErrors;
  defaultValues?: Partial<CategoryFormValues>;
  clearField: (name: string) => void;
  onFieldChange?: (field: 'name' | 'description', value: string) => void;
}): React.JSX.Element {
  const t = useTranslations('Categories');
  const f = useTranslations('CatalogForms');
  const [nameLength, setNameLength] = useState((defaultValues?.name ?? '').length);
  const [descriptionLength, setDescriptionLength] = useState(
    (defaultValues?.description ?? '').length,
  );

  return (
    <FieldGroup>
      <Field data-invalid={Boolean(fieldErrors.name?.length)}>
        <div className="flex items-baseline justify-between gap-2">
          <FieldLabel htmlFor="name">
            {t('form_name')}
            <span aria-hidden="true">*</span>
          </FieldLabel>
          <span className="text-xs text-muted-foreground tabular-nums">
            {nameLength} / {NAME_MAX}
          </span>
        </div>
        <Input
          key={'name-' + revision}
          id="name"
          name="name"
          maxLength={NAME_MAX}
          required
          defaultValue={defaultValues?.name ?? ''}
          aria-invalid={Boolean(fieldErrors.name?.length)}
          aria-describedby={'name-help' + (fieldErrors.name?.length ? ' name-error' : '')}
          className="min-h-11 scroll-mt-6 focus-visible:ring-2 focus-visible:ring-ring"
          onChange={(event): void => {
            setNameLength(event.target.value.length);
            clearField('name');
            onFieldChange?.('name', event.target.value);
          }}
        />
        <FieldDescription id="name-help" className="tabular-nums">
          {f('categoryNameHelp')}
        </FieldDescription>
        {fieldErrors.name?.[0] && <FieldError id="name-error">{fieldErrors.name[0]}</FieldError>}
      </Field>
      <Field data-invalid={Boolean(fieldErrors.description?.length)}>
        <div className="flex items-baseline justify-between gap-2">
          <FieldLabel htmlFor="description">
            {t('form_description')}
            <span className="font-normal text-muted-foreground">{f('optional')}</span>
          </FieldLabel>
          <span className="text-xs text-muted-foreground tabular-nums">
            {descriptionLength} / {DESCRIPTION_MAX}
          </span>
        </div>
        <Textarea
          key={'description-' + revision}
          id="description"
          name="description"
          maxLength={DESCRIPTION_MAX}
          defaultValue={defaultValues?.description ?? ''}
          aria-invalid={Boolean(fieldErrors.description?.length)}
          aria-describedby={
            'description-help' + (fieldErrors.description?.length ? ' description-error' : '')
          }
          onChange={(event): void => {
            setDescriptionLength(event.target.value.length);
            clearField('description');
            onFieldChange?.('description', event.target.value);
          }}
          className="min-h-[96px] max-h-60 resize-y scroll-mt-6 focus-visible:ring-2 focus-visible:ring-ring"
        />
        <FieldDescription id="description-help" className="tabular-nums">
          {f('descriptionHelp')}
        </FieldDescription>
        {fieldErrors.description?.[0] && (
          <FieldError id="description-error">{fieldErrors.description[0]}</FieldError>
        )}
      </Field>
    </FieldGroup>
  );
}
