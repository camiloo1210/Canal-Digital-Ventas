import { getTranslations } from 'next-intl/server';
import type { AdminCatalogCategoryOption, AdminCatalogQuery } from '@canaldigital/packages/core';
import type { CatalogKind } from '@/features/dashboard/queries/catalog-query';
import {
  CatalogToolbarForm,
  type SelectOption,
} from '@/features/dashboard/components/catalog-toolbar-form';

export async function CatalogToolbar({
  kind,
  query,
  categoryOptions,
}: {
  kind: CatalogKind;
  query: AdminCatalogQuery;
  categoryOptions: readonly AdminCatalogCategoryOption[] | null;
}): Promise<React.JSX.Element> {
  const t = await getTranslations('AdminCatalog');
  const statusKeys =
    kind === 'products'
      ? (['all', 'active', 'inactive', 'out_of_stock', 'archived'] as const)
      : (['all', 'active', 'inactive', 'archived'] as const);
  const selectedCategory = query.categoryId ?? '';
  const categories: SelectOption[] = [
    { value: '', label: t('allCategories') },
    ...(categoryOptions ?? []).map((category): SelectOption => ({
      value: category.id,
      label: category.name,
    })),
  ];
  if (selectedCategory && !categories.some((item): boolean => item.value === selectedCategory)) {
    categories.push({ value: selectedCategory, label: t('selectedCategoryUnavailable') });
  }
  const statuses: SelectOption[] = statusKeys.map((value): SelectOption => ({
    value,
    label: t(value),
  }));

  return (
    <CatalogToolbarForm
      key={JSON.stringify([query.q, query.status, selectedCategory, query.inventory])}
      kind={kind}
      initialQuery={query.q}
      initialCategory={selectedCategory}
      initialStatus={query.status}
      inventory={query.inventory}
      categories={categories}
      statuses={statuses}
      categoryOptionsUnavailable={categoryOptions === null}
      labels={{
        searchLabel: t(kind === 'products' ? 'searchProducts' : 'searchCategories'),
        searchPlaceholder: t(
          kind === 'products' ? 'searchProductPlaceholder' : 'searchCategoryPlaceholder',
        ),
        clearSearch: t('clearSearch'),
        categoryLabel: t('category'),
        statusLabel: t('status'),
        clearFilters: t('clear'),
        categoryOptionsUnavailable: t('categoryOptionsUnavailable'),
      }}
    />
  );
}
