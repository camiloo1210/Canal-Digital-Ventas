'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import {
  loginWithEmailAction,
  loginWithGoogleAction,
  type ActionState,
  type LoginField,
} from '@/features/iam/actions/login.actions';
import { buyerAuthHref, safeAuthReturnPath } from '@/features/iam/utils/auth-return-path';
import { EMAIL_INPUT } from '@/lib/input-attributes';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { GoogleIcon } from '@/features/iam/ui/components/google-icon';
import { PasswordField } from '@/features/iam/ui/components/password-field';
import { cn } from '@/lib/utils';

type FieldErrorMap = Partial<Record<LoginField, string>>;

const INITIAL_ACTION_STATE: ActionState = {
  success: false,
  error: null,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STAFF_IDENTIFIER_PATTERN =
  /^[a-z0-9]+(?:[.-][a-z0-9]+)*@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export function isValidLoginIdentifier(raw: string): boolean {
  const value = raw.trim();
  if (value.length === 0 || value.length > EMAIL_INPUT.maxLength) return false;
  return EMAIL_PATTERN.test(value) || STAFF_IDENTIFIER_PATTERN.test(value);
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

export function LoginForm({
  className,
  message,
  messageTone = 'status',
  redirectTo,
  ...props
}: React.ComponentProps<'form'> & {
  message?: string;
  messageTone?: 'status' | 'error';
  redirectTo?: string;
}): React.JSX.Element {
  const t = useTranslations('Storefront.auth');
  const tErrors = useTranslations('Storefront.auth.errors');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [clientErrors, setClientErrors] = useState<FieldErrorMap>({});
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const [dismissedServerFields, setDismissedServerFields] = useState<Set<LoginField>>(
    () => new Set(),
  );

  const bannerRef = useRef<HTMLDivElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const [state, formAction, isPending] = useActionState(
    async (prevState: ActionState, formData: FormData): Promise<ActionState> => {
      const result = await loginWithEmailAction(prevState, formData);
      if (result.error) {
        setPassword('');
      }
      return result;
    },
    INITIAL_ACTION_STATE,
  );

  const resolvedFieldError = (field: LoginField): string | undefined => {
    if (clientErrors[field]) return clientErrors[field];
    if (dismissedServerFields.has(field)) return undefined;
    return state.fieldErrors?.[field];
  };

  const errorBanner =
    offlineError ?? state.error ?? (messageTone === 'error' ? (message ?? null) : null);
  const statusBanner =
    !errorBanner && (state.success || (messageTone === 'status' && message))
      ? state.success
        ? t('success')
        : message
      : null;

  useEffect((): void => {
    if (state.error && bannerRef.current) {
      bannerRef.current.focus();
    }
  }, [state]);

  const clearFieldError = (field: LoginField): void => {
    setOfflineError(null);
    setClientErrors((prev: FieldErrorMap): FieldErrorMap => {
      if (!prev[field]) return prev;
      const next: FieldErrorMap = { ...prev };
      delete next[field];
      return next;
    });
    setDismissedServerFields((prev: Set<LoginField>): Set<LoginField> => {
      if (prev.has(field)) return prev;
      const next = new Set(prev);
      next.add(field);
      return next;
    });
  };

  const handleEmailBlur = (): void => {
    if (email.trim() === '') return;
    if (!isValidLoginIdentifier(email)) {
      setClientErrors((prev: FieldErrorMap): FieldErrorMap => ({
        ...prev,
        email: tErrors('email'),
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      e.preventDefault();
      setOfflineError(t('offlineDescription'));
      return;
    }
    setOfflineError(null);
    setDismissedServerFields(new Set());

    const nextErrors: FieldErrorMap = {};
    if (!isValidLoginIdentifier(email)) {
      nextErrors.email = tErrors('email');
    }
    if (password.length === 0) {
      nextErrors.password = tErrors('passwordRequired');
    }
    if (nextErrors.email || nextErrors.password) {
      e.preventDefault();
      setClientErrors(nextErrors);
      const firstField: LoginField = nextErrors.email ? 'email' : 'password';
      const target = e.currentTarget.elements.namedItem(firstField);
      if (target instanceof HTMLElement) {
        target.focus();
      }
    }
  };

  const emailError = resolvedFieldError('email');
  const passwordError = resolvedFieldError('password');
  const safeRedirect = redirectTo ? safeAuthReturnPath(redirectTo) : '';

  return (
    <div className={cn('flex flex-col text-left', className)}>
      <header className="mb-7 flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground text-balance sm:text-[2rem] sm:leading-tight">
          {t('loginTitle')}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground text-pretty">
          {t('loginDescription')}
        </p>
      </header>

      {statusBanner && (
        <Alert role="status" className="mb-5 border-border/80 bg-muted/40">
          <CheckCircle2 className="size-4 text-foreground" aria-hidden="true" />
          <AlertDescription className="text-foreground">{statusBanner}</AlertDescription>
        </Alert>
      )}

      <form action={loginWithGoogleAction} className="w-full">
        <input type="hidden" name="redirectTo" value={safeRedirect} />
        <GoogleSubmitButton idleLabel={t('google')} pendingLabel={t('googleConnecting')} />
      </form>

      <FieldSeparator className="my-5">{t('orEmailLogin')}</FieldSeparator>

      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5"
        {...props}
      >
        <input type="hidden" name="redirectTo" value={safeRedirect} />

        <FieldGroup className="gap-4">
          <Field data-invalid={emailError ? 'true' : undefined} className="gap-1.5">
            <FieldLabel htmlFor="email">{t('loginIdentifier')}</FieldLabel>
            <Input
              id="email"
              name="email"
              type="text"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={EMAIL_INPUT.maxLength}
              required
              disabled={isPending}
              value={email}
              placeholder={t('loginIdentifierPlaceholder')}
              enterKeyHint="next"
              aria-invalid={emailError ? 'true' : 'false'}
              aria-describedby={emailError ? 'email-error' : undefined}
              onChange={(e: React.ChangeEvent<HTMLInputElement>): void => {
                clearFieldError('email');
                setEmail(e.target.value);
              }}
              onBlur={handleEmailBlur}
              className="h-12 text-base"
            />
            {emailError && <FieldError id="email-error">{emailError}</FieldError>}
          </Field>

          <PasswordField
            id="password"
            name="password"
            mode="current"
            label={t('password')}
            placeholder={t('passwordPlaceholder')}
            showLabel={t('showPassword')}
            hideLabel={t('hidePassword')}
            value={password}
            error={passwordError}
            disabled={isPending}
            enterKeyHint="done"
            inputRef={passwordInputRef}
            labelAction={
              <Link
                href="/forgot-password"
                className="inline-flex min-h-8 items-center rounded text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t('forgotPassword')}
              </Link>
            }
            onChange={(val: string): void => {
              clearFieldError('password');
              setPassword(val);
            }}
            onBlur={(): void => undefined}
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
              <AlertDescription>{errorBanner}</AlertDescription>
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
            {isPending ? t('loggingIn') : t('login')}
          </Button>
        </FieldGroup>
      </form>

      <div className="mt-7 flex flex-col gap-2.5 border-t border-zinc-200/70 pt-6 text-[15px] text-muted-foreground dark:border-border/70">
        <p className="py-1">
          {t('noAccount')}{' '}
          <Link
            href={buyerAuthHref('/signup', redirectTo)}
            className="inline-flex items-center py-1 font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('registerAction')}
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
