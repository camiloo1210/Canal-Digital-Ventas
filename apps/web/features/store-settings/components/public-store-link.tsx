'use client';

import * as React from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function PublicStoreLink({
  url,
  openHref,
}: {
  url: string;
  openHref?: string;
}): React.JSX.Element {
  const t = useTranslations('StoreSettings');
  const [copied, setCopied] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    (): (() => void) => (): void => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout((): void => setCopied(false), 2500);
    } catch {
      inputRef.current?.select();
    }
  };

  return (
    <section aria-labelledby="public-store-link-heading" className="space-y-3 border-t pt-6">
      <div className="space-y-1">
        <h2 id="public-store-link-heading" className="text-base font-semibold tracking-tight">
          {t('publicLinkTitle')}
        </h2>
        <p className="text-sm text-muted-foreground">{t('publicLinkHelp')}</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="public-store-link">{t('publicLinkLabel')}</Label>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Input
            ref={inputRef}
            id="public-store-link"
            readOnly
            value={url}
            className="min-h-11 flex-1 font-mono text-sm"
            onFocus={(event): void => event.currentTarget.select()}
          />
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button type="button" variant="outline" className="min-h-11 min-w-36" onClick={copy}>
              {copied ? (
                <Check
                  aria-hidden="true"
                  className="size-4 text-emerald-600 dark:text-emerald-400"
                />
              ) : (
                <Copy aria-hidden="true" className="size-4" />
              )}
              <span>{copied ? t('publicLinkCopied') : t('publicLinkCopy')}</span>
            </Button>
            <Button
              nativeButton={false}
              className="min-h-11"
              render={<a href={openHref ?? url} target="_blank" rel="noopener noreferrer" />}
            >
              <ExternalLink aria-hidden="true" className="size-4" />
              <span>{t('publicLinkOpen')}</span>
            </Button>
          </div>
        </div>
        <p role="status" aria-live="polite" className="sr-only">
          {copied ? t('publicLinkCopied') : ''}
        </p>
      </div>
    </section>
  );
}
