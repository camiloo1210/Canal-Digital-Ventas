import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AuthSplitLayout } from '@/features/iam/ui/components/auth-split-layout';
import { SignupCustomerForm } from '@/features/iam/ui/components/signup-customer-form';
import { safeAuthReturnPath } from '@/features/iam/utils/auth-return-path';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Storefront.auth');
  return { title: `${t('signupTitle')} | ${t('platform')}` };
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<React.JSX.Element> {
  const params = await searchParams;
  const t = await getTranslations('Storefront.auth');
  const returnPath = safeAuthReturnPath(params.redirectTo);

  return (
    <AuthSplitLayout
      brandHref={returnPath}
      brandName={t('platform')}
      logoAlt={t('logo')}
      contentMaxWidth="sm"
    >
      <SignupCustomerForm redirectTo={returnPath} />
    </AuthSplitLayout>
  );
}
