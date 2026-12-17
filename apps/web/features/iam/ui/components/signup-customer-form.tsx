'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AlertCircle, Loader2 } from 'lucide-react';
import { signupCustomerAction, type ActionState } from '@/features/iam/actions/signup.actions';
import { loginWithGoogleAction } from '@/features/iam/actions/login.actions';
import { customerSignupSchema } from '@/features/iam/schemas/auth.schema';
import { buyerAuthHref, safeAuthReturnPath } from '@/features/iam/utils/auth-return-path';
import { EMAIL_INPUT } from '@/lib/input-attributes';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { GoogleIcon } from '@/features/iam/ui/components/google-icon';
import { PasswordField } from '@/features/iam/ui/components/password-field';
import { cn } from '@/lib/utils';

type CustomerSignupField = 'email' | 'password';
type FieldErrorMap = Partial<Record<CustomerSignupField, string>>;

const INITIAL_ACTION_STATE: ActionState = {
  success: false,
  error: null,
  errorCode: null,
};

const FIELD_SCHEMAS = customerSignupSchema.shape;

function validateCustomerField(field: CustomerSignupField, value: string): string | null {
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
      aria-busy={pending}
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

export function SignupCustomerForm({
  className,
  redirectTo = '/',
  ...props
}: React.ComponentProps<'form'> & { redirectTo?: string }): React.JSX.Element {
  const t = useTranslations('Storefront.auth');
  const tErrors = useTranslations('Storefront.auth.errors');
  const tBusiness = useTranslations('Storefront.auth.business');

  const [state, formAction, isPending] = useActionState(signupCustomerAction, INITIAL_ACTION_STATE);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [clientErrors, setClientErrors] = useState<FieldErrorMap>({});
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const [dismissedServerFields, setDismissedServerFields] = useState<Set<CustomerSignupField>>(
    () => new Set(),
  );
  const bannerRef = useRef<HTMLDivElement>(null);

  const resolvedFieldError = (field: CustomerSignupField): string | undefined => {
    if (clientErrors[field]) return clientErrors[field];
    if (dismissedServerFields.has(field)) return undefined;
    return state.fieldErrors?.[field];
  };

  const errorBanner = offlineError ?? state.error ?? null;
  const showLoginRecovery = state.errorCode === 'EMAIL_ALREADY_REGISTERED' && !offlineError;
  const safeRedirect = safeAuthReturnPath(redirectTo);
  const loginHref = buyerAuthHref('/login', safeRedirect);

  useEffect((): void => {
    if (state.error && bannerRef.current) {
      bannerRef.current.focus();
    }
  }, [state]);

  const clearFieldError = (field: CustomerSignupField): void => {
    setOfflineError(null);
    setClientErrors((prev: FieldErrorMap): FieldErrorMap => {
      if (!prev[field]) return prev;
      const next: FieldErrorMap = { ...prev };
      delete next[field];
      return next;
    });
    setDismissedServerFields((prev: Set<CustomerSignupField>): Set<CustomerSignupField> => {
      if (prev.has(field)) return prev;
      const next = new Set(prev);
      next.add(field);
      return next;
    });
  };

  const handleBlur = (field: CustomerSignupField): void => {
    const rawValue = field === 'email' ? email : password;
    if (rawValue.trim() === '') return;
    const errorKey = validateCustomerField(field, rawValue);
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
      setOfflineError(tBusiness('offlineError'));
      return;
    }
    setOfflineError(null);
    setDismissedServerFields(new Set());

    const parsed = customerSignupSchema.safeParse({ email, password });
    if (!parsed.success) {
      e.preventDefault();
      const nextErrors: FieldErrorMap = {};
      let firstInvalidField: CustomerSignupField | null = null;
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'email' || key === 'password') {
          if (!nextErrors[key]) {
            nextErrors[key] = tErrors(issue.message);
            if (!firstInvalidField) firstInvalidField = key;
          }
        }
      }
      setClientErrors(nextErrors);
      if (firstInvalidField) {
        const target = e.currentTarget.elements.namedItem(firstInvalidField);
        if (target instanceof HTMLElement) target.focus();
      }
    }
  };

  const emailError = resolvedFieldError('email');
  const passwordError = resolvedFieldError('password');

  return (
    <div className={cn('flex flex-col text-left', className)}>
      <header className="mb-7 flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground text-balance sm:text-[2rem] sm:leading-tight">
          {t('signupTitle')}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground text-pretty">
          {t('signupDescription')}
        </p>
      </header>

      <form action={loginWithGoogleAction} className="w-full">
        <input type="hidden" name="redirectTo" value={safeRedirect} />
        <GoogleSubmitButton idleLabel={t('google')} pendingLabel={t('googleConnecting')} />
      </form>

      <FieldSeparator className="my-5">{tBusiness('orEmail')}</FieldSeparator>

      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4"
        {...props}
      >
        <input type="hidden" name="redirectTo" value={safeRedirect} />

        <FieldGroup className="gap-4">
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
              value={email}
              placeholder={t('emailPlaceholder')}
              enterKeyHint="next"
              aria-invalid={emailError ? 'true' : 'false'}
              aria-describedby={emailError ? 'email-error' : undefined}
              onChange={(e: React.ChangeEvent<HTMLInputElement>): void => {
                clearFieldError('email');
                setEmail(e.target.value);
              }}
              onBlur={(): void => handleBlur('email')}
              className="h-12 text-base"
            />
            {emailError && <FieldError id="email-error">{emailError}</FieldError>}
          </Field>

          <PasswordField
            id="password"
            name="password"
            mode="new"
            label={t('password')}
            hint={t('passwordHintShort')}
            placeholder={tBusiness('passwordPlaceholder')}
            showLabel={t('showPassword')}
            hideLabel={t('hidePassword')}
            value={password}
            error={passwordError}
            disabled={isPending}
            enterKeyHint="done"
            onChange={(val: string): void => {
              clearFieldError('password');
              setPassword(val);
            }}
            onBlur={(): void => handleBlur('password')}
          />

          {errorBanner && (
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
                <span>{errorBanner}</span>
                {showLoginRecovery && (
                  <Link
                    href={loginHref}
                    className="inline-flex w-fit items-center font-medium text-destructive underline underline-offset-4 hover:opacity-80"
                  >
                    {tBusiness('errorGoToLogin')}
                  </Link>
                )}
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={isPending}
            aria-busy={isPending}
            className="mt-1 min-h-12 h-12 w-full cursor-pointer text-base font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {isPending && (
              <Loader2
                className="mr-2 size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            {isPending ? t('creatingAccount') : t('createAccount')}
          </Button>
        </FieldGroup>

        <p className="text-xs leading-relaxed text-muted-foreground text-pretty">
          {t('buyerConsentNote')}
        </p>
      </form>

      <div className="mt-7 flex flex-col gap-2.5 border-t border-zinc-200/70 pt-6 text-[15px] text-muted-foreground dark:border-border/70">
        <p className="py-1">
          {t('existingAccount')}{' '}
          <Link
            href={loginHref}
            className="inline-flex items-center py-1 font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('login')}
          </Link>
        </p>

        <p className="py-1">
          {t('sellerPrompt')}{' '}
          <Link
            href="/signup/business"
            className="inline-flex items-center py-1 font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('openStoreAction')}
          </Link>
        </p>
      </div>
    </div>
  );
}
