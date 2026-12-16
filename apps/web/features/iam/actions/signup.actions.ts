'use server';

import { getTranslations } from 'next-intl/server';
import { authenticationLimitMessage } from '@/lib/security/authentication-rate-limit';
import { redirect } from 'next/navigation';
import {
  getRegisterGlobalIdentityUseCase,
  getOnboardTenantUseCase,
} from '@/features/iam/di/iam.di';
import {
  DomainException,
  ApplicationException,
  EmailAlreadyRegisteredException,
} from '@canaldigital/packages/core';
import { buyerAuthHref, safeAuthReturnPath } from '@/features/iam/utils/auth-return-path';
import { createClient } from '@/lib/supabase/server';
import { customerSignupSchema, signupBusinessSchema } from '@/features/iam/schemas/auth.schema';
import { ONBOARDING_BASE_CURRENCY } from '@/features/iam/constants';

export type BusinessSignupField =
  'firstName' | 'lastName' | 'email' | 'password' | 'storeName' | 'storeSlug';

export type BusinessSignupValues = {
  firstName: string;
  lastName: string;
  email: string;
  storeName: string;
  storeSlug: string;
};

export type BusinessSignupErrorCode =
  'RATE_LIMITED' | 'INVALID_INPUT' | 'EMAIL_ALREADY_REGISTERED' | 'UNEXPECTED';

export type ActionState = {
  success: boolean;
  error: string | null;
  errorCode?: BusinessSignupErrorCode | null;
  fieldErrors?: Partial<Record<BusinessSignupField, string>>;
  values?: BusinessSignupValues;
};

const BUSINESS_FIELDS: ReadonlySet<string> = new Set<BusinessSignupField>([
  'firstName',
  'lastName',
  'email',
  'password',
  'storeName',
  'storeSlug',
]);

function readStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

function extractBusinessValues(formData: FormData): BusinessSignupValues {
  return {
    firstName: readStringField(formData, 'firstName'),
    lastName: readStringField(formData, 'lastName'),
    email: readStringField(formData, 'email'),
    storeName: readStringField(formData, 'storeName'),
    storeSlug: readStringField(formData, 'storeSlug'),
  };
}

export async function signupBusinessAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const values = extractBusinessValues(formData);
  const limitMessage = await authenticationLimitMessage();
  if (limitMessage) {
    return { success: false, error: limitMessage, errorCode: 'RATE_LIMITED', values };
  }
  const t = await getTranslations('Storefront.auth.errors');
  const data = Object.fromEntries(formData.entries());
  const validatedFields = signupBusinessSchema.safeParse(data);

  if (!validatedFields.success) {
    const fieldErrors: Partial<Record<BusinessSignupField, string>> = {};
    for (const issue of validatedFields.error.issues) {
      const pathKey = issue.path[0];
      if (typeof pathKey === 'string' && BUSINESS_FIELDS.has(pathKey)) {
        const field = pathKey as BusinessSignupField;
        if (!fieldErrors[field]) {
          fieldErrors[field] = t(issue.message);
        }
      }
    }
    return {
      success: false,
      error: t(validatedFields.error.issues[0]?.message ?? 'email'),
      errorCode: 'INVALID_INPUT',
      fieldErrors,
      values,
    };
  }

  let currentUserId: string;

  // 1. Create Global Identity (Supabase Auth User)
  try {
    const registerUseCase = await getRegisterGlobalIdentityUseCase();
    currentUserId = await registerUseCase.execute({
      email: validatedFields.data.email,
      password: validatedFields.data.password,
    });
  } catch (error: unknown) {
    if (error instanceof EmailAlreadyRegisteredException) {
      const message = t('emailAlreadyRegistered');
      return {
        success: false,
        error: message,
        errorCode: 'EMAIL_ALREADY_REGISTERED',
        fieldErrors: { email: message },
        values,
      };
    }
    if (error instanceof DomainException || error instanceof ApplicationException) {
      console.error('Business signup domain/application error:', error.name, error.message);
    } else {
      console.error('Unexpected auth error:', error);
    }
    return {
      success: false,
      error: t('registration'),
      errorCode: 'UNEXPECTED',
      values,
    };
  }

  let onboardingError: string | null = null;

  // 2. Onboard Tenant (Create Business Store & Membership)
  try {
    const onboardUseCase = await getOnboardTenantUseCase();
    const tenantId = crypto.randomUUID();
    const idempotencyKey = crypto.randomUUID(); // Idempotency key for atomic onboarding

    await onboardUseCase.execute(
      {
        tenantId,
        name: validatedFields.data.storeName,
        slug: validatedFields.data.storeSlug,
        contactEmail: validatedFields.data.email,
        userEmail: validatedFields.data.email,
        firstName: validatedFields.data.firstName,
        lastName: validatedFields.data.lastName,
        baseCurrency: ONBOARDING_BASE_CURRENCY,
      },
      currentUserId,
      idempotencyKey,
    );
  } catch (error: unknown) {
    // Distributed Transaction Failure:
    // The user was created, but tenant creation failed (e.g., Slug already in use).
    // The user is effectively logged in but without a tenant context.
    // We redirect them to the universal /onboarding page to fix the issue.
    console.error('Business signup onboarding error:', error);
    onboardingError = 'store_setup_failed';
  }

  if (onboardingError) {
    redirect(`/onboarding?error=${onboardingError}`);
  }

  // Success! Send to Dashboard
  redirect('/dashboard');
}

export async function signupCustomerAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limitMessage = await authenticationLimitMessage();
  if (limitMessage) return { success: false, error: limitMessage, errorCode: 'RATE_LIMITED' };
  const t = await getTranslations('Storefront.auth.errors');
  const data = Object.fromEntries(formData.entries());
  const validatedFields = customerSignupSchema.safeParse(data);

  if (!validatedFields.success) {
    const fieldErrors: Partial<Record<BusinessSignupField, string>> = {};
    for (const issue of validatedFields.error.issues) {
      const pathKey = issue.path[0];
      if ((pathKey === 'email' || pathKey === 'password') && !fieldErrors[pathKey]) {
        fieldErrors[pathKey] = t(issue.message);
      }
    }
    return {
      success: false,
      error: t(validatedFields.error.issues[0]?.message ?? 'email'),
      errorCode: 'INVALID_INPUT',
      fieldErrors,
    };
  }

  try {
    const registerUseCase = await getRegisterGlobalIdentityUseCase();
    await registerUseCase.execute({
      email: validatedFields.data.email,
      password: validatedFields.data.password,
    });
  } catch (error: unknown) {
    if (error instanceof EmailAlreadyRegisteredException) {
      const message = t('emailAlreadyRegistered');
      return {
        success: false,
        error: message,
        errorCode: 'EMAIL_ALREADY_REGISTERED',
        fieldErrors: { email: message },
      };
    }
    console.error(
      'Unexpected customer signup error:',
      error instanceof Error ? error.name : 'UnknownError',
    );
    return {
      success: false,
      error: t('registration'),
      errorCode: 'UNEXPECTED',
    };
  }

  const destination = safeAuthReturnPath(formData.get('redirectTo'));
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // Email confirmation may be required before a session exists.
  redirect(user ? destination : `${buyerAuthHref('/login', destination)}&notice=confirmEmail`);
}
