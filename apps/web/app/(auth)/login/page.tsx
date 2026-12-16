import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AuthSplitLayout } from '@/features/iam/ui/components/auth-split-layout';
import { LoginForm } from '@/features/iam/ui/components/login-form';
import { safeAuthReturnPath } from '@/features/iam/utils/auth-return-path';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Storefront.auth');
  return {
    title: t('loginMetaTitle'),
  };
}

export default async function LoginPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<React.JSX.Element> {
  const searchParams = await props.searchParams;
  const [t, security] = await Promise.all([
    getTranslations('Storefront.auth'),
    getTranslations('Security'),
  ]);

  const hasErrorQuery = Boolean(searchParams.error || searchParams.message);
  const message =
    searchParams.error === 'rate_limited'
      ? security('rateLimited')
      : hasErrorQuery
        ? t('errors.oauth')
        : searchParams.notice === 'confirmEmail'
          ? t('confirmEmail')
          : undefined;

  const returnPath = searchParams.redirectTo
    ? safeAuthReturnPath(searchParams.redirectTo)
    : undefined;

  return (
    <AuthSplitLayout
      brandHref={safeAuthReturnPath(searchParams.redirectTo)}
      brandName={t('platform')}
      logoAlt={t('logo')}
      contentMaxWidth="sm"
    >
      <LoginForm
        message={message}
        messageTone={hasErrorQuery ? 'error' : 'status'}
        redirectTo={returnPath}
      />
    </AuthSplitLayout>
  );
}
