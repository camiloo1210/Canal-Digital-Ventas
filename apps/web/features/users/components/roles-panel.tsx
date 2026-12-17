'use client';

import { useActionState, useState } from 'react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { TenantRoleReadModel } from '@canaldigital/packages/core';
import { deleteTenantRoleAction } from '@/features/users/actions/roles.actions';
import { RoleForm, type RoleFormInitial } from '@/features/users/components/role-form';
import { INITIAL_USERS_STATE, type UsersActionState } from '@/features/users/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TenantIdField } from '@/features/dashboard/components/tenant-scope';

function DeleteRoleDialog({
  role,
  onClose,
}: {
  role: TenantRoleReadModel;
  onClose: () => void;
}): React.JSX.Element {
  const t = useTranslations('Users');
  const [state, action, pending] = useActionState(
    async (previous: UsersActionState, data: FormData): Promise<UsersActionState> => {
      const result = await deleteTenantRoleAction(previous, data);
      if (result.success) onClose();
      return result;
    },
    INITIAL_USERS_STATE,
  );
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{t('roles.deleteTitle', { name: role.name })}</DialogTitle>
        <DialogDescription>
          {role.memberCount > 0
            ? t('roles.deleteBlocked', { count: role.memberCount })
            : t('roles.deleteBody')}
        </DialogDescription>
      </DialogHeader>
      {state.message && !state.success && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <form action={action}>
        <TenantIdField />
        <input type="hidden" name="roleId" value={role.id} />
        <DialogFooter>
          <Button type="button" variant="outline" className="min-h-11" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            variant="destructive"
            className="min-h-11"
            disabled={pending || role.memberCount > 0}
          >
            {pending ? t('common.deleting') : t('roles.delete')}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

export function RolesPanel({ roles }: { roles: TenantRoleReadModel[] }): React.JSX.Element {
  const t = useTranslations('Users');
  const locale = useLocale();
  const format = useFormatter();
  const numberFormat = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const [editing, setEditing] = useState<RoleFormInitial | null>(null);
  const [deleting, setDeleting] = useState<TenantRoleReadModel | null>(null);

  return (
    <section aria-labelledby="users-roles-heading" className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 id="users-roles-heading" className="text-lg font-semibold tracking-tight">
            {t('roles.title')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('roles.description')}</p>
        </div>
        <Button
          type="button"
          className="min-h-11"
          onClick={(): void => setEditing({ roleId: null, name: '', permissions: [] })}
        >
          <Plus aria-hidden="true" className="size-4" />
          {t('roles.new')}
        </Button>
      </div>

      {roles.length === 0 ? (
        <p role="status" className="py-4 text-sm text-muted-foreground">
          {t('roles.empty')}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">{t('roles.name')}</TableHead>
                <TableHead>{t('roles.permissions')}</TableHead>
                <TableHead className="text-right tabular-nums">{t('roles.members')}</TableHead>
                <TableHead className="pl-6">{t('roles.createdAt')}</TableHead>
                <TableHead className="pr-4 text-right">
                  <span className="sr-only">{t('common.actions')}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.map((role): React.JSX.Element => (
                <TableRow key={role.id}>
                  <TableCell className="py-3 pl-5 align-middle font-medium">
                    <span>{role.name}</span>
                    {role.isSystem && (
                      <Badge variant="outline" className="ml-2">
                        {t('roles.defaultBadge')}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="py-3 align-middle">
                    <div className="flex max-w-md flex-wrap gap-1">
                      {role.permissions.map((permission): React.JSX.Element => (
                        <Badge key={permission} variant="secondary">
                          {t(`permissions.items.${permission}.label`)}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-right align-middle font-medium tabular-nums">
                    {numberFormat.format(role.memberCount)}
                  </TableCell>
                  <TableCell
                    suppressHydrationWarning
                    className="py-3 pl-6 align-middle whitespace-nowrap text-muted-foreground tabular-nums"
                  >
                    {format.dateTime(new Date(role.createdAt), { dateStyle: 'medium' })}
                  </TableCell>
                  <TableCell className="py-3 pr-4 text-right align-middle">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-10 focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label={t('roles.editLabel', { name: role.name })}
                        onClick={(): void =>
                          setEditing({
                            roleId: role.id,
                            name: role.name,
                            permissions: role.permissions,
                          })
                        }
                      >
                        <Pencil aria-hidden="true" className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={role.isSystem}
                        title={
                          role.isSystem
                            ? t('roles.deleteDefaultDisabled', { name: role.name })
                            : t('roles.deleteLabel', { name: role.name })
                        }
                        className="size-10 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35"
                        aria-label={
                          role.isSystem
                            ? t('roles.deleteDefaultDisabled', { name: role.name })
                            : t('roles.deleteLabel', { name: role.name })
                        }
                        onClick={(): void => {
                          if (!role.isSystem) setDeleting(role);
                        }}
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Sheet
        open={editing !== null}
        onOpenChange={(open): void => {
          if (!open) setEditing(null);
        }}
      >
        <SheetContent closeLabel={t('common.close')} className="data-[side=right]:sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{editing?.roleId ? t('roles.edit') : t('roles.new')}</SheetTitle>
            <SheetDescription>{t('roles.formHelp')}</SheetDescription>
          </SheetHeader>
          {editing && (
            <RoleForm
              key={editing.roleId ?? 'new'}
              initial={editing}
              onDone={(): void => setEditing(null)}
            />
          )}
        </SheetContent>
      </Sheet>

      <Dialog
        open={deleting !== null}
        onOpenChange={(open): void => {
          if (!open) setDeleting(null);
        }}
      >
        {deleting && (
          <DeleteRoleDialog
            key={deleting.id}
            role={deleting}
            onClose={(): void => setDeleting(null)}
          />
        )}
      </Dialog>
    </section>
  );
}
