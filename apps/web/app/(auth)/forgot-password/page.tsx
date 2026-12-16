import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { AuthSplitLayout } from '@/features/iam/ui/components/auth-split-layout';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Storefront.auth.recovery');
  return {
    title: t('metaTitle'),
  };
}

export default async function ForgotPasswordPage(): Promise<React.JSX.Element> {
  const [tAuth, t] = await Promise.all([
    getTranslations('Storefront.auth'),
    getTranslations('Storefront.auth.recovery'),
  ]);

  const options = [
    {
      key: 'google',
      title: t('googleOptionTitle'),
      description: t('googleOptionDesc'),
    },
    {
      key: 'staff',
      title: t('staffOptionTitle'),
      description: t('staffOptionDesc'),
    },
    {
      key: 'owner',
      title: t('ownerOptionTitle'),
      description: t('ownerOptionDesc'),
    },
  ];

  return (
    <AuthSplitLayout
      brandHref="/login"
      brandName={tAuth('platform')}
      logoAlt={tAuth('logo')}
      contentMaxWidth="sm"
    >
      <div className="flex flex-col gap-6 text-left">
        <header className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground text-balance sm:text-[1.75rem]">
            {t('title')}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
            {t('description')}
          </p>
        </header>

        <dl className="flex flex-col gap-5 border-t border-border/70 pt-5">
          {options.map((option): React.JSX.Element => (
            <div key={option.key} className="flex flex-col gap-1">
              <dt className="text-sm font-medium text-foreground">{option.title}</dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">
                {option.description}
              </dd>
            </div>
          ))}
        </dl>

        <Link
          href="/login"
          className="inline-flex min-h-11 h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('backToLogin')}
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
