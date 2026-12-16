'use client';

import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { useFormStatus } from 'react-dom';
import { useTranslations } from 'next-intl';
import { Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CatalogFormActions({
  cancelHref,
  label,
  pendingLabel,
  blocked = false,
  blockedMessage,
  unchanged = false,
}: {
  cancelHref: string;
  label: string;
  pendingLabel: string;
  blocked?: boolean;
  blockedMessage?: string;
  unchanged?: boolean;
}): React.JSX.Element {
  const { pending } = useFormStatus();
  const t = useTranslations('CatalogForms');
  const submitDisabled = pending || blocked || unchanged;

  return (
    <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-card/95 px-4 py-3 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-card/85">
      <div className="text-xs text-muted-foreground">
        {blocked && blockedMessage ? (
          <span role="status">{blockedMessage}</span>
        ) : unchanged && !pending ? (
          <span>{t('noChanges')}</span>
        ) : null}
      </div>
      <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-none">
        <Button
          nativeButton={false}
          role="link"
          render={<Link href={cancelHref} />}
          disabled={pending}
          variant="outline"
          className="min-h-11 flex-1 sm:flex-none"
        >
          {t('cancel')}
        </Button>
        <Button
          type="submit"
          disabled={submitDisabled}
          aria-busy={pending || blocked}
          className="min-h-11 flex-1 sm:flex-none"
        >
          {pending ? (
            <Loader2
              aria-hidden="true"
              className="size-4 animate-spin motion-reduce:animate-none"
            />
          ) : (
            <Check aria-hidden="true" className="size-4" />
          )}
          {pending ? pendingLabel : label}
        </Button>
      </div>
    </div>
  );
}
