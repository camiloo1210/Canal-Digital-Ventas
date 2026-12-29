import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowUpRight, Box, PackageMinus, PackagePlus } from 'lucide-react';
import type { AdminCatalogQuery, AdminProductCatalogPage } from '@canaldigital/packages/core';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { catalogHref } from '@/features/dashboard/queries/catalog-query';
import { cn } from '@/lib/utils';

const queues = [
  {
    key: 'outOfStock',
    icon: PackageMinus,
    card: 'border-destructive/20 bg-destructive/5',
    accent: 'bg-destructive/10 text-destructive',
  },
  {
    key: 'restock',
    icon: PackagePlus,
    card: 'border-warning/30 bg-warning/5',
    accent: 'bg-warning/15 text-foreground',
  },
  {
    key: 'noSales',
    icon: Box,
    card: 'border-chart-5/25 bg-chart-5/5',
    accent: 'bg-chart-5/15 text-foreground',
  },
] as const;

export async function ProductInventoryQueues({
  inventory,
  query,
}: {
  inventory: AdminProductCatalogPage['inventory'];
  query: AdminCatalogQuery;
}): Promise<React.JSX.Element> {
  const [t, locale] = await Promise.all([getTranslations('AdminCatalog'), getLocale()]);
  const number = new Intl.NumberFormat(locale);
  const visibleQueues = inventory.canViewDemand ? queues : queues.slice(0, 1);
  const all = {
    ...query,
    q: '',
    status: 'all',
    page: 1,
    inventory: undefined,
    categoryId: undefined,
  } as const;

  return (
    <section aria-label={t('inventoryTitle')} className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="text-sm font-semibold">{t('inventoryTitle')}</h2>
        {query.inventory && (
          <Link
            href={catalogHref('products', { ...query, inventory: undefined }, 1)}
            className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {t('inventoryClear')}
          </Link>
        )}
      </div>
      <nav
        aria-label={t('inventoryQueues')}
        className={cn(
          'grid gap-2 sm:gap-4',
          inventory.canViewDemand ? 'grid-cols-3' : 'sm:max-w-sm',
        )}
      >
        {visibleQueues.map(({ key, icon: Icon, card, accent }): React.JSX.Element => (
          <Link
            key={key}
            href={catalogHref('products', { ...all, inventory: key })}
            aria-current={query.inventory === key ? 'page' : undefined}
            className={cn(
              'group flex min-w-0 flex-col gap-1.5 rounded-xl border p-2.5 outline-none transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-primary motion-reduce:transition-none sm:p-4',
              card,
            )}
          >
            <span className="flex items-center justify-between gap-1">
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-md sm:size-8',
                  accent,
                )}
              >
                <Icon className="size-3.5 sm:size-4" aria-hidden="true" />
              </span>
              <ArrowUpRight
                className="size-3 shrink-0 text-muted-foreground group-hover:text-primary sm:size-4"
                aria-hidden="true"
              />
            </span>
            <span className="text-xl leading-tight font-semibold tabular-nums [overflow-wrap:anywhere] sm:text-3xl">
              {number.format(inventory.counts[key])}
            </span>
            <span className="text-[13px] leading-tight font-medium [overflow-wrap:anywhere] sm:text-sm">
              {t(`inventoryQueue.${key}`)}
            </span>
            <span className="text-xs leading-tight text-muted-foreground tabular-nums">
              {t(`inventoryBasis.${key}`, {
                days: key === 'restock' ? inventory.leadTimeDays : inventory.days,
              })}
            </span>
          </Link>
        ))}
      </nav>
    </section>
  );
}
