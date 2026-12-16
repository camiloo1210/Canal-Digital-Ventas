'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AlertCircle, Loader2 } from 'lucide-react';
import {
  signupBusinessAction,
  type ActionState,
  type BusinessSignupField,
} from '@/features/iam/actions/signup.actions';
import { loginBusinessWithGoogleAction } from '@/features/iam/actions/login.actions';
import { signupBusinessSchema } from '@/features/iam/schemas/auth.schema';
import { EMAIL_INPUT, PERSON_NAME_INPUT } from '@/lib/input-attributes';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { GoogleIcon } from '@/features/iam/ui/components/google-icon';
import { PasswordField } from '@/features/iam/ui/components/password-field';
import { StoreSlugField, normalizeStoreSlug } from '@/features/iam/ui/components/store-slug-field';
import { cn } from '@/lib/utils';

type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  storeName: string;
  storeSlug: string;
};

type FieldErrorMap = Partial<Record<BusinessSignupField, string>>;

const INITIAL_ACTION_STATE: ActionState = {
  success: false,
  error: null,
  errorCode: null,
};

const EMPTY_VALUES: FormValues = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  storeName: '',
  storeSlug: '',
};

const FIELD_SCHEMAS = signupBusinessSchema.shape;

function validateSingleField(field: BusinessSignupField, value: string): string | null {
  const result = FIELD_SCHEMAS[field].safeParse(value);
  if (result.success) return null;
  return result.error.issues[0]?.message ?? null;
}

function GoogleSubmitButton({
  idleLabel,
  pendingLabel,
}: {
  idleLabel: string;
  pendingLabel: string;
}): React.JSX.Element {
  const { pending } = useFormStatus();
  return (
    <Button
      variant="outline"
      type="submit"
      disabled={pending}
      className="min-h-12 h-12 w-full cursor-pointer text-base font-medium focus-visible:ring-2 focus-visible:ring-ring"
    >
      {pending ? (
        <Loader2
          className="mr-2 size-4 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      ) : (
        <GoogleIcon className="mr-2 size-4" />
      )}
      {pending ? pendingLabel : idleLabel}
    </Button>
  );
}

