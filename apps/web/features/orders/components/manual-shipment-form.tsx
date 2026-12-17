'use client';
import { useActionState, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SHIPMENT_CARRIERS } from '@/features/orders/constants/shipment-carriers';
import { TenantIdField } from '@/features/dashboard/components/tenant-scope';
import {
  registerManualShipmentAction,
  type ManualShipmentActionState,
} from '@/features/orders/actions/register-manual-shipment.actions';

export function ManualShipmentForm({
  orderId,
  version,
  carrier,
  trackingNumber,
  recoveryRequired = false,
}: {
  readonly orderId: string;
  readonly version: number;
  readonly carrier: string;
  readonly trackingNumber: string;
  readonly recoveryRequired?: boolean;
}): React.JSX.Element {
  const t = useTranslations('SellerOrders.shipment');
  const initial: ManualShipmentActionState = {
    success: false,
    message: '',
    values: { carrier, trackingNumber },
  };
  const [state, action, pending] = useActionState(registerManualShipmentAction, initial);
  const [edited, setEdited] = useState(false);
  return (
    <form action={action} onSubmit={(): void => setEdited(false)} className="space-y-4">
      <div className="space-y-1">
        <h4 className="text-sm font-semibold text-foreground">{t('title')}</h4>
        <p className="text-xs leading-relaxed text-muted-foreground">{t('description')}</p>
      </div>
      <TenantIdField />
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="version" value={version} />
      <div className="space-y-2">
        <Label htmlFor={'carrier-' + orderId}>{t('carrier')}</Label>
        <Select
          name="carrier"
          defaultValue={state.values.carrier || null}
          items={SHIPMENT_CARRIERS.map((value): { value: string; label: string } => ({
            value,
            label: value,
          }))}
          onValueChange={(): void => setEdited(true)}
        >
          <SelectTrigger id={'carrier-' + orderId} className="min-h-11 w-full">
            <SelectValue placeholder={t('carrierPlaceholder')} />
          </SelectTrigger>
          <SelectContent>
            {SHIPMENT_CARRIERS.map((value): React.JSX.Element => (
              <SelectItem key={value} value={value}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <details open={recoveryRequired} className="group pt-1">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md px-1 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
          <ChevronRight
            className="size-4 shrink-0 transition-transform group-open:rotate-90 motion-reduce:transition-none"
            aria-hidden="true"
          />
          <span>{t('manualTrackingOption')}</span>
        </summary>
        <div className="mt-2 space-y-2">
          <Label htmlFor={'tracking-' + orderId}>{t('tracking')}</Label>
          <Input
            id={'tracking-' + orderId}
            name="trackingNumber"
            maxLength={120}
            defaultValue={state.values.trackingNumber}
            onChange={(): void => setEdited(true)}
            className="h-11 font-mono tabular-nums"
          />
        </div>
      </details>
      <Button type="submit" disabled={pending} aria-busy={pending} className="min-h-11">
        {pending ? t('saving') : t('save')}
      </Button>
      {!edited && !pending && state.message && (
        <p role={state.success ? 'status' : 'alert'} className="text-sm">
          {state.message}
        </p>
      )}
    </form>
  );
}
