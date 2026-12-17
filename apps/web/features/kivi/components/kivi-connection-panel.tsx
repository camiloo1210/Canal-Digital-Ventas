'use client';

import { KIVI_CODE_PATTERN } from '@/features/kivi/schemas/kivi-input-patterns';
import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations, useFormatter } from 'next-intl';
import type { KiviConnectionReadModel } from '@canaldigital/packages/core';
import {
  pairKiviAction,
  requestKiviSyncAction,
  unlinkKiviAction,
  type KiviConnectionActionState,
} from '@/features/kivi/actions/kivi-connection.actions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TenantIdField } from '@/features/dashboard/components/tenant-scope';

const IDLE: KiviConnectionActionState = { success: false, message: null };

function Feedback({ state }: { state: KiviConnectionActionState }): React.JSX.Element | null {
  if (!state.message) return null;
  return state.success ? (
    <p
      role="status"
      aria-live="polite"
      className="rounded-lg border border-success/30 bg-success/5 px-3.5 py-2.5 text-sm text-success"
    >
      {state.message}
    </p>
  ) : (
    <p
      role="alert"
      className="rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
    >
      {state.message}
    </p>
  );
}

function PairForm(): React.JSX.Element {
  const t = useTranslations('KiviConnection');
  const [state, action, pending] = useActionState(pairKiviAction, IDLE);
  const [dismissedRevision, setDismissedRevision] = useState(-1);
  const revision = state.revision ?? 0;
  const fieldError = dismissedRevision === revision ? undefined : state.fieldErrors?.code?.[0];
  const banner: KiviConnectionActionState = fieldError ? { ...state, message: null } : state;
  return (
    <form action={action} noValidate className="space-y-4" aria-busy={pending}>
      <TenantIdField />
      <Feedback state={banner} />
      <fieldset disabled={pending} className="min-w-0 space-y-4 disabled:opacity-70">
        <div className="space-y-2">
          <Label htmlFor="kivi-code">{t('code')}</Label>
          <Input
            id="kivi-code"
            name="code"
            pattern={KIVI_CODE_PATTERN}
            maxLength={210}
            type="text"
            required
            key={`code-${revision}`}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="kvp_..."
            className="min-h-11 font-mono tabular-nums"
            aria-invalid={Boolean(fieldError)}
            aria-describedby={'kivi-code-help' + (fieldError ? ' kivi-code-error' : '')}
            onChange={(): void => setDismissedRevision(revision)}
          />
          <p id="kivi-code-help" className="text-sm text-muted-foreground">
            {t('codeHelp')}
          </p>
          {fieldError && <FieldError id="kivi-code-error">{fieldError}</FieldError>}
        </div>
        <Button type="submit" className="min-h-11" disabled={pending} aria-busy={pending}>
          {pending ? t('connecting') : t('connect')}
        </Button>
      </fieldset>
    </form>
  );
}

const REFRESH_EVERY_MS = 3000;
const STALLED_AFTER_SECONDS = 90;

/** Refreshes the page while a sync is queued so the status flips to "connected" by itself. */
function SyncProgress(): React.JSX.Element {
  const t = useTranslations('KiviConnection');
  const router = useRouter();
  const [seconds, setSeconds] = useState(0);
  useEffect((): (() => void) => {
    const timer = setInterval((): void => {
      setSeconds((current): number => current + REFRESH_EVERY_MS / 1000);
      router.refresh();
    }, REFRESH_EVERY_MS);
    return (): void => clearInterval(timer);
  }, [router]);
  const stalled = seconds >= STALLED_AFTER_SECONDS;
  return (
    <p
      role="status"
      aria-live="polite"
      className={stalled ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
    >
      {stalled ? t('syncStalled') : t('syncQueued')}
    </p>
  );
}

function DisconnectDialog(): React.JSX.Element {
  const t = useTranslations('KiviConnection');
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(unlinkKiviAction, IDLE);
  return (
    <Dialog
      open={open}
      onOpenChange={(next: boolean): void => {
        if (!pending) setOpen(next);
      }}
    >
      <DialogTrigger render={<Button type="button" variant="outline" className="min-h-11" />}>
        {t('disconnect')}
      </DialogTrigger>
      <DialogContent>
        <form action={formAction} className="grid gap-4">
          <TenantIdField />
          <DialogHeader>
            <DialogTitle>{t('disconnectTitle')}</DialogTitle>
            <DialogDescription>{t('disconnectConfirm')}</DialogDescription>
          </DialogHeader>
          <Feedback state={state} />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={pending}
              onClick={(): void => setOpen(false)}
            >
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              variant="destructive"
              className="min-h-11"
              disabled={pending}
              aria-busy={pending}
            >
              {pending ? t('disconnecting') : t('disconnectAction')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function NotConnected(): React.JSX.Element {
  const t = useTranslations('KiviConnection');
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">{t('notConnectedTitle')}</h2>
        <p className="text-sm text-muted-foreground">{t('notConnectedHelp')}</p>
      </div>
      <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground">
        <li>{t('steps.one')}</li>
        <li>{t('steps.two')}</li>
        <li>{t('steps.three')}</li>
      </ol>
      <div className="border-t pt-6">
        <PairForm />
      </div>
      <p className="text-xs text-muted-foreground">{t('ownerOnly')}</p>
    </div>
  );
}

function Connected({ connection }: { connection: KiviConnectionReadModel }): React.JSX.Element {
  const t = useTranslations('KiviConnection');
  const format = useFormatter();
  const { status } = connection;
  const [syncState, syncAction, syncPending] = useActionState(requestKiviSyncAction, IDLE);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">{t(`states.${status}.title`)}</h2>
          <p className="text-sm text-muted-foreground">{t(`states.${status}.help`)}</p>
        </div>
        <Badge
          variant={status === 'active' ? 'default' : 'secondary'}
          role="status"
          aria-live="polite"
        >
          {t(`states.${status}.badge`)}
        </Badge>
      </div>

      <dl className="divide-y divide-border border-y border-border text-sm">
        <div className="grid gap-1 py-3.5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-center">
          <dt className="text-muted-foreground">{t('status')}</dt>
          <dd className="font-medium text-foreground">{t(`states.${status}.badge`)}</dd>
        </div>
        <div className="grid gap-1 py-3.5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-center">
          <dt className="text-muted-foreground">{t('lastSync')}</dt>
          <dd suppressHydrationWarning className="font-medium text-foreground tabular-nums">
            {connection.lastReconciledAt
              ? format.dateTime(new Date(connection.lastReconciledAt), {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })
              : t('never')}
          </dd>
        </div>
      </dl>

      {connection.source === 'legacy' && (
        <p className="text-sm text-muted-foreground">{t('legacyNote')}</p>
      )}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          {status !== 'pending' && (
            <form action={syncAction}>
              <TenantIdField />
              <Button
                type="submit"
                className="min-h-11"
                disabled={syncPending}
                aria-busy={syncPending}
              >
                {syncPending ? t('syncing') : t('syncNow')}
              </Button>
            </form>
          )}
          <DisconnectDialog />
        </div>
        <Feedback state={syncState} />
        {status !== 'active' && <SyncProgress />}
        {status !== 'pending' && (
          <p className="text-xs text-muted-foreground">{t('syncNowHelp')}</p>
        )}
      </div>
    </div>
  );
}

export function KiviConnectionPanel({
  connection,
}: {
  connection: KiviConnectionReadModel | null;
}): React.JSX.Element {
  return connection ? <Connected connection={connection} /> : <NotConnected />;
}
