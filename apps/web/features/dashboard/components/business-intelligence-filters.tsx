'use client';

import * as React from 'react';
import Form from 'next/form';
import { useLocale, useTranslations } from 'next-intl';
import { Calendar, Check, ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { IntelligenceQuery } from '@canaldigital/packages/core';
import { TenantLink as Link, TenantParamField } from '@/features/dashboard/components/tenant-scope';
import { CatalogSearchButton } from '@/features/dashboard/components/catalog-search-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DAY_MS,
  intelligenceRangeStart,
} from '@/features/dashboard/utils/business-intelligence-range';
import { cn } from '@/lib/utils';

const MAX_RANGE_DAYS = 366;

interface PresetOption {
  readonly key: string;
  readonly label: string;
  readonly href: string;
  readonly active: boolean;
}

/** Stable client identity across query navigations; only individual uncontrolled fields reset. */
export function BusinessIntelligenceFilters({
  query,
  maxDate,
}: {
  query: IntelligenceQuery;
  maxDate: string;
}): React.JSX.Element {
  const t = useTranslations('BusinessIntelligence');
  const locale = useLocale();
  const detailsRef = React.useRef<HTMLDetailsElement>(null);
  const summaryRef = React.useRef<HTMLElement>(null);
  const [rangeError, setRangeError] = React.useState<string | null>(null);

  const rangeFrom = intelligenceRangeStart(query);
  const isCustomRange = Boolean(query.endDate && rangeFrom);

  const shortDate = React.useMemo(
    (): Intl.DateTimeFormat =>
      new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }),
    [locale],
  );

  const activeLabel =
    isCustomRange && rangeFrom && query.endDate
      ? t('appliedPeriod', {
          from: shortDate.format(new Date(`${rangeFrom}T00:00:00Z`)),
          to: shortDate.format(new Date(`${query.endDate}T00:00:00Z`)),
        })
      : t('days', { count: query.days });

  const scenarioParams = `&leadTimeDays=${query.leadTimeDays}&targetCoverageDays=${query.targetCoverageDays}`;
  const presets: readonly PresetOption[] = ([7, 30, 90] as const).map((days): PresetOption => ({
    key: String(days),
    label: t('days', { count: days }),
    href: `/dashboard/business-intelligence?days=${days}${scenarioParams}`,
    active: !query.endDate && query.days === days,
  }));

  const closePopover = React.useCallback((): void => {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  }, []);

  React.useEffect((): (() => void) => {
    const handlePointerDown = (event: MouseEvent): void => {
      const root = detailsRef.current;
      if (!root?.open) return;
      if (event.target instanceof Node && !root.contains(event.target)) {
        root.open = false;
      }
    };
    const handleKeyDown = (event: KeyboardEvent): void => {
      const root = detailsRef.current;
      if (event.key === 'Escape' && root?.open) {
        root.open = false;
        summaryRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return (): void => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleCustomSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    const data = new FormData(event.currentTarget);
    const from = String(data.get('from') ?? '').trim();
    const to = String(data.get('to') ?? '').trim();

    if (from || to) {
      if (!from || !to) {
        event.preventDefault();
        setRangeError(t('customRangeInvalid'));
        return;
      }
      const startMs = Date.parse(`${from}T00:00:00Z`);
      const endMs = Date.parse(`${to}T00:00:00Z`);
      const days = Math.round((endMs - startMs) / DAY_MS) + 1;
      if (
        !Number.isFinite(startMs) ||
        !Number.isFinite(endMs) ||
        startMs > endMs ||
        to > maxDate ||
        days > MAX_RANGE_DAYS
      ) {
        event.preventDefault();
        setRangeError(t('customRangeInvalid'));
        return;
      }
    }

    setRangeError(null);
    closePopover();
  };

  return (
    <details id="bi-filters" ref={detailsRef} className="group relative min-w-0 max-w-full">
      <summary
        ref={summaryRef}
        aria-label={t('filters')}
        className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-sm font-medium text-foreground shadow-xs transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none [&::-webkit-details-marker]:hidden"
      >
        <Calendar className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="tabular-nums [overflow-wrap:anywhere]">{activeLabel}</span>
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>

      <div className="absolute right-0 top-full z-40 mt-2 max-h-[min(75svh,34rem)] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-lg">
        <div role="group" aria-label={t('period')} className="flex flex-col gap-0.5">
          {presets.map((preset): React.JSX.Element => (
            <Link
              key={preset.key}
              href={preset.href}
              aria-current={preset.active ? 'true' : undefined}
              onClick={closePopover}
              className={cn(
                'flex min-h-11 items-center justify-between rounded-lg px-2.5 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
                preset.active ? 'bg-accent/70 font-medium text-foreground' : 'text-foreground/85',
              )}
            >
              <span>{preset.label}</span>
              {preset.active && <Check className="size-4 text-primary" aria-hidden="true" />}
            </Link>
          ))}
        </div>

        <Form
          action="/dashboard/business-intelligence"
          scroll={false}
          onSubmit={handleCustomSubmit}
          aria-label={t('filters')}
          className="mt-3 space-y-3 border-t border-border pt-3"
        >
          <TenantParamField />
          <input type="hidden" name="days" value={String(query.days)} />
          <p className="text-xs font-medium text-muted-foreground">{t('customRange')}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="grid min-w-0 gap-1.5">
              <Label htmlFor="bi-from" className="text-xs">
                {t('dateFrom')}
              </Label>
              <Input
                key={`from-${rangeFrom ?? ''}`}
                id="bi-from"
                name="from"
                type="date"
                max={maxDate}
                defaultValue={rangeFrom ?? ''}
                onChange={(): void => setRangeError(null)}
                className="h-11 min-w-0 text-sm tabular-nums"
              />
            </div>
            <div className="grid min-w-0 gap-1.5">
              <Label htmlFor="bi-to" className="text-xs">
                {t('dateTo')}
              </Label>
              <Input
                key={`to-${query.endDate ?? ''}`}
                id="bi-to"
                name="to"
                type="date"
                max={maxDate}
                defaultValue={query.endDate ?? ''}
                onChange={(): void => setRangeError(null)}
                className="h-11 min-w-0 text-sm tabular-nums"
              />
            </div>
          </div>

          <details className="group/restock border-t border-border pt-2.5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{t('restockSettings')}</span>
              <span className="ml-auto tabular-nums">
                {t('daysShort', { count: query.leadTimeDays })} /{' '}
                {t('daysShort', { count: query.targetCoverageDays })}
              </span>
              <ChevronDown
                className="size-3.5 shrink-0 transition-transform group-open/restock:rotate-180 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </summary>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="grid min-w-0 gap-1.5">
                <Label htmlFor="bi-lead" className="text-xs">
                  {t('leadTime')}
                </Label>
                <Input
                  key={query.leadTimeDays}
                  id="bi-lead"
                  name="leadTimeDays"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={90}
                  step={1}
                  required
                  defaultValue={query.leadTimeDays}
                  className="h-11 min-w-0 text-sm tabular-nums"
                />
              </div>
              <div className="grid min-w-0 gap-1.5">
                <Label htmlFor="bi-coverage" className="text-xs">
                  {t('targetCoverage')}
                </Label>
                <Input
                  key={query.targetCoverageDays}
                  id="bi-coverage"
                  name="targetCoverageDays"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={90}
                  step={1}
                  required
                  defaultValue={query.targetCoverageDays}
                  className="h-11 min-w-0 text-sm tabular-nums"
                />
              </div>
            </div>
          </details>

          {rangeError && (
            <p role="alert" className="text-xs text-destructive">
              {rangeError}
            </p>
          )}
          <CatalogSearchButton label={t('apply')} pendingLabel={t('updating')} />
        </Form>
      </div>
    </details>
  );
}
