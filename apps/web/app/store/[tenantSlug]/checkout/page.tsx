import * as React from 'react';
import { Metadata } from 'next';
import { resolveTenantQuery } from '@/features/iam/queries/resolve-tenant.query';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getOwnProfileReadRepository } from '@/features/users/di/users.di';
import { CheckoutForm } from '@/features/checkout/components/checkout-form';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}): Promise<Metadata> {
  const { tenantSlug } = await params;
  const t = await getTranslations('Storefront.checkout');
  return {
    title: t('pageTitle') + ' - ' + tenantSlug,
  };
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ tenantSlug: string }>;
}): Promise<React.JSX.Element> {
  const { tenantSlug } = await params;

  const tenantContext = await resolveTenantQuery(tenantSlug);
  if (!tenantContext) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirectTo=/store/${tenantSlug}/checkout`);
  }

  const [t, profile] = await Promise.all([
    getTranslations('Storefront.checkout'),
    getOwnProfileReadRepository()
      .findForUser(user.id)
      .catch((): null => null),
  ]);

  const initialName = `${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`.trim();
  const initialEmail = profile?.email ?? user.email ?? '';

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">{t('pageTitle')}</h1>
      </header>
      <CheckoutForm
        tenantSlug={tenantSlug}
        initialCustomer={{ name: initialName, email: initialEmail }}
      />
    </div>
  );
}
