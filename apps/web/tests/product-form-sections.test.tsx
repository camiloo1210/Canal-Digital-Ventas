import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import es from '@/messages/es.json';
import en from '@/messages/en.json';
import { ProductForm } from '@/features/products/components/product-form';
import { ProductFormFields } from '@/features/products/components/product-form-fields';
import {
  PRODUCT_FIELD_SECTION,
  PRODUCT_FORM_SECTIONS,
} from '@/features/products/components/product-form-sections';

vi.mock('@/features/products/actions/product-image-uploads.actions', (): object => ({
  createProductImageUploadsAction: vi.fn(),
}));
vi.mock('@/features/products/actions/products.actions', (): object => ({
  createProductAction: vi.fn(),
  updateProductAction: vi.fn(),
}));
vi.mock('@/features/dashboard/components/tenant-scope', (): object => ({
  useTenantId: (): string => 'tenant-1',
  TenantIdField: (): null => null,
  TenantLink: ({
    href,
    children,
    ...rest
  }: React.ComponentProps<'a'> & { href: string }): React.JSX.Element => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe('product form sections', (): void => {
  it('gives every navigable section a matching panel in the form', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" timeZone="America/Guayaquil" messages={es}>
        <ProductFormFields
          categories={[]}
          currency="USD"
          managed={false}
          revision={0}
          fieldErrors={{}}
          clearField={(): void => undefined}
        />
      </NextIntlClientProvider>,
    );
    for (const section of PRODUCT_FORM_SECTIONS)
      expect(html, section.id).toContain('id="' + section.id + '"');
  });

  it('renders real segmented tabs with only the active panel visible while keeping all fields mounted', (): void => {
    const html = renderToStaticMarkup(
      <NextIntlClientProvider locale="es" timeZone="America/Guayaquil" messages={es}>
        <ProductForm categories={[]} currency="USD" />
      </NextIntlClientProvider>,
    );
    expect(html).toContain('role="tablist"');
    for (const section of PRODUCT_FORM_SECTIONS) {
      expect(html).toContain(`role="tab"`);
      expect(html).toContain(`aria-controls="${section.id}"`);
      expect(html).toContain(`id="${section.id}"`);
    }
    expect(html).toMatch(/id="tab-section-basic"[^>]*aria-selected="true"/);
    expect(html).toMatch(/id="tab-section-wholesale"[^>]*aria-selected="false"/);
    expect(html).toMatch(/id="section-wholesale"[^>]*hidden=""/);
    expect(html).toContain('name="wholesaleMinQuantity"');
    expect(html).toContain('name="weightKg"');
  });

  it('maps every form field to a valid product section and translates every tab label', (): void => {
    const validIds = new Set<string>(PRODUCT_FORM_SECTIONS.map((s): string => s.id));
    for (const sectionId of Object.values(PRODUCT_FIELD_SECTION)) {
      expect(validIds.has(sectionId)).toBe(true);
    }
    for (const messages of [es, en])
      for (const section of PRODUCT_FORM_SECTIONS)
        expect(
          (messages.CatalogForms as Record<string, string>)[section.labelKey],
          section.labelKey,
        ).toBeTruthy();
  });
});
