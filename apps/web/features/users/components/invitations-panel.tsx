'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Ban, Check, Copy } from 'lucide-react';
import type { InvitationReadModel, TenantRoleReadModel } from '@canaldigital/packages/core';
import {
  createInvitationAction,
  revokeInvitationAction,
} from '@/features/users/actions/invitations.actions';
import {
  INVITATION_ACCOUNT_MODE_OPTIONS,
  INVITATION_DEFAULT_ACCOUNT_MODE,
  INVITATION_DEFAULT_EXPIRY_DAYS,
  INVITATION_DEFAULT_MAX_USES,
  INVITATION_EXPIRY_OPTIONS,
  INVITATION_MAX_USES,
} from '@/features/users/constants';
import { INITIAL_USERS_STATE, type InvitationActionState } from '@/features/users/types';
import { Badge } from '@/components/ui/badge';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TenantIdField } from '@/features/dashboard/components/tenant-scope';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 8;

function RevokeButton({ invitationId }: { invitationId: string }): React.JSX.Element {
  const t = useTranslations('Users');
  const [state, action, pending] = useActionState(revokeInvitationAction, INITIAL_USERS_STATE);
  return (
    <form action={action} className="flex items-center justify-end gap-2">
      <TenantIdField />
      <input type="hidden" name="invitationId" value={invitationId} />
      {state.message && !state.success && (
        <span role="alert" className="text-xs text-destructive">
          {state.message}
        </span>
      )}
      <Button
        type="submit"
        variant="outline"
        size="sm"
        className="min-h-10 gap-1.5"
        disabled={pending}
        aria-busy={pending}
      >
        <Ban aria-hidden="true" className="size-3.5" />
        {pending ? t('common.working') : t('invitations.revoke')}
      </Button>
    </form>
  );
}

