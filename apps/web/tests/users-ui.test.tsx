import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import type { InvitationReadModel, TenantRoleReadModel } from '@canaldigital/packages/core';
import { RolesPanel } from '@/features/users/components/roles-panel';
import { InvitationsPanel } from '@/features/users/components/invitations-panel';
import es from '@/messages/es.json';

vi.mock('@/features/users/actions/roles.actions', (): object => ({
  createTenantRoleAction: vi.fn(),
  updateTenantRoleAction: vi.fn(),
  deleteTenantRoleAction: vi.fn(),
}));
vi.mock('@/features/users/actions/invitations.actions', (): object => ({
  createInvitationAction: vi.fn(),
  revokeInvitationAction: vi.fn(),
}));
vi.mock('@/features/dashboard/components/tenant-scope', (): object => ({
  TenantIdField: (): React.JSX.Element => <input type="hidden" name="tenantId" value="t-1" />,
}));

const roles: TenantRoleReadModel[] = [
  {
    id: 'r-default',
    name: 'Vendedor',
    permissions: ['VIEW_ORDERS'],
    isSystem: true,
    memberCount: 2,
    createdAt: '2026-11-04T12:00:00Z',
  },
  {
    id: 'r-custom',
    name: 'Bodega',
    permissions: ['VIEW_CATALOG'],
    isSystem: false,
    memberCount: 0,
    createdAt: '2026-11-05T12:00:00Z',
  },
];

const invitations: InvitationReadModel[] = Array.from(
  { length: 10 },
  (_, index): InvitationReadModel => ({
    id: `inv-${index + 1}`,
    roleId: 'r-default',
    roleName: `Rol ${index + 1}`,
    accountMode: 'REAL_EMAIL',
    status: index === 0 ? 'ACTIVE' : 'EXPIRED',
    expiresAt: '2026-11-21T09:37:00Z',
    useCount: 0,
    maxUses: 1,
    createdAt: '2026-11-14T09:37:00Z',
    revokedAt: null,
  }),
);

describe('users roles and invitations UI', (): void => {
  it('renders RolesPanel with tabular-nums and a disabled delete action for default roles', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <RolesPanel roles={roles} />
      </NextIntlClientProvider>,
    );
    expect(html).toContain('tabular-nums');
    expect(html).toContain('aria-label="Editar el rol Vendedor"');
    expect(html).toContain('aria-label="El rol predeterminado Vendedor no se puede eliminar"');
    expect(html).toContain('aria-label="Eliminar el rol Bodega"');
  });

  it('hides raw env var names, uses neutral selection styling, and paginates invitation history', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <InvitationsPanel roles={roles} invitations={invitations} adminAuthAvailable={false} />
      </NextIntlClientProvider>,
    );
    expect(html).not.toContain('SUPABASE_SERVICE_ROLE_KEY');
    expect(html).toContain('No disponible');
    expect(html).toContain('peer-checked:border-foreground');
    expect(html).not.toContain('peer-checked:border-primary');
    expect(html).toContain('Mostrando 1–8 de 10');
    expect(html).toContain('Rol 8');
    expect(html).not.toContain('Rol 9');
    expect(html).toContain('0 / 1');
  });
});
