import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InvalidCredentialsException } from '@canaldigital/packages/core';
import es from '@/messages/es.json';
import en from '@/messages/en.json';
import { loginWithEmailAction } from '@/features/iam/actions/login.actions';
import { LoginForm, isValidLoginIdentifier } from '@/features/iam/ui/components/login-form';

const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  limit: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock('server-only', (): object => ({}));
vi.mock('next-intl/server', (): object => ({
  getTranslations:
    async (): Promise<(key: string) => string> =>
    (key: string): string =>
      key,
}));
vi.mock('next/navigation', (): object => ({
  redirect: (path: string): never => {
    mocks.redirect(path);
    throw new Error('NEXT_REDIRECT');
  },
}));
vi.mock('@/lib/security/authentication-rate-limit', (): object => ({
  authenticationLimitMessage: mocks.limit,
}));
vi.mock('@/features/iam/di/iam.di', (): object => ({
  getSignInWithEmailUseCase: async (): Promise<object> => ({ execute: mocks.signIn }),
  getGetOAuthSignInUrlUseCase: async (): Promise<object> => ({ execute: vi.fn() }),
}));

function renderLogin(
  locale: 'es' | 'en',
  props?: { message?: string; messageTone?: 'status' | 'error'; redirectTo?: string },
): string {
  return renderToStaticMarkup(
    <NextIntlClientProvider
      locale={locale}
      timeZone="America/Guayaquil"
      messages={locale === 'es' ? es : en}
    >
      <LoginForm {...props} />
    </NextIntlClientProvider>,
  );
}

function formData(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.append(key, value);
  return data;
}

beforeEach((): void => {
  vi.clearAllMocks();
  mocks.limit.mockResolvedValue(null);
  mocks.signIn.mockResolvedValue(undefined);
});

describe('isValidLoginIdentifier', (): void => {
  it('accepts both regular emails and store staff identifiers', (): void => {
    expect(isValidLoginIdentifier('camila@empresa.com')).toBe(true);
    expect(isValidLoginIdentifier('vendedor@mi-tienda')).toBe(true);
    expect(isValidLoginIdentifier('ana.ventas@distribuidora-2')).toBe(true);
    expect(isValidLoginIdentifier('sin-arroba')).toBe(false);
    expect(isValidLoginIdentifier('   ')).toBe(false);
  });
});

describe('LoginForm presentation', (): void => {
  it('renders left-aligned Spanish login with Google OAuth above the email form, forgot-password link, and password toggle', (): void => {
    const html = renderLogin('es');

    expect(html).toContain(es.Storefront.auth.loginTitle);
    expect(html).toContain('href="/forgot-password"');
    expect(html).toContain(es.Storefront.auth.forgotPassword);
    expect(html).toContain('autoComplete="username"');
    expect(html).toContain('autoComplete="current-password"');
    expect(html).toContain('type="button"');
    expect(html).toContain(`aria-label="${es.Storefront.auth.showPassword}"`);
    expect(html).toContain('aria-busy="false"');
    expect(html).toContain(es.Storefront.auth.google);
    expect(html).toContain(es.Storefront.auth.orEmailLogin);
    expect(html.indexOf(es.Storefront.auth.google)).toBeLessThan(html.indexOf('id="email"'));
    expect(html).toContain(es.Storefront.auth.sellerPrompt);
    expect(html).toContain(es.Storefront.auth.openStoreAction);
    expect(html).toContain('href="/signup/business"');
  });

  it('renders localized English login and places destructive alert directly above the email submit button', (): void => {
    const html = renderLogin('en', { message: 'OAuth failed', messageTone: 'error' });

    expect(html).toContain(en.Storefront.auth.loginTitle);
    expect(html).toContain('role="alert"');
    expect(html).toContain('OAuth failed');
    expect(html.indexOf('OAuth failed')).toBeGreaterThan(html.indexOf('id="password"'));
    expect(html.indexOf('OAuth failed')).toBeLessThan(html.lastIndexOf('type="submit"'));
  });
});

describe('loginWithEmailAction', (): void => {
  const initial = { success: false, error: null };

  it('preserves submitted email and returns localized credentials error on invalid login', async (): Promise<void> => {
    mocks.signIn.mockRejectedValue(new InvalidCredentialsException());

    const result = await loginWithEmailAction(
      initial,
      formData({ email: 'camila@empresa.com', password: 'wrong' }),
    );

    expect(result.success).toBe(false);
    expect(result.error).toBe('credentials');
    expect(result.email).toBe('camila@empresa.com');
  });

  it('returns fieldErrors and preserves email on invalid input', async (): Promise<void> => {
    const result = await loginWithEmailAction(
      initial,
      formData({ email: 'not-valid', password: '' }),
    );

    expect(result.success).toBe(false);
    expect(result.fieldErrors?.email).toBe('email');
    expect(result.fieldErrors?.password).toBe('passwordRequired');
    expect(result.email).toBe('not-valid');
    expect(mocks.signIn).not.toHaveBeenCalled();
  });
});