function AccountModeFieldset({
  defaultValue,
  error,
  adminAuthAvailable,
}: {
  defaultValue: string;
  error?: string;
  adminAuthAvailable: boolean;
}): React.JSX.Element {
  const t = useTranslations('Users.invitations.accountMode');
  return (
    <fieldset
      className="space-y-3"
      aria-describedby={error ? 'invite-account-mode-error' : undefined}
    >
      <div className="space-y-0.5">
        <legend className="text-sm font-medium text-foreground">{t('legend')}</legend>
        <p className="text-xs text-muted-foreground">{t('intro')}</p>
      </div>
      {!adminAuthAvailable && (
        <p role="note" className="text-xs text-muted-foreground">
          {t('adminUnavailableWarning')}
        </p>
      )}
      <div className="grid gap-3 md:grid-cols-3">
        {INVITATION_ACCOUNT_MODE_OPTIONS.map((mode): React.JSX.Element => {
          const id = `invite-account-mode-${mode}`;
          const unavailable = mode === 'GENERATED_EMAIL' && !adminAuthAvailable;
          return (
            <div key={mode} className="relative">
              <input
                id={id}
                type="radio"
                name="accountMode"
                value={mode}
                defaultChecked={mode === defaultValue && !unavailable}
                disabled={unavailable}
                aria-describedby={`${id}-help`}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={cn(
                  'flex h-full min-h-11 cursor-pointer flex-col gap-1.5 rounded-xl border border-border bg-card p-3.5 text-sm transition-colors motion-reduce:transition-none',
                  'hover:bg-muted/40 peer-focus-visible:ring-2 peer-focus-visible:ring-ring',
                  'peer-checked:border-foreground peer-checked:bg-accent/50',
                  'peer-disabled:cursor-not-allowed peer-disabled:bg-muted/30 peer-disabled:opacity-60',
                  error && 'border-destructive/60',
                )}
              >
                <span className="flex flex-wrap items-center justify-between gap-2 font-medium text-foreground">
                  <span>{t(`${mode}.label`)}</span>
                  {unavailable && (
                    <Badge variant="secondary" className="text-[11px] font-normal">
                      {t('unavailableBadge')}
                    </Badge>
                  )}
                </span>
                <span id={`${id}-help`} className="text-xs leading-relaxed text-muted-foreground">
                  {t(`${mode}.help`)}
                </span>
              </label>
            </div>
          );
        })}
      </div>
      {error && (
        <p id="invite-account-mode-error" role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function CopyLink({ link }: { link: string }): React.JSX.Element {
  const t = useTranslations('Users');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    (): (() => void) => (): void => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout((): void => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="space-y-1.5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          readOnly
          value={link}
          aria-label={t('invitations.linkLabel')}
          className="min-h-11 flex-1 font-mono text-xs"
          onFocus={(event): void => event.currentTarget.select()}
        />
        <Button type="button" className="min-h-11 min-w-36 shrink-0" onClick={copy}>
          {copied ? (
            <Check aria-hidden="true" className="size-4" />
          ) : (
            <Copy aria-hidden="true" className="size-4" />
          )}
          <span>{copied ? t('invitations.copied') : t('invitations.copy')}</span>
        </Button>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {copied ? t('invitations.copied') : ''}
      </p>
    </div>
  );
}

export function InvitationsPanel({
  roles,
  invitations,
  adminAuthAvailable,
}: {
  roles: TenantRoleReadModel[];
  invitations: InvitationReadModel[];
  /** False when server admin auth is unavailable: generated-email accounts cannot be created. */
  adminAuthAvailable: boolean;
}): React.JSX.Element {
  const t = useTranslations('Users');
  const format = useFormatter();
  const [page, setPage] = useState(0);
  const [state, action, pending] = useActionState(
    async (previous: InvitationActionState, data: FormData): Promise<InvitationActionState> =>
      createInvitationAction(previous, data),
    { success: false, message: null, revision: 0 } satisfies InvitationActionState,
  );
  const errors = state.fieldErrors;
  const roleItems = roles.map((role): { value: string; label: string } => ({
    value: role.id,
    label: role.name,
  }));
  const expiryItems = INVITATION_EXPIRY_OPTIONS.map((days): { value: string; label: string } => ({
    value: String(days),
    label: t('invitations.expiryDays', { count: days }),
  }));

  const total = invitations.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const startIndex = safePage * PAGE_SIZE;
  const visibleInvitations = invitations.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div className="space-y-8">
      <section aria-labelledby="users-invitations-heading" className="space-y-5">
        <div className="space-y-1">
          <h2 id="users-invitations-heading" className="text-lg font-semibold tracking-tight">
            {t('invitations.title')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('invitations.description')}</p>
        </div>

        {roles.length === 0 ? (
          <p role="status" className="py-3 text-sm text-muted-foreground">
            {t('invitations.noRoles')}
          </p>
        ) : (
          <form action={action} aria-busy={pending} className="space-y-6">
            <TenantIdField />
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="invite-role">{t('invitations.role')}</Label>
                <Select
                  name="roleId"
                  items={roleItems}
                  defaultValue={state.values?.roleId || roles[0]?.id}
                >
                  <SelectTrigger
                    id="invite-role"
                    className="min-h-11 w-full"
                    aria-invalid={Boolean(errors?.roleId)}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role): React.JSX.Element => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors?.roleId && (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.roleId}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="invite-expiry">{t('invitations.expiry')}</Label>
                <Select
                  name="expiresInDays"
                  items={expiryItems}
                  defaultValue={
                    state.values?.expiresInDays || String(INVITATION_DEFAULT_EXPIRY_DAYS)
                  }
                >
                  <SelectTrigger
                    id="invite-expiry"
                    className="min-h-11 w-full"
                    aria-invalid={Boolean(errors?.expiresInDays)}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {expiryItems.map((item): React.JSX.Element => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors?.expiresInDays && (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.expiresInDays}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="invite-max-uses">{t('invitations.maxUses')}</Label>
                <Input
                  id="invite-max-uses"
                  name="maxUses"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={INVITATION_MAX_USES}
                  step={1}
                  required
                  defaultValue={state.values?.maxUses || String(INVITATION_DEFAULT_MAX_USES)}
                  className="min-h-11 tabular-nums"
                  aria-invalid={Boolean(errors?.maxUses)}
                />
                {errors?.maxUses && (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.maxUses}
                  </p>
                )}
              </div>
            </div>

            <AccountModeFieldset
              key={state.revision}
              defaultValue={
                state.values?.accountMode ||
                (adminAuthAvailable ? INVITATION_DEFAULT_ACCOUNT_MODE : 'REAL_EMAIL')
              }
              error={errors?.accountMode}
              adminAuthAvailable={adminAuthAvailable}
            />

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" className="min-h-11" disabled={pending} aria-busy={pending}>
                {pending ? t('invitations.creating') : t('invitations.create')}
              </Button>
              {state.message && !state.success && (
                <p role="alert" className="text-sm text-destructive">
                  {state.message}
                </p>
              )}
            </div>
          </form>
        )}

        {state.success && state.link && (
          <div role="status" className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-sm font-semibold">{t('invitations.linkTitle')}</p>
            <p suppressHydrationWarning className="text-xs text-muted-foreground tabular-nums">
              {t('invitations.linkWarning')}
              {state.expiresAt &&
                ' ' +
                  t('invitations.linkExpires', {
                    date: format.dateTime(new Date(state.expiresAt), {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }),
                  })}
            </p>
            <CopyLink link={state.link} />
          </div>
        )}
      </section>

      <section aria-labelledby="users-invitations-history" className="space-y-4 border-t pt-8">
        <h3 id="users-invitations-history" className="text-base font-semibold tracking-tight">
          {t('invitations.historyTitle')}
        </h3>

        {invitations.length === 0 ? (
          <p role="status" className="py-3 text-sm text-muted-foreground">
            {t('invitations.empty')}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">{t('invitations.role')}</TableHead>
                  <TableHead>{t('invitations.accountMode.header')}</TableHead>
                  <TableHead>{t('invitations.statusHeader')}</TableHead>
                  <TableHead>{t('invitations.expires')}</TableHead>
                  <TableHead className="text-right tabular-nums">{t('invitations.uses')}</TableHead>
                  <TableHead className="pr-4 text-right">
                    <span className="sr-only">{t('common.actions')}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleInvitations.map((invitation): React.JSX.Element => (
                  <TableRow key={invitation.id}>
                    <TableCell className="py-3 pl-5 align-middle font-medium">
                      {invitation.roleName}
                    </TableCell>
                    <TableCell className="py-3 align-middle">
                      <Badge variant="outline">
                        {t(`invitations.accountMode.${invitation.accountMode}.label`)}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 align-middle">
                      <Badge variant={invitation.status === 'ACTIVE' ? 'default' : 'secondary'}>
                        {t(`invitations.status.${invitation.status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell
                      suppressHydrationWarning
                      className="py-3 align-middle whitespace-nowrap text-muted-foreground tabular-nums"
                    >
                      {format.dateTime(new Date(invitation.expiresAt), {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </TableCell>
                    <TableCell className="py-3 text-right align-middle font-medium tabular-nums">
                      {invitation.useCount} / {invitation.maxUses}
                    </TableCell>
                    <TableCell className="py-3 pr-4 text-right align-middle">
                      {invitation.status === 'ACTIVE' && (
                        <RevokeButton invitationId={invitation.id} />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 sm:px-5">
                <p className="text-xs text-muted-foreground tabular-nums">
                  {t('invitations.showing', {
                    from: startIndex + 1,
                    to: Math.min(startIndex + PAGE_SIZE, total),
                    total,
                  })}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-10"
                    disabled={safePage === 0}
                    onClick={(): void => setPage((p): number => Math.max(0, p - 1))}
                  >
                    {t('invitations.previous')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-10"
                    disabled={safePage >= totalPages - 1}
                    onClick={(): void => setPage((p): number => Math.min(totalPages - 1, p + 1))}
                  >
                    {t('invitations.next')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
