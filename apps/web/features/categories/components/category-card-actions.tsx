'use client';

import { useTranslations } from 'next-intl';
import { useTenantId } from '@/features/dashboard/components/tenant-scope';
import { CatalogItemActions } from '@/features/dashboard/components/catalog-item-actions';
import {
  archiveCategoryAction,
  unarchiveCategoryAction,
} from '@/features/categories/actions/categories.actions';

export function CategoryCardActions({
  category,
}: {
  category: { id: string; name: string; status: string; productCount: number };
}): React.JSX.Element {
  const tenantId = useTenantId();
  const t = useTranslations('AdminCatalog');
  const hasProducts = category.productCount > 0;
  const productsHref = '/dashboard/catalog/products?category=' + encodeURIComponent(category.id);

  return (
    <CatalogItemActions
      name={category.name}
      editHref={'/dashboard/catalog/categories/' + category.id + '/edit'}
      archived={category.status === 'archived'}
      archiveAction={archiveCategoryAction.bind(null, category.id, tenantId)}
      restoreAction={unarchiveCategoryAction.bind(null, category.id, tenantId)}
      archiveBlockedReason={
        hasProducts
          ? t('archiveCategoryHasProducts', {
              count: category.productCount,
              name: category.name,
            })
          : undefined
      }
      archiveBlockedAction={
        hasProducts ? { label: t('viewProducts'), href: productsHref } : undefined
      }
    />
  );
}
