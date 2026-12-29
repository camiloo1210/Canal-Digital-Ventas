import { HorizontalControlRail } from '@/components/ui/horizontal-control-rail';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import {
  DEMOGRAPHIC_MIN_BUCKET_SIZE,
  DEMOGRAPHIC_MIN_TOTAL_SAMPLES,
} from '@canaldigital/packages/core';
import { PageHeader } from '@/components/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { requireDashboardMember } from '@/features/dashboard/queries/dashboard-context.query';
import {
  getDemographicStatsReadRepository,
  isAdminAuthConfigured,
  getInvitationReadRepository,
  getMemberDirectoryReadRepository,
  getTenantRoleReadRepository,
} from '@/features/users/di/users.di';
import { TenantScope } from '@/features/dashboard/components/tenant-scope';
import {
  tenantParam,
  withTenant,
  type TenantSearchParams,
} from '@/features/dashboard/utils/tenant-scope';
import { RolesPanel } from '@/features/users/components/roles-panel';
import { InvitationsPanel } from '@/features/users/components/invitations-panel';
import { MembersPanel } from '@/features/users/components/members-panel';
import { DemographicsPanel } from '@/features/users/components/demographics-panel';

export async function UsersScreen({
  searchParams,
}: {
  searchParams: Promise<TenantSearchParams>;
}): Promise<React.JSX.Element> {
  const { userId, tenantId, member } = await requireDashboardMember(
    tenantParam((await searchParams).tenant),
  );
  // User management is reserved for the store owner, whatever a custom role grants.
  if (member.baseRole !== 'OWNER') redirect(withTenant('/dashboard?denied=1', tenantId));
  const [t, roles, invitations, members, stats] = await Promise.all([
    getTranslations('Users'),
    getTenantRoleReadRepository().listForOwner(userId, tenantId),
    getInvitationReadRepository().listForOwner(userId, tenantId),
    getMemberDirectoryReadRepository().listForOwner(userId, tenantId),
    getDemographicStatsReadRepository().findForOwner(userId, tenantId),
  ]);
  const adminAuthAvailable = isAdminAuthConfigured();

  return (
    <TenantScope tenantId={tenantId}>
      <div className="flex min-w-0 flex-1 flex-col">
        <PageHeader breadcrumbs={[{ label: t('title'), href: null }]} />
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 lg:px-8 lg:py-8">
          <header className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-balance sm:text-3xl">
              {t('title')}
            </h1>
            <p className="max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">
              {t('subtitle')}
            </p>
          </header>
          <Tabs defaultValue="roles" className="min-w-0 gap-6">
            <HorizontalControlRail>
              <TabsList
                className="h-auto w-max justify-start gap-1.5 bg-transparent p-0"
                aria-label={t('tabs.label')}
              >
                <TabsTrigger
                  value="roles"
                  className="min-h-11 shrink-0 gap-2 rounded-lg border border-transparent px-3.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring data-active:border-border data-active:bg-card data-active:shadow-xs"
                >
                  <span>{t('tabs.roles')}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{roles.length}</span>
                </TabsTrigger>
                <TabsTrigger
                  value="invitations"
                  className="min-h-11 shrink-0 gap-2 rounded-lg border border-transparent px-3.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring data-active:border-border data-active:bg-card data-active:shadow-xs"
                >
                  <span>{t('tabs.invitations')}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {invitations.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="members"
                  className="min-h-11 shrink-0 gap-2 rounded-lg border border-transparent px-3.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring data-active:border-border data-active:bg-card data-active:shadow-xs"
                >
                  <span>{t('tabs.members')}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {members.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="demographics"
                  className="min-h-11 shrink-0 rounded-lg border border-transparent px-3.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring data-active:border-border data-active:bg-card data-active:shadow-xs"
                >
                  {t('tabs.demographics')}
                </TabsTrigger>
              </TabsList>
            </HorizontalControlRail>
            <TabsContent value="roles" className="border-t pt-6">
              <RolesPanel roles={roles} />
            </TabsContent>
            <TabsContent value="invitations" className="border-t pt-6">
              <InvitationsPanel
                roles={roles}
                invitations={invitations}
                adminAuthAvailable={adminAuthAvailable}
              />
            </TabsContent>
            <TabsContent value="members" className="border-t pt-6">
              <MembersPanel
                members={members}
                roles={roles}
                adminAuthAvailable={adminAuthAvailable}
              />
            </TabsContent>
            <TabsContent value="demographics" className="border-t pt-6">
              <DemographicsPanel
                stats={stats}
                minBucket={DEMOGRAPHIC_MIN_BUCKET_SIZE}
                minTotal={DEMOGRAPHIC_MIN_TOTAL_SAMPLES}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </TenantScope>
  );
}