export function SignupBusinessForm({
  className,
  notice,
  storeUrlOrigin = 'https://canaldigital.com',
  ...props
}: React.ComponentProps<'form'> & {
  notice?: string;
  storeUrlOrigin?: string;
}): React.JSX.Element {
  const t = useTranslations('Storefront.auth.business');
  const tErrors = useTranslations('Storefront.auth.errors');
  const [state, formAction, isPending] = useActionState(signupBusinessAction, INITIAL_ACTION_STATE);

  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [manualSlug, setManualSlug] = useState(false);
  const [slugExpanded, setSlugExpanded] = useState(false);
  const [clientErrors, setClientErrors] = useState<FieldErrorMap>({});
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const [dismissedServerFields, setDismissedServerFields] = useState<Set<BusinessSignupField>>(
    () => new Set(),
  );
  const bannerRef = useRef<HTMLDivElement>(null);

  const resolvedFieldError = (field: BusinessSignupField): string | undefined => {
    if (clientErrors[field]) return clientErrors[field];
    if (dismissedServerFields.has(field)) return undefined;
    return state.fieldErrors?.[field];
  };

  const bannerMessage = offlineError ?? state.error ?? notice ?? null;
  const showLoginRecovery = state.errorCode === 'EMAIL_ALREADY_REGISTERED' && !offlineError;

  useEffect((): void => {
    if (state.error && bannerRef.current) {
      bannerRef.current.focus();
    }
  }, [state]);

  const clearFieldError = (field: BusinessSignupField): void => {
    setOfflineError(null);
    setClientErrors((prev: FieldErrorMap): FieldErrorMap => {
      if (!prev[field]) return prev;
      const next: FieldErrorMap = { ...prev };
      delete next[field];
      return next;
    });
    setDismissedServerFields((prev: Set<BusinessSignupField>): Set<BusinessSignupField> => {
      if (prev.has(field)) return prev;
      const next = new Set(prev);
      next.add(field);
      return next;
    });
  };

  const updateField = (field: BusinessSignupField, value: string): void => {
    clearFieldError(field);
    setValues((prev: FormValues): FormValues => ({ ...prev, [field]: value }));
  };

  const handleStoreNameChange = (value: string): void => {
    clearFieldError('storeName');
    if (!manualSlug) {
      clearFieldError('storeSlug');
      const derived = normalizeStoreSlug(value);
      setValues((prev: FormValues): FormValues => ({
        ...prev,
        storeName: value,
        storeSlug: derived,
      }));
      return;
    }
    setValues((prev: FormValues): FormValues => ({ ...prev, storeName: value }));
  };

  const handleStoreSlugChange = (value: string): void => {
    setManualSlug(true);
    updateField('storeSlug', value);
  };

  const handleResetAutoSlug = (): void => {
    setManualSlug(false);
    clearFieldError('storeSlug');
    setValues((prev: FormValues): FormValues => ({
      ...prev,
      storeSlug: normalizeStoreSlug(prev.storeName),
    }));
  };

  const handleBlur = (field: BusinessSignupField): void => {
    const rawValue = values[field];
    // Validate only after the user enters something; avoid punishing tabbing through empty fields.
    if (rawValue.trim() === '') return;
    const errorKey = validateSingleField(field, rawValue);
    setClientErrors((prev: FieldErrorMap): FieldErrorMap => {
      if (!errorKey) {
        if (!prev[field]) return prev;
        const next: FieldErrorMap = { ...prev };
        delete next[field];
        return next;
      }
      return { ...prev, [field]: tErrors(errorKey) };
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      e.preventDefault();
      setOfflineError(t('offlineError'));
      return;
    }
    setOfflineError(null);
    setDismissedServerFields(new Set());

    const parsed = signupBusinessSchema.safeParse(values);
    if (!parsed.success) {
      e.preventDefault();
      const nextErrors: FieldErrorMap = {};
      let firstInvalidField: BusinessSignupField | null = null;
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && key in FIELD_SCHEMAS) {
          const field = key as BusinessSignupField;
          if (!nextErrors[field]) {
            nextErrors[field] = tErrors(issue.message);
            if (!firstInvalidField) firstInvalidField = field;
          }
        }
      }
      setClientErrors(nextErrors);
      if (nextErrors.storeSlug) {
        setSlugExpanded(true);
      }
      if (firstInvalidField) {
        const target = e.currentTarget.elements.namedItem(firstInvalidField);
        if (target instanceof HTMLElement) {
          requestAnimationFrame((): void => {
            target.focus();
          });
        }
      }
    }
  };

  const firstNameError = resolvedFieldError('firstName');
  const lastNameError = resolvedFieldError('lastName');
  const emailError = resolvedFieldError('email');
  const passwordError = resolvedFieldError('password');
  const storeNameError = resolvedFieldError('storeName');
  const storeSlugError = resolvedFieldError('storeSlug');

  return (
    <div className={cn('flex flex-col gap-5', className)}>
      <header className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground text-balance sm:text-[2rem] sm:leading-tight">
          {t('title')}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground text-pretty">
          {t('description')}
        </p>
      </header>

      {bannerMessage && (
        <Alert
          ref={bannerRef}
          tabIndex={-1}
          variant="destructive"
          role="alert"
          aria-live="polite"
          className="border-destructive/30 bg-destructive/5 outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
        >
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription className="flex flex-col gap-1.5">
            <span>{bannerMessage}</span>
            {showLoginRecovery && (
              <Link
                href="/login"
                className="inline-flex w-fit items-center font-medium text-destructive underline underline-offset-4 hover:opacity-80"
              >
                {t('errorGoToLogin')}
              </Link>
            )}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2">
        <form action={loginBusinessWithGoogleAction} className="w-full">
          <GoogleSubmitButton idleLabel={t('googleCta')} pendingLabel={t('googleConnecting')} />
        </form>
        <p className="text-xs leading-relaxed text-muted-foreground text-pretty">
          {t('googleNote')}
        </p>
      </div>

      <FieldSeparator>{t('orEmail')}</FieldSeparator>

      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5"
        {...props}
      >
        <FieldGroup className="gap-5">
          <section aria-labelledby="owner-section-heading" className="flex flex-col gap-3.5">
            <h2
              id="owner-section-heading"
              className="text-sm font-medium tracking-[-0.01em] text-foreground"
            >
              {t('ownerSection')}
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field data-invalid={firstNameError ? 'true' : undefined} className="gap-1.5">
                <FieldLabel htmlFor="firstName">{t('firstName')}</FieldLabel>
                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  {...PERSON_NAME_INPUT}
                  autoComplete="given-name"
                  required
                  disabled={isPending}
                  value={values.firstName}
                  placeholder={t('firstNamePlaceholder')}
                  enterKeyHint="next"
                  aria-invalid={firstNameError ? 'true' : 'false'}
                  aria-describedby={firstNameError ? 'firstName-error' : undefined}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                    updateField('firstName', e.target.value)
                  }
                  onBlur={(): void => handleBlur('firstName')}
                  className="h-12 text-base"
                />
                {firstNameError && <FieldError id="firstName-error">{firstNameError}</FieldError>}
              </Field>

              <Field data-invalid={lastNameError ? 'true' : undefined} className="gap-1.5">
                <FieldLabel htmlFor="lastName">{t('lastName')}</FieldLabel>
                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  {...PERSON_NAME_INPUT}
                  autoComplete="family-name"
                  required
                  disabled={isPending}
                  value={values.lastName}
                  placeholder={t('lastNamePlaceholder')}
                  enterKeyHint="next"
                  aria-invalid={lastNameError ? 'true' : 'false'}
                  aria-describedby={lastNameError ? 'lastName-error' : undefined}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                    updateField('lastName', e.target.value)
                  }
                  onBlur={(): void => handleBlur('lastName')}
                  className="h-12 text-base"
                />
                {lastNameError && <FieldError id="lastName-error">{lastNameError}</FieldError>}
              </Field>
            </div>

            <Field data-invalid={emailError ? 'true' : undefined} className="gap-1.5">
              <FieldLabel htmlFor="email">{t('email')}</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                maxLength={EMAIL_INPUT.maxLength}
                required
                disabled={isPending}
                value={values.email}
                placeholder={t('emailPlaceholder')}
                enterKeyHint="next"
                aria-invalid={emailError ? 'true' : 'false'}
                aria-describedby={emailError ? 'email-error' : undefined}
                onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                  updateField('email', e.target.value)
                }
                onBlur={(): void => handleBlur('email')}
                className="h-12 text-base"
              />
              {emailError && <FieldError id="email-error">{emailError}</FieldError>}
            </Field>

            <PasswordField
              id="password"
              name="password"
              label={t('password')}
              hint={t('passwordHint')}
              placeholder={t('passwordPlaceholder')}
              showLabel={t('showPassword')}
              hideLabel={t('hidePassword')}
              value={values.password}
              error={passwordError}
              disabled={isPending}
              enterKeyHint="next"
              onChange={(val: string): void => updateField('password', val)}
              onBlur={(): void => handleBlur('password')}
            />
          </section>

          <section aria-labelledby="store-section-heading" className="flex flex-col gap-3.5 pt-1">
            <h2
              id="store-section-heading"
              className="text-sm font-medium tracking-[-0.01em] text-foreground"
            >
              {t('storeSection')}
            </h2>

            <StoreSlugField
              storeName={values.storeName}
              storeSlug={values.storeSlug}
              manualSlug={manualSlug}
              slugExpanded={slugExpanded}
              storeUrlOrigin={storeUrlOrigin}
              storeNameError={storeNameError}
              storeSlugError={storeSlugError}
              disabled={isPending}
              labels={{
                storeName: t('storeName'),
                storeNamePlaceholder: t('storeNamePlaceholder'),
                storeSlug: t('storeSlug'),
                storeSlugPlaceholder: t('storeSlugPlaceholder'),
                storeSlugEdit: t('storeSlugEdit'),
                storeSlugDone: t('storeSlugDone'),
                storeSlugAutoReset: t('storeSlugAutoReset'),
                storeSlugValid: t('storeSlugValid'),
                storeSlugPreviewLabel: t('storeSlugPreviewLabel'),
                storeSlugExample: t('storeSlugExample'),
              }}
              onStoreNameChange={handleStoreNameChange}
              onStoreNameBlur={(): void => handleBlur('storeName')}
              onStoreSlugChange={handleStoreSlugChange}
              onStoreSlugBlur={(): void => handleBlur('storeSlug')}
              onResetAutoSlug={handleResetAutoSlug}
              onToggleSlugExpanded={(): void => setSlugExpanded((prev: boolean): boolean => !prev)}
            />
          </section>

          <Button
            type="submit"
            disabled={isPending}
            className="min-h-12 h-12 w-full cursor-pointer text-base font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {isPending && (
              <Loader2
                className="mr-2 size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            {isPending ? t('submitting') : t('submit')}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {t('existingAccount')}{' '}
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t('loginAction')}
        </Link>
      </p>
    </div>
  );
}
