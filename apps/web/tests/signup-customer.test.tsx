import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailAlreadyRegisteredException } from '@canaldigital/packages/core';
import es from '@/messages/es.json';
import en from '@/messages/en.json';
import { signupCustomerAction } from '@/features/iam/actions/signup.actions';
import { SignupCustomerForm } from '@/features/iam/ui/components/signup-customer-form';

const mocks = vi.hoisted(() => ({
  signUp: vi.fn(),
  limit: vi.fn(),
  redirect: vi.fn(),
  getUser: vi.fn(),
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
  getRegisterGlobalIdentityUseCase: async (): Promise<object> => ({ execute: mocks.signUp }),
  getOnboardTenantUseCase: async (): Promise<object> => ({ execute: vi.fn() }),
}));
vi.mock('@/lib/supabase/server', (): object => ({
  createClient: async (): Promise<object> => ({
    auth: { getUser: mocks.getUser },
  }),
}));
vi.mock('@/features/iam/actions/login.actions', (): object => ({
  loginWithGoogleAction: vi.fn(),
}));

function renderSignup(locale: 'es' | 'en', redirectTo?: string): string {
  return renderToStaticMarkup(
    <NextIntlClientProvider
      locale={locale}
      timeZone="America/Guayaquil"
      messages={locale === 'es' ? es : en}
    >
      <SignupCustomerForm redirectTo={redirectTo} />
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
  mocks.signUp.mockResolvedValue(crypto.randomUUID());
  mocks.getUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
});

describe('SignupCustomerForm presentation', (): void => {
  it('renders left-aligned Spanish signup with Google above the email form, password toggle, hint, and preserved redirectTo', (): void => {
    const html = renderSignup('es', '/store/mi-tienda');

    expect(html).toContain(es.Storefront.auth.signupTitle);
    expect(html).toContain(es.Storefront.auth.passwordHintShort);
    expect(html).toContain(es.Storefront.auth.buyerConsentNote);
    expect(html).toContain('autoComplete="new-password"');
    expect(html).toContain(`aria-label="${es.Storefront.auth.showPassword}"`);
    expect(html).toContain('aria-busy="false"');
    expect(html).toContain(es.Storefront.auth.business.orEmail);
    expect(html.indexOf(es.Storefront.auth.google)).toBeLessThan(html.indexOf('id="email"'));
    expect(html).toContain('value="/store/mi-tienda"');
    expect(html).toContain('href="/login?redirectTo=%2Fstore%2Fmi-tienda"');
    expect(html).toContain('href="/signup/business"');
  });

  it('renders localized English signup copy', (): void => {
    const html = renderSignup('en');

    expect(html).toContain(en.Storefront.auth.signupTitle);
    expect(html).toContain(en.Storefront.auth.passwordHintShort);
    expect(html).toContain(en.Storefront.auth.buyerConsentNote);
  });
});

describe('signupCustomerAction', (): void => {
  const initial = { success: false, error: null };

  it('returns fieldErrors when email or password is invalid', async (): Promise<void> => {
    const result = await signupCustomerAction(initial, formData({ email: 'bad', password: '123' }));

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('INVALID_INPUT');
    expect(result.fieldErrors?.email).toBe('email');
    expect(result.fieldErrors?.password).toBe('passwordLength');
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it('maps EmailAlreadyRegisteredException to localized recovery state', async (): Promise<void> => {
    mocks.signUp.mockRejectedValue(new EmailAlreadyRegisteredException());

    const result = await signupCustomerAction(
      initial,
      formData({ email: 'buyer@example.com', password: 'secret-password' }),
    );

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('EMAIL_ALREADY_REGISTERED');
    expect(result.error).toBe('emailAlreadyRegistered');
    expect(result.fieldErrors?.email).toBe('emailAlreadyRegistered');
  });
});
