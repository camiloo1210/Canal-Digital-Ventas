import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApplicationException, EmailAlreadyRegisteredException } from '@canaldigital/packages/core';
import es from '@/messages/es.json';
import en from '@/messages/en.json';
import { signupBusinessAction } from '@/features/iam/actions/signup.actions';
import { SignupBusinessForm } from '@/features/iam/ui/components/signup-business-form';
import {
  isValidStoreSlug,
  normalizeStoreSlug,
} from '@/features/iam/ui/components/store-slug-field';
import { resolvePublicStoreOrigin } from '@/features/iam/utils/store-url-origin';

const mocks = vi.hoisted(() => ({
  signUp: vi.fn(),
  onboard: vi.fn(),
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
  getRegisterGlobalIdentityUseCase: async (): Promise<object> => ({ execute: mocks.signUp }),
  getOnboardTenantUseCase: async (): Promise<object> => ({ execute: mocks.onboard }),
}));
vi.mock('@/features/iam/actions/login.actions', (): object => ({
  loginBusinessWithGoogleAction: vi.fn(),
}));

function renderForm(
  locale: 'es' | 'en',
  props?: { notice?: string; storeUrlOrigin?: string },
): string {
  return renderToStaticMarkup(
    <NextIntlClientProvider
      locale={locale}
      timeZone="America/Guayaquil"
      messages={locale === 'es' ? es : en}
    >
      <SignupBusinessForm {...props} />
    </NextIntlClientProvider>,
  );
}

function formData(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.append(key, value);
  return data;
}

const VALID_PAYLOAD = {
  firstName: 'Camila',
  lastName: 'Mendoza',
  email: 'camila@distribuidora-andes.com',
  password: 'clave-segura-1',
  storeName: 'Distribuidora Andes',
  storeSlug: 'distribuidora-andes',
};

beforeEach((): void => {
  vi.clearAllMocks();
  mocks.limit.mockResolvedValue(null);
  mocks.signUp.mockResolvedValue(crypto.randomUUID());
  mocks.onboard.mockResolvedValue(undefined);
});

describe('store slug helpers', (): void => {
  it('normalizes accents, spaces, and punctuation into valid URL slugs', (): void => {
    expect(normalizeStoreSlug('Cafetería Los Andes & Cía.')).toBe('cafeteria-los-andes-cia');
    expect(normalizeStoreSlug('  ---Mi Tienda 24/7---  ')).toBe('mi-tienda-24-7');
    expect(normalizeStoreSlug('a'.repeat(80))).toHaveLength(50);
  });

  it('validates slug format against server constraints', (): void => {
    expect(isValidStoreSlug('distribuidora-andes')).toBe(true);
    expect(isValidStoreSlug('ab')).toBe(false);
    expect(isValidStoreSlug('mi--tienda')).toBe(false);
    expect(isValidStoreSlug('Mi-Tienda')).toBe(false);
  });

  it('hides local development hosts and preserves public production hosts', (): void => {
    expect(resolvePublicStoreOrigin('localhost:3000', 'http')).toBe('https://canaldigital.com');
    expect(resolvePublicStoreOrigin('127.0.0.1:3000', 'http')).toBe('https://canaldigital.com');
    expect(resolvePublicStoreOrigin(null, null)).toBe('https://canaldigital.com');
    expect(resolvePublicStoreOrigin('canal-digital-ventas.kirokusolutions.com', 'https')).toBe(
      'https://canal-digital-ventas.kirokusolutions.com',
    );
  });
});

describe('SignupBusinessForm presentation', (): void => {
  it('places Google OAuth above the email form and uses progressive disclosure for slug', (): void => {
    const html = renderForm('es', {
      storeUrlOrigin: 'https://canal-digital-ventas.kirokusolutions.com',
    });

    expect(html).toContain(es.Storefront.auth.business.title);
    expect(html).toContain(es.Storefront.auth.business.googleNote);
    expect(html.indexOf(es.Storefront.auth.business.googleCta)).toBeLessThan(
      html.indexOf('id="firstName"'),
    );
    expect(html).toContain(es.Storefront.auth.business.storeSlugEdit);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('canal-digital-ventas.kirokusolutions.com/store/');
    expect(html).toContain(`aria-label="${es.Storefront.auth.business.showPassword}"`);
    expect(html).toContain('tabular-nums');
    expect(html).not.toContain('font-mono');
    expect(html).not.toContain('localhost:3000');
    expect(html).not.toContain('{slug}');
    expect(html).not.toContain('John');
    expect(html).not.toContain('Acme Corp');
  });

  it('renders localized English UI and accessible alert notice', (): void => {
    const html = renderForm('en', { notice: 'Too many attempts' });

    expect(html).toContain(en.Storefront.auth.business.title);
    expect(html).toContain('role="alert"');
    expect(html).toContain('Too many attempts');
  });
});

describe('signupBusinessAction', (): void => {
  const initial = { success: false, error: null };

  it('returns fieldErrors and preserves non-secret values on validation failure', async (): Promise<void> => {
    const result = await signupBusinessAction(
      initial,
      formData({ ...VALID_PAYLOAD, email: 'invalid-email', storeSlug: 'ab' }),
    );

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('INVALID_INPUT');
    expect(result.fieldErrors?.email).toBe('email');
    expect(result.fieldErrors?.storeSlug).toBe('storeSlugInvalid');
    expect(result.values).toEqual({
      firstName: VALID_PAYLOAD.firstName,
      lastName: VALID_PAYLOAD.lastName,
      email: 'invalid-email',
      storeName: VALID_PAYLOAD.storeName,
      storeSlug: 'ab',
    });
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it('maps EmailAlreadyRegisteredException to a localized recovery state', async (): Promise<void> => {
    mocks.signUp.mockRejectedValue(new EmailAlreadyRegisteredException());

    const result = await signupBusinessAction(initial, formData(VALID_PAYLOAD));

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('EMAIL_ALREADY_REGISTERED');
    expect(result.error).toBe('emailAlreadyRegistered');
    expect(result.fieldErrors?.email).toBe('emailAlreadyRegistered');
    expect(result.values?.email).toBe(VALID_PAYLOAD.email);
  });

  it('masks raw vendor ApplicationException messages from the client', async (): Promise<void> => {
    const spy = vi.spyOn(console, 'error').mockImplementation((): void => undefined);
    class RawGatewayError extends ApplicationException {
      constructor() {
        super('Supabase auth failed: internal vendor details');
      }
    }
    mocks.signUp.mockRejectedValue(new RawGatewayError());

    const result = await signupBusinessAction(initial, formData(VALID_PAYLOAD));

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe('UNEXPECTED');
    expect(result.error).toBe('registration');
    expect(result.error).not.toContain('Supabase');
    spy.mockRestore();
  });
});
