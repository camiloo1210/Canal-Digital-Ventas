import { requireDashboardPermission } from '@/features/dashboard/queries/dashboard-context.query';
import { UserPermission } from '@canaldigital/packages/core';
import { headers } from 'next/headers';
import { getMessages, getTranslations } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';
import {
  getShippingOriginRepository,
  getStoreSettingsReadRepository,
} from '@/features/store-settings/di/store-settings.di';
import { StoreSettingsForm } from '@/features/store-settings/components/store-settings-form';
import { ShippingOriginForm } from '@/features/store-settings/components/shipping-origin-form';
import { PublicStoreLink } from '@/features/store-settings/components/public-store-link';
import { resolvePublicStoreOrigin } from '@/features/iam/utils/store-url-origin';
import { PageHeader } from '@/components/page-header';
import { TenantScope } from '@/features/dashboard/components/tenant-scope';
import { tenantParam, type TenantSearchParams } from '@/features/dashboard/utils/tenant-scope';

export default async function StoreSettingsPage({
  searchParams,
}: {
  searchParams: Promise<TenantSearchParams>;
}): Promise<React.JSX.Element> {
  const t = await getTranslations('StoreSettings');
  const messages = await getMessages();
  const { userId, tenantId } = await requireDashboardPermission(
    UserPermission.MANAGE_STORE,
    tenantParam((await searchParams).tenant),
  );
  const settings = await getStoreSettingsReadRepository().findForManager(userId, tenantId);
  const shippingOrigin = settings ? await getShippingOriginRepository().find(tenantId) : null;

  const requestHeaders = await headers();
  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
  const protocol = requestHeaders.get('x-forwarded-proto');
  const publicOrigin = resolvePublicStoreOrigin(host, protocol);
  const publicUrl = settings ? `${publicOrigin}/store/${settings.slug}` : null;
  const openHref = settings ? `/store/${settings.slug}` : null;

  return (
    <TenantScope tenantId={tenantId}>
      <div className="flex flex-1 flex-col">
        <PageHeader breadcrumbs={[{ label: t('title'), href: null }]} />
        <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 lg:px-8 lg:py-8">
          <header className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-balance sm:text-3xl">
              {t('title')}
            </h1>
            <p className="max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">
              {t('subtitle')}
            </p>
          </header>
          {settings ? (
            <NextIntlClientProvider
              messages={{
                StoreSettings: messages.StoreSettings,
                CatalogForms: messages.CatalogForms,
                ShippingOrigin: messages.ShippingOrigin,
              }}
            >
              {publicUrl && openHref && <PublicStoreLink url={publicUrl} openHref={openHref} />}
              <StoreSettingsForm initial={settings} publicOrigin={publicOrigin} />
              <ShippingOriginForm initial={shippingOrigin} />
            </NextIntlClientProvider>
          ) : (
            <p role="alert" className="text-sm text-destructive">
              {t('unauthorized')}
            </p>
          )}
        </div>
      </div>
    </TenantScope>
  );
}
