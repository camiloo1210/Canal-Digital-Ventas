import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { IntegrationsTabsShell } from '@/features/kivi/components/integrations-tabs-shell';
import es from '@/messages/es.json';

vi.mock('next/navigation', (): object => ({
  useRouter: (): { refresh: () => void } => ({ refresh: vi.fn() }),
}));
vi.mock('@/features/kivi/actions/kivi-connection.actions', (): object => ({
  pairKiviAction: vi.fn(),
  requestKiviSyncAction: vi.fn(),
  unlinkKiviAction: vi.fn(),
}));
vi.mock('@/features/kivi/actions/kivi-knowledge.actions', (): object => ({
  configureKiviKnowledgeAction: vi.fn(),
}));
vi.mock('@/features/kivi/actions/kivi-whatsapp.actions', (): object => ({
  configureKiviWhatsAppAction: vi.fn(),
}));
vi.mock('@/features/kivi/actions/kivi-notifications.actions', (): object => ({
  configureKiviNotificationsAction: vi.fn(),
}));
vi.mock('@/features/dashboard/components/tenant-scope', (): object => ({
  TenantIdField: (): React.JSX.Element => <input type="hidden" name="tenantId" value="t-1" />,
}));

const baseProps = {
  connection: {
    connectionId: 'conn-1',
    baseUrl: 'https://kivi.example.test',
    status: 'active' as const,
    lastReconciledAt: '2026-12-16T21:03:00Z',
    source: 'paired' as const,
  },
  knowledge: [
    {
      externalId: 'doc-1',
      name: 'política de envíos',
      status: 'indexed' as const,
      updatedAt: '2026-12-16T20:00:00Z',
    },
  ],
  knowledgeAvailable: true,
  maxDocuments: 10,
  messaging: {
    channel: 'connected' as const,
    account: { phoneNumberId: '1234567890', name: '+593 99 999 9999' },
    settings: {
      whatsappEnabled: true,
      widgetEnabled: false,
      templateName: 'order_status_update',
      language: 'es',
    },
    deliveries: Array.from(
      { length: 8 },
      (
        _,
        index,
      ): {
        eventId: string;
        channel: 'whatsapp';
        status: 'failed' | 'sent';
        updatedAt: string;
      } => ({
        eventId: `evt-${index + 1}`,
        channel: 'whatsapp' as const,
        status: index === 0 ? ('failed' as const) : ('sent' as const),
        updatedAt: '2026-12-16T21:00:00Z',
      }),
    ),
  },
  workerEnabled: true,
};

describe('integrations tabs UI', (): void => {
  it('renders real WAI-ARIA tabs and only shows the active connection panel with tabular-nums', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <IntegrationsTabsShell {...baseProps} />
      </NextIntlClientProvider>,
    );
    expect(html).toContain('role="tablist"');
    expect(html).toContain('id="integration-connection"');
    expect(html).not.toContain('id="integration-whatsapp"');
    expect(html).not.toContain('id="integration-deliveries"');
    expect(html).toContain('tabular-nums');
    expect(html).toContain('1/10');
  });

  it('paginates deliveries to 6 recent rows and offers human-friendly failure guidance', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <IntegrationsTabsShell {...baseProps} initialSection="integration-deliveries" />
      </NextIntlClientProvider>,
    );
    expect(html).toContain('id="integration-deliveries"');
    expect(html).toContain('Mostrando 1–6 de 8');
    expect(html).toContain('evt-1');
    expect(html).toContain('evt-6');
    expect(html).not.toContain('evt-7');
    expect(html).toContain('No se pudo entregar este aviso');
    expect(html).toContain('Revisar configuración');
    expect(html).toContain('divide-y divide-border');
  });
});
