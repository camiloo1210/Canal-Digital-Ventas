'use client';

import {
  KIVI_LANGUAGE_PATTERN,
  KIVI_TEMPLATE_PATTERN,
} from '@/features/kivi/schemas/kivi-input-patterns';
import { useActionState, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { KiviNotificationSettings } from '@canaldigital/packages/core';
import {
  configureKiviNotificationsAction,
  type KiviNotificationsActionState,
} from '@/features/kivi/actions/kivi-notifications.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { TenantIdField } from '@/features/dashboard/components/tenant-scope';

const INITIAL: KiviNotificationsActionState = { success: false, message: null };

export function KiviNotificationsPanel({
  settings,
  available,
  workerEnabled,
  channel,
}: {
  settings: KiviNotificationSettings | null;
  available: boolean;
  workerEnabled: boolean;
  channel: 'connected' | 'disconnected' | 'unavailable';
}): React.JSX.Element {
  const t = useTranslations('KiviMessaging');
  const [state, action, pending] = useActionState(configureKiviNotificationsAction, INITIAL);
  const [values, setValues] = useState(
    settings ?? {
      whatsappEnabled: false,
      widgetEnabled: false,
      templateName: 'order_status_update',
      language: 'es',
    },
  );
  const [edited, setEdited] = useState<KiviNotificationsActionState | null>(null);
  const status = !available
    ? 'statusUnavailable'
    : !workerEnabled
      ? 'workerDisabled'
      : !settings || (!settings.whatsappEnabled && !settings.widgetEnabled)
        ? 'statusNoChannels'
        : settings.whatsappEnabled && channel !== 'connected'
          ? 'statusNeedsWhatsApp'
          : 'statusReady';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">{t('automationTitle')}</h2>
          <p className="text-sm text-muted-foreground">{t('automationHelp')}</p>
        </div>
        <Badge variant={status === 'statusReady' ? 'default' : 'secondary'} data-status={status}>
          {t(status)}
        </Badge>
      </div>

      {!available && (
        <p role="status" className="border-l-2 border-border pl-3 text-sm text-muted-foreground">
          {t('notificationUnavailable')}
        </p>
      )}
      {!workerEnabled && (
        <p className="border-l-2 border-border pl-3 text-sm text-muted-foreground">
          {t('workerHelp')}
        </p>
      )}

      <form
        action={action}
        noValidate
        aria-busy={pending}
        className="space-y-6"
        onChange={(): void => setEdited(state)}
      >
        <TenantIdField />
        <fieldset
          disabled={!available || pending}
          className="min-w-0 space-y-6 disabled:opacity-60"
        >
          <div className="divide-y divide-border border-y border-border">
            <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 py-3 text-sm font-medium">
              <span>{t('notifyWhatsApp')}</span>
              <input
                type="checkbox"
                name="whatsappEnabled"
                checked={values.whatsappEnabled}
                onChange={(event): void =>
                  setValues({ ...values, whatsappEnabled: event.target.checked })
                }
                className="size-5 shrink-0 accent-primary"
              />
            </label>
            <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 py-3 text-sm font-medium">
              <span>{t('notifyWidget')}</span>
              <input
                type="checkbox"
                name="widgetEnabled"
                checked={values.widgetEnabled}
                onChange={(event): void =>
                  setValues({ ...values, widgetEnabled: event.target.checked })
                }
                className="size-5 shrink-0 accent-primary"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
            <div className="space-y-2">
              <Label htmlFor="notification-template">{t('templateName')}</Label>
              <Input
                id="notification-template"
                name="templateName"
                pattern={KIVI_TEMPLATE_PATTERN}
                value={values.templateName}
                onChange={(event): void =>
                  setValues({ ...values, templateName: event.target.value })
                }
                className="min-h-11 font-mono text-sm"
                maxLength={100}
                aria-describedby="notification-template-help"
              />
              <p id="notification-template-help" className="text-xs text-muted-foreground">
                {t('templateHelp')}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notification-language">{t('templateLanguage')}</Label>
              <Input
                id="notification-language"
                name="language"
                pattern={KIVI_LANGUAGE_PATTERN}
                value={values.language}
                onChange={(event): void => setValues({ ...values, language: event.target.value })}
                className="min-h-11 font-mono text-sm"
                maxLength={5}
                autoComplete="off"
                spellCheck={false}
                aria-describedby="notification-language-help"
              />
              <p id="notification-language-help" className="text-xs text-muted-foreground">
                {t('templateLanguageHelp')}
              </p>
            </div>
          </div>

          <Button
            type="submit"
            className="min-h-11"
            disabled={!available || pending}
            aria-busy={pending}
          >
            {pending ? t('working') : t('saveSettings')}
          </Button>
        </fieldset>

        {state.message && edited !== state && (
          <p
            role={state.success ? 'status' : 'alert'}
            aria-live="polite"
            className={`rounded-lg border px-3.5 py-2.5 text-sm ${state.success ? 'border-success/30 bg-success/5 text-success' : 'border-destructive/30 bg-destructive/5 text-destructive'}`}
          >
            {state.message}
          </p>
        )}
      </form>
      <p className="text-xs text-muted-foreground">{t('eventHelp')}</p>
    </div>
  );
}
