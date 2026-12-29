'use client';

import * as React from 'react';
import { TenantLink as Link } from '@/features/dashboard/components/tenant-scope';
import { useLocale, useTranslations } from 'next-intl';
import type { IntelligenceProductResult, IntelligenceSignal } from '@canaldigital/packages/core';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { HorizontalControlRail } from '@/components/ui/horizontal-control-rail';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  intelligenceMoney,
  intelligencePercent,
} from '@/features/dashboard/components/business-intelligence-format';

type ProductSort = 'revenue' | 'units' | 'profit' | 'coverage' | 'lowestProfit';
const sorts: readonly ProductSort[] = ['revenue', 'units', 'profit', 'lowestProfit', 'coverage'];
const signals: readonly IntelligenceSignal[] = [
  'outOfStock',
  'restock',
  'noSales',
  'lowMargin',
  'healthy',
  'inactive',
  'variants',
];
function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();
}

/** Presentation-only sorting/search. Commercial signals and quantities come from Core. */
export function visibleIntelligenceProducts(
  products: readonly IntelligenceProductResult[],
  search: string,
  signal: IntelligenceSignal | 'all',
  sort: ProductSort,
): IntelligenceProductResult[] {
  const needle = normalize(search.trim());
  return products
    .filter(
      (product): boolean =>
        (signal === 'all' || product.signal === signal) &&
        normalize(`${product.name} ${product.sku} ${product.category}`).includes(needle),
    )
    .sort((a, b): number => {
      if (sort === 'coverage')
        return (
          (a.coverageDays ?? Infinity) - (b.coverageDays ?? Infinity) ||
          a.name.localeCompare(b.name)
        );
      if (sort === 'lowestProfit')
        return a.estimatedProfitCents - b.estimatedProfitCents || a.name.localeCompare(b.name);
      const key =
        sort === 'units'
          ? 'unitsSold'
          : sort === 'profit'
            ? 'estimatedProfitCents'
            : 'revenueCents';
      return b[key] - a[key] || a.name.localeCompare(b.name);
    });
}

