import { renderToStaticMarkup } from 'react-dom/server';
import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import es from '@/messages/es.json';
import { CatalogPagination } from '@/features/dashboard/components/catalog-pagination';
import { CatalogToolbar } from '@/features/dashboard/components/catalog-toolbar';
import { ProductCatalogTable } from '@/features/dashboard/components/product-catalog-table';
import { CategoryCatalogTable } from '@/features/dashboard/components/category-catalog-table';
import { parseCatalogQuery } from '@/features/dashboard/queries/catalog-query';

vi.mock('next-intl/server', (): object => ({
  getLocale: async (): Promise<string> => 'es',
  getTranslations: async (): Promise<ReturnType<typeof createTranslator>> =>
    createTranslator({ locale: 'es', messages: es.AdminCatalog }),
}));
vi.mock('@/features/products/components/product-card-actions', (): object => ({
  ProductCardActions: (): React.JSX.Element => <button type="button">Actions</button>,
}));
vi.mock('@/features/categories/components/category-card-actions', (): object => ({
  CategoryCardActions: (): React.JSX.Element => <button type="button">Actions</button>,
}));

describe('catalog presentation', (): void => {
  it('shows the selected product category by name in a flat auto-filtering toolbar without a redundant search button', async (): Promise<void> => {
    const id = '550e8400-e29b-41d4-a716-446655440000';
    const html = renderToStaticMarkup(
      await CatalogToolbar({
        kind: 'products',
        query: parseCatalogQuery({ q: 'tempera', category: id }, 'products'),
        categoryOptions: [{ id, name: 'Útiles escolares' }],
      }),
    );
    expect(html).toContain('Útiles escolares');
    expect(html).toContain(`name="category" value="${id}"`);
    expect(html).toContain('Limpiar filtros');
    expect(html).toContain('aria-label="Limpiar búsqueda"');
    expect(html).not.toContain('>Buscar<');
    expect(html).not.toContain('rounded-xl border bg-card p-4');
  });
  it('makes record 51 reachable and preserves filters in the next page URL', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await CatalogPagination({
        kind: 'products',
        query: parseCatalogQuery(
          {
            q: 'A&B',
            status: 'active',
            page: '2',
            category: '550e8400-e29b-41d4-a716-446655440000',
          },
          'products',
        ),
        totalItems: 51,
        totalPages: 3,
      }),
    );
    expect(html).toContain('26–50 de 51 resultados');
    expect(html).toContain('sticky bottom-0');
    expect(html).toContain(
      'q=A%26B&amp;status=active&amp;category=550e8400-e29b-41d4-a716-446655440000&amp;page=3',
    );
    expect(html).toContain('Página siguiente');
    expect(html).not.toContain('aria-current="page"');
  });
  it('shows complete names, grouped stock counts, 0-stock alerts, and actual currency without truncation', async (): Promise<void> => {
    const name = 'Un producto con un nombre completo considerablemente más largo que una tarjeta';
    const html = renderToStaticMarkup(
      await ProductCatalogTable({
        items: [
          {
            id: 'product',
            name,
            sku: 'SKU-51',
            categoryName: 'Categoría',
            priceCents: 12345,
            currency: 'EUR',
            stock: 51,
            status: 'out_of_stock',
            imageUrl: null,
          },
          {
            id: 'product-zero',
            name: 'Sacapuntas',
            sku: 'SAC-01',
            categoryName: 'Útiles',
            priceCents: 200000,
            currency: 'USD',
            stock: 0,
            status: 'active',
            imageUrl: null,
          },
          {
            id: 'product-high',
            name: 'Témpera',
            sku: 'TEM-01',
            categoryName: 'Arte',
            priceCents: 500,
            currency: 'USD',
            stock: 8976,
            status: 'active',
            imageUrl: null,
          },
        ],
      }),
    );
    expect(html).toContain(name);
    expect(html).toContain('SKU-51');
    expect(html).toContain('123,45');
    expect(html).toContain('2.000,00');
    expect(html).toContain('8.976');
    expect(html).toContain('Sin stock');
    expect(html).toContain('text-destructive');
    expect(html).toContain('€');
    expect(html).toContain('51 unidades');
    expect(html).toContain('Agotado');
    expect(html).not.toContain('line-clamp');
  });
  it('localizes missing descriptions, uses balanced proportions, and links product counts to filtered catalog', async (): Promise<void> => {
    const html = renderToStaticMarkup(
      await CategoryCatalogTable({
        items: [
          {
            id: 'category',
            name: 'Categoría completa',
            description: null,
            status: 'archived',
            productCount: 51,
          },
          {
            id: 'cat-empty',
            name: 'Vacía',
            description: 'Descripción de prueba muy extensa para verificar truncado limpio',
            status: 'active',
            productCount: 0,
          },
          {
            id: 'cat-large',
            name: 'Mayoristas',
            description: 'Catálogo masivo',
            status: 'active',
            productCount: 1240,
          },
        ],
      }),
    );
    expect(html).toContain('Sin descripción');
    expect(html).toContain('Archivado');
    expect(html).toContain('51 productos asociados');
    expect(html).toContain('1.240');
    expect(html).toContain('w-[22%]');
    expect(html).toContain('w-[38%]');
    expect(html).toContain('w-[12%] pr-10 text-right');
    expect(html).toContain('w-[20%]');
    expect(html).toContain('w-[8%]');
    expect(html).toContain('truncate');
    expect(html).toContain('tabular-nums');
    expect(html).toContain('/dashboard/catalog/categories/category/edit');
    expect(html).toContain('/dashboard/catalog/products?category=category');
    expect(html).toContain('/dashboard/catalog/products?category=cat-large');
    expect(html).not.toContain('/dashboard/catalog/products?category=cat-empty');
  });
});
