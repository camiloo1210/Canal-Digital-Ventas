import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/page-header';

export async function CatalogFormPage({
  title,
  description,
  backHref,
  backLabel,
  children,
  compact = false,
}: {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
  children: React.ReactNode;
  compact?: boolean;
}): Promise<React.JSX.Element> {
  const t = await getTranslations('CatalogForms');
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <PageHeader
        breadcrumbs={[
          { label: backLabel, href: backHref },
          { label: title, href: null },
        ]}
      />
      <div
        className={
          'mx-auto w-full space-y-6 px-4 py-6 lg:px-8 lg:py-8 ' +
          (compact ? 'max-w-3xl' : 'max-w-6xl')
        }
      >
        <header className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-[-0.025em] text-balance sm:text-3xl">
            {title}
          </h1>
          <p className="max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>
          <p className="text-xs text-muted-foreground">{t('requiredHelp')}</p>
        </header>
        {children}
      </div>
    </div>
  );
}
