import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { PublicStoreLink } from '@/features/store-settings/components/public-store-link';
import { StoreSettingsForm } from '@/features/store-settings/components/store-settings-form';
import { resolvePublicStoreOrigin } from '@/features/iam/utils/store-url-origin';
import es from '@/messages/es.json';

vi.mock('@/features/store-settings/actions/store-settings.actions', (): object => ({
  updateStoreSettingsAction: vi.fn(),
}));
vi.mock('@/features/dashboard/components/tenant-scope', (): object => ({
  TenantIdField: (): React.JSX.Element => <input type="hidden" name="tenantId" value="t-1" />,
  TenantLink: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }): React.JSX.Element => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe('store customization UI', (): void => {
  it('hides local dev hosts and renders flat public store link controls', (): void => {
    const origin = resolvePublicStoreOrigin('localhost:3000', 'http');
    const url = `${origin}/store/canal-digital-ventas`;
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <PublicStoreLink url={url} openHref="/store/canal-digital-ventas" />
      </NextIntlClientProvider>,
    );
    expect(html).toContain('https://canaldigital.com/store/canal-digital-ventas');
    expect(html).not.toContain('localhost:3000');
    expect(html).toContain('href="/store/canal-digital-ventas"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('min-w-36');
  });

  it('renders flat sections, sticky preview, custom upload zones, tabular counters, and disabled save when unchanged', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" messages={es} timeZone="UTC">
        <StoreSettingsForm
          publicOrigin="https://canaldigital.com"
          initial={{
            name: 'Canal Digital',
            slug: 'canal-digital-ventas',
            description: 'Catálogo mayorista',
            logoUrl: 'https://example.supabase.co/storage/v1/object/public/stores/logo.png',
            bannerUrl: 'https://example.supabase.co/storage/v1/object/public/stores/banner.png',
            version: 1,
          }}
        />
      </NextIntlClientProvider>,
    );
    expect(html).toContain('lg:sticky lg:top-6');
    expect(html).toContain('aspect-square');
    expect(html).toContain('aspect-[3/1]');
    expect(html).toContain('class="sr-only"');
    expect(html).toContain('tabular-nums');
    expect(html).toContain('13/100');
    expect(html).toContain('20/50');
    expect(html).toContain('18/255');
    expect(html).toContain('Sin cambios');
    expect(html).toContain('disabled=""');
    expect(html).toContain('Describe tu tienda en un máximo de 255 caracteres.');
    expect(html).not.toContain('El nombre admite entre 3 y 100 caracteres');
  });
});
