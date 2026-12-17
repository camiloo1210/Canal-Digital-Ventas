'use client';

import { KIVI_PHONE_NUMBER_ID_PATTERN } from '@/features/kivi/schemas/kivi-input-patterns';
import { useActionState, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import {
  configureKiviWhatsAppAction,
  type KiviWhatsAppActionState,
} from '@/features/kivi/actions/kivi-whatsapp.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TenantIdField } from '@/features/dashboard/components/tenant-scope';

const INITIAL: KiviWhatsAppActionState = { success: false, message: null };

export function KiviWhatsAppPanel({
  linked,
  channel,
  account,
}: {
  linked: boolean;
  channel: 'connected' | 'disconnected' | 'unavailable';
  account: { phoneNumberId: string | null; name: string | null } | null;
}): React.JSX.Element {
  const t = useTranslations('KiviMessaging');
  const [token, setToken] = useState('');
  const [phone, setPhone] = useState('');
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [disconnectError, setDisconnectError] = useState<string | null>(null);
  const [state, action, pending] = useActionState(
    async (previous: KiviWhatsAppActionState, data: FormData): Promise<KiviWhatsAppActionState> => {
      const result = await configureKiviWhatsAppAction(previous, data);
      if (result.success && result.connected !== undefined) setToken('');
      if (data.get('operation') === 'disconnect') {
        setDisconnectError(result.success ? null : result.message);
        if (result.success) setDisconnectOpen(false);
      }
      return result;
    },
    INITIAL,
  );
  const [editedState, setEditedState] = useState<KiviWhatsAppActionState | null>(null);
  const errors = editedState === state ? undefined : state.fieldErrors;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">{t('title')}</h2>
          <p className="text-sm text-muted-foreground">{t('description')}</p>
        </div>
        <Badge variant={channel === 'connected' ? 'default' : 'secondary'}>
          {channel === 'connected'
            ? t('channelConnected')
            : channel === 'disconnected'
              ? t('channelDisconnected')
              : t('statusUnknown')}
        </Badge>
      </div>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>{t('security')}</span>
      </p>

      {linked && channel === 'connected' && (
        <section
          aria-labelledby="whatsapp-connected-title"
          className="space-y-3 border-y border-border py-4"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            <h3 id="whatsapp-connected-title">{t('connectedTitle')}</h3>
          </div>
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            {account?.name && (
              <div>
                <dt className="text-xs text-muted-foreground">{t('connectedNumber')}</dt>
                <dd className="mt-0.5 font-medium tabular-nums">{account.name}</dd>
              </div>
            )}
            {account?.phoneNumberId && (
              <div>
                <dt className="text-xs text-muted-foreground">{t('phoneNumberId')}</dt>
                <dd className="mt-0.5 font-mono font-medium tabular-nums">
                  {`••••${account.phoneNumberId.slice(-4)}`}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-muted-foreground">{t('token')}</dt>
              <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                <KeyRound aria-hidden="true" className="size-3.5 text-muted-foreground" />
                <span aria-hidden="true">••••••••••••</span>
                <span className="sr-only">{t('tokenStored')}</span>
              </dd>
            </div>
          </dl>
          <p className="text-xs text-muted-foreground">{t('replaceHint')}</p>
        </section>
      )}

      {!linked && (
        <p role="status" className="border-l-2 border-border pl-3 text-sm text-muted-foreground">
          {t('linkFirst')}
        </p>
      )}

      <form
        action={action}
        noValidate
        aria-busy={pending}
        className="space-y-4"
        onChange={(): void => setEditedState(state)}
      >
        <TenantIdField />
        <fieldset disabled={!linked || pending} className="min-w-0 space-y-4 disabled:opacity-60">
          <div className="space-y-2">
            <Label htmlFor="whatsapp-phone-id">{t('phoneNumberId')}</Label>
            <Input
              id="whatsapp-phone-id"
              name="phoneNumberId"
              pattern={KIVI_PHONE_NUMBER_ID_PATTERN}
              className="min-h-11 font-mono tabular-nums"
              value={phone}
              onChange={(event): void => setPhone(event.target.value)}
              autoComplete="off"
              maxLength={64}
              aria-invalid={Boolean(errors?.phoneNumberId)}
              aria-describedby="whatsapp-phone-help"
            />
            <p
              id="whatsapp-phone-help"
              className={
                errors?.phoneNumberId
                  ? 'text-xs text-destructive'
                  : 'text-xs text-muted-foreground tabular-nums'
              }
            >
              {errors?.phoneNumberId ?? t('phoneHelp')}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp-token">{t('token')}</Label>
            <Input
              id="whatsapp-token"
              name="token"
              type="password"
              className="min-h-11"
              value={token}
              onChange={(event): void => setToken(event.target.value)}
              autoComplete="new-password"
              maxLength={1024}
              spellCheck={false}
              aria-invalid={Boolean(errors?.token)}
              aria-describedby="whatsapp-token-help"
            />
            <p
              id="whatsapp-token-help"
              className={
                errors?.token ? 'text-xs text-destructive' : 'text-xs text-muted-foreground'
              }
            >
              {errors?.token ?? t('tokenHelp')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="submit"
              name="operation"
              value="connect"
              className="min-h-11"
              disabled={!linked || pending}
              aria-busy={pending}
            >
              {pending ? t('working') : t('save')}
            </Button>
            <Button
              type="submit"
              name="operation"
              value="validate"
              variant="outline"
              className="min-h-11"
              disabled={!linked || pending}
            >
              {t('validate')}
            </Button>
            {linked && (
              <Dialog
                open={disconnectOpen}
                onOpenChange={(open: boolean): void => {
                  if (!pending) {
                    setDisconnectOpen(open);
                    setDisconnectError(null);
                  }
                }}
              >
                <DialogTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      className="min-h-11 text-muted-foreground hover:text-destructive"
                      disabled={pending}
                    />
                  }
                >
                  {t('disconnect')}
                </DialogTrigger>
                <DialogContent closeLabel={t('cancel')} showCloseButton={!pending}>
                  <DialogHeader>
                    <DialogTitle>{t('disconnect')}</DialogTitle>
                    <DialogDescription>{t('disconnectHelp')}</DialogDescription>
                  </DialogHeader>
                  {disconnectError && (
                    <p role="alert" className="text-sm text-destructive">
                      {disconnectError}
                    </p>
                  )}
                  <Button
                    type="submit"
                    name="operation"
                    value="disconnect"
                    form="whatsapp-disconnect"
                    variant="destructive"
                    className="min-h-11"
                    disabled={pending}
                    aria-busy={pending}
                  >
                    {t('confirmDisconnect')}
                  </Button>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </fieldset>
        {state.message && editedState !== state && (
          <p
            role={state.success ? 'status' : 'alert'}
            aria-live="polite"
            className={`rounded-lg border px-3.5 py-2.5 text-sm ${state.success ? 'border-success/30 bg-success/5 text-success' : 'border-destructive/30 bg-destructive/5 text-destructive'}`}
          >
            {state.message}
          </p>
        )}
      </form>
      <form id="whatsapp-disconnect" action={action}>
        <TenantIdField />
      </form>
    </div>
  );
}
