import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { AuthSplitLayout } from '@/features/iam/ui/components/auth-split-layout';
import { SignupBusinessForm } from '@/features/iam/ui/components/signup-business-form';
import { resolvePublicStoreOrigin } from '@/features/iam/utils/store-url-origin';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Storefront.auth.business');
  return {
    title: t('metaTitle'),
  };
}

export default async function BusinessSignupPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<React.JSX.Element> {
  const { error } = await props.searchParams;
  const [tAuth, tBusiness, tSecurity, requestHeaders] = await Promise.all([
    getTranslations('Storefront.auth'),
    getTranslations('Storefront.auth.business'),
    getTranslations('Security'),
    headers(),
  ]);

  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
  const protocol = requestHeaders.get('x-forwarded-proto');
  const storeUrlOrigin = resolvePublicStoreOrigin(host, protocol);

  const notice =
    error === 'rate_limited'
      ? tSecurity('rateLimited')
      : typeof error === 'string' && error.length > 0
        ? tAuth('errors.oauth')
        : undefined;

  return (
    <AuthSplitLayout
      brandHref="/"
      brandName={tAuth('platform')}
      logoAlt={tAuth('logo')}
      panelHeadline={tBusiness('panelHeadline')}
      panelSummary={tBusiness('panelSummary')}
      contentMaxWidth="md"
    >
      <SignupBusinessForm notice={notice} storeUrlOrigin={storeUrlOrigin} />
    </AuthSplitLayout>
  );
}