function ProductsTable({
  products,
  currency,
  inventory,
  empty,
  hasActiveFilters,
  onClearFilters,
}: {
  products: readonly IntelligenceProductResult[];
  currency: string;
  inventory: boolean;
  empty: string;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const locale = useLocale();
  const numberFormat = new Intl.NumberFormat(locale, { useGrouping: 'always' });
  const columns = inventory
    ? (['product', 'stock', 'coverage', 'suggested', 'signal'] as const)
    : (['product', 'units', 'revenue', 'profit', 'margin', 'signal'] as const);
  return (
    <div className="min-w-0">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column): React.JSX.Element => (
              <TableHead
                key={column}
                className={
                  column === 'product'
                    ? ''
                    : column === 'signal'
                      ? 'pl-6'
                      : 'text-right tabular-nums'
                }
              >
                {t(column)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product): React.JSX.Element => (
            <TableRow key={product.id}>
              <TableCell className="min-w-40 max-w-64 py-3 align-middle whitespace-normal">
                <Link
                  href={`/dashboard/catalog/products/${product.id}/edit`}
                  className="inline-flex min-h-11 items-center font-medium leading-5 text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {product.name}
                </Link>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  <span className="font-mono">{product.sku}</span> · {product.category}
                </p>
              </TableCell>
              {inventory ? (
                <>
                  <TableCell className="py-3 text-right align-middle tabular-nums">
                    {product.hasVariants ? t('unavailable') : numberFormat.format(product.stock)}
                  </TableCell>
                  <TableCell className="py-3 text-right align-middle tabular-nums">
                    {product.coverageDays === null
                      ? t('unavailable')
                      : t('daysShort', { count: product.coverageDays })}
                  </TableCell>
                  <TableCell className="py-3 text-right align-middle font-medium tabular-nums">
                    {product.restockUnits > 0
                      ? numberFormat.format(product.restockUnits)
                      : t('unavailable')}
                  </TableCell>
                </>
              ) : (
                <>
                  <TableCell className="py-3 text-right align-middle tabular-nums">
                    {numberFormat.format(product.unitsSold)}
                  </TableCell>
                  <TableCell className="py-3 text-right align-middle tabular-nums">
                    {intelligenceMoney(product.revenueCents, currency, locale)}
                  </TableCell>
                  <TableCell
                    className={`py-3 text-right align-middle tabular-nums ${product.estimatedProfitCents < 0 ? 'text-destructive' : ''}`}
                  >
                    {intelligenceMoney(product.estimatedProfitCents, currency, locale)}
                  </TableCell>
                  <TableCell className="py-3 text-right align-middle tabular-nums">
                    {product.marginBps === null
                      ? t('unavailable')
                      : intelligencePercent(product.marginBps, locale)}
                  </TableCell>
                </>
              )}
              <TableCell className="py-3 pl-6 align-middle">
                <Badge
                  variant={product.signal === 'outOfStock' ? 'destructive' : 'secondary'}
                  className={
                    product.signal === 'restock'
                      ? 'bg-warning/15 text-foreground'
                      : product.signal === 'noSales'
                        ? 'bg-chart-5/15 text-foreground'
                        : undefined
                  }
                >
                  {t(`signals.${product.signal}`)}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
          {products.length === 0 && (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-10 text-center">
                <p className="text-sm text-muted-foreground">{empty}</p>
                {hasActiveFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-3 min-h-11"
                    onClick={onClearFilters}
                  >
                    {t('clearFilters')}
                  </Button>
                ) : (
                  <Button
                    nativeButton={false}
                    role="link"
                    variant="outline"
                    className="mt-3 min-h-11"
                    render={<Link href="/dashboard/catalog/products" />}
                  >
                    {t('reviewCatalog')}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export function BusinessIntelligenceProducts({
  products,
  currency,
  defaultView = 'performance',
}: {
  products: readonly IntelligenceProductResult[];
  currency: string;
  defaultView?: 'performance' | 'inventory';
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const [search, setSearch] = React.useState('');
  const [signal, setSignal] = React.useState<IntelligenceSignal | 'all'>('all');
  const [sort, setSort] = React.useState<ProductSort>(
    defaultView === 'inventory' ? 'coverage' : 'revenue',
  );
  const [page, setPage] = React.useState(0);
  const visible = visibleIntelligenceProducts(products, search, signal, sort);
  const pageIndex = Math.min(page, Math.max(0, Math.ceil(visible.length / 20) - 1));
  const rows = visible.slice(pageIndex * 20, (pageIndex + 1) * 20);
  const hasActiveFilters = Boolean(search.trim()) || signal !== 'all';

  const clearFilters = (): void => {
    setSearch('');
    setSignal('all');
    setPage(0);
  };

  return (
    <Card id="bi-products" className="min-w-0 scroll-mt-20 sm:[--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardTitle>{t('productsTitle')}</CardTitle>
        <CardDescription>{t('productsHelp')}</CardDescription>
      </CardHeader>
      <CardContent className="min-w-0 space-y-5">
        <div className="grid grid-cols-2 items-end gap-2.5 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div className="col-span-2 grid min-w-0 gap-2 lg:col-span-1">
            <Label htmlFor="bi-search">{t('search')}</Label>
            <Input
              id="bi-search"
              type="search"
              value={search}
              onChange={(event: React.ChangeEvent<HTMLInputElement>): void => {
                setSearch(event.target.value);
                setPage(0);
              }}
              className="min-h-11"
            />
          </div>
          <div className="grid min-w-0 gap-2">
            <Label htmlFor="bi-signal">{t('signal')}</Label>
            <Select
              value={signal}
              items={[
                { value: 'all', label: t('all') },
                ...signals.map((value): { value: string; label: string } => ({
                  value,
                  label: t(`signals.${value}`),
                })),
              ]}
              onValueChange={(value: string | null): void => {
                const next =
                  value === 'all' ? 'all' : signals.find((item): boolean => item === value);
                if (next !== undefined) {
                  setSignal(next);
                  setPage(0);
                }
              }}
            >
              <SelectTrigger id="bi-signal" className="min-h-11 w-full min-w-0 max-w-full">
                <SelectValue className="min-w-0 overflow-hidden" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="min-h-11">
                  {t('all')}
                </SelectItem>
                {signals.map((value): React.JSX.Element => (
                  <SelectItem key={value} value={value} className="min-h-11">
                    {t(`signals.${value}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid min-w-0 gap-2">
            <Label htmlFor="bi-sort">{t('sort')}</Label>
            <Select
              value={sort}
              items={sorts.map((value): { value: string; label: string } => ({
                value,
                label: t(`sorts.${value}`),
              }))}
              onValueChange={(value: string | null): void => {
                const next = sorts.find((item): boolean => item === value);
                if (next !== undefined) {
                  setSort(next);
                  setPage(0);
                }
              }}
            >
              <SelectTrigger id="bi-sort" className="min-h-11 w-full min-w-0 max-w-full">
                <SelectValue className="min-w-0 overflow-hidden" />
              </SelectTrigger>
              <SelectContent>
                {sorts.map((value): React.JSX.Element => (
                  <SelectItem key={value} value={value} className="min-h-11">
                    {t(`sorts.${value}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Tabs defaultValue={defaultView} className="min-w-0 gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <HorizontalControlRail>
              <TabsList className="h-auto min-h-11" aria-label={t('catalogView')}>
                <TabsTrigger value="performance" className="min-h-11 shrink-0 px-4">
                  {t('performanceView')}
                </TabsTrigger>
                <TabsTrigger value="inventory" className="min-h-11 shrink-0 px-4">
                  {t('inventoryView')}
                </TabsTrigger>
              </TabsList>
            </HorizontalControlRail>
            <p role="status" className="text-xs text-muted-foreground tabular-nums">
              {t('results', { count: visible.length })}
            </p>
          </div>
          <TabsContent value="performance" className="min-w-0">
            <ProductsTable
              products={rows}
              currency={currency}
              inventory={false}
              empty={t(products.length === 0 ? 'noProducts' : 'noMatches')}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />
          </TabsContent>
          <TabsContent value="inventory" className="min-w-0">
            <p className="mb-3 text-sm text-muted-foreground">{t('inventoryViewHelp')}</p>
            <ProductsTable
              products={rows}
              currency={currency}
              inventory
              empty={t(products.length === 0 ? 'noProducts' : 'noMatches')}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />
          </TabsContent>
        </Tabs>
        {visible.length > 20 && (
          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={pageIndex === 0}
              onClick={(): void => setPage(pageIndex - 1)}
            >
              {t('previous')}
            </Button>
            <span className="text-sm tabular-nums">
              {t('page', { current: pageIndex + 1, total: Math.ceil(visible.length / 20) })}
            </span>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={(pageIndex + 1) * 20 >= visible.length}
              onClick={(): void => setPage(pageIndex + 1)}
            >
              {t('next')}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
