'use client';

import { useOptimistic, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { setLocaleAction } from '@/features/i18n/actions/set-locale.action';
import { cn } from '@/lib/utils';

type SupportedLocale = 'es' | 'en';

export function AuthLocaleToggle({ className }: { className?: string }): React.JSX.Element {
  const [isPending, startTransition] = useTransition();
  const locale = useLocale();
  const t = useTranslations('Storefront.auth.business');
  const [optimisticLocale, setOptimisticLocale] = useOptimistic(
    locale === 'en' ? 'en' : 'es',
    (_current: SupportedLocale, next: SupportedLocale): SupportedLocale => next,
  );

  const selectLocale = (nextLocale: SupportedLocale): void => {
    if (nextLocale === optimisticLocale) return;
    startTransition(async (): Promise<void> => {
      setOptimisticLocale(nextLocale);
      const formData = new FormData();
      formData.append('locale', nextLocale);
      await setLocaleAction(formData);
    });
  };

  return (
    <div
      role="group"
      aria-label={t('languageSwitchLabel')}
      className={cn(
        'inline-flex items-center rounded-lg border border-border/80 bg-muted/40 p-0.5 text-xs',
        className,
      )}
    >
      {(['es', 'en'] as const).map((code): React.JSX.Element => {
        const active = optimisticLocale === code;
        return (
          <button
            key={code}
            type="button"
            disabled={isPending}
            aria-pressed={active}
            onClick={(): void => selectLocale(code)}
            className={cn(
              'min-h-11 min-w-11 sm:min-h-8 sm:min-w-9 rounded-md px-2.5 font-medium uppercase tracking-wide transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 motion-reduce:transition-none cursor-pointer disabled:opacity-60',
              active
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
