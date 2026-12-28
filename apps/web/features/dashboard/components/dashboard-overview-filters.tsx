'use client';

import * as React from 'react';
import Form from 'next/form';
import { useLocale, useTranslations } from 'next-intl';
import { Calendar, Check, ChevronDown } from 'lucide-react';
import type { DashboardOverviewPeriod } from '@canaldigital/packages/core';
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

function monthStartIso(maxDate: string): string {
  return `${maxDate.slice(0, 7)}-01`;
}

export function DashboardOverviewFilters({
  period,
  maxDate,
}: {
  period: DashboardOverviewPeriod;
  maxDate: string;
}): React.JSX.Element {
  const t = useTranslations('AdminOverview');
  const locale = useLocale();
  const detailsRef = React.useRef<HTMLDetailsElement>(null);
  const summaryRef = React.useRef<HTMLElement>(null);
  const [rangeError, setRangeError] = React.useState<string | null>(null);

  const rangeFrom = intelligenceRangeStart(period);
  const thisMonthStart = monthStartIso(maxDate);
  const isThisMonth = Boolean(
    period.endDate === maxDate && rangeFrom && rangeFrom === thisMonthStart,
  );
  const isCustomRange = Boolean(period.endDate) && !isThisMonth;

  const shortDate = React.useMemo(
    (): Intl.DateTimeFormat =>
      new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }),
    [locale],
  );

  const activeLabel = isThisMonth
    ? t('thisMonth')
    : isCustomRange && rangeFrom && period.endDate
      ? t('kpiPeriod', {
          from: shortDate.format(new Date(`${rangeFrom}T00:00:00Z`)),
          to: shortDate.format(new Date(`${period.endDate}T00:00:00Z`)),
        })
      : t('days', { count: period.days });

  const presets: readonly PresetOption[] = [
    {
      key: '7',
      label: t('days', { count: 7 }),
      href: '/dashboard?days=7',
      active: !period.endDate && period.days === 7,
    },
    {
      key: '30',
      label: t('days', { count: 30 }),
      href: '/dashboard?days=30',
      active: !period.endDate && period.days === 30,
    },
    {
      key: 'month',
      label: t('thisMonth'),
      href: `/dashboard?from=${thisMonthStart}&to=${maxDate}`,
      active: isThisMonth,
    },
    {
      key: '90',
      label: t('days', { count: 90 }),
      href: '/dashboard?days=90',
      active: !period.endDate && period.days === 90,
    },
  ];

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

    setRangeError(null);
    closePopover();
  };

  return (
    <details ref={detailsRef} className="group relative min-w-0 max-w-full">
      <summary
        ref={summaryRef}
        aria-label={t('filters')}
        className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-sm sm:gap-2 sm:px-3.5 font-medium text-foreground shadow-xs transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none [&::-webkit-details-marker]:hidden"
      >
        <Calendar className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="tabular-nums [overflow-wrap:anywhere]">{activeLabel}</span>
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>

      <div className="absolute left-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-lg sm:left-auto sm:right-0">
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
          action="/dashboard"
          scroll={false}
          onSubmit={handleCustomSubmit}
          aria-label={t('filters')}
          className="mt-3 space-y-3 border-t border-border pt-3"
        >
          <TenantParamField />
          <p className="text-xs font-medium text-muted-foreground">{t('customRange')}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="grid min-w-0 gap-1.5">
              <Label htmlFor="overview-from" className="text-xs">
                {t('dateFrom')}
              </Label>
              <Input
                key={`from-${rangeFrom ?? ''}`}
                id="overview-from"
                name="from"
                type="date"
                max={maxDate}
                defaultValue={rangeFrom ?? ''}
                onChange={(): void => setRangeError(null)}
                className="h-11 min-w-0 text-sm tabular-nums"
              />
            </div>
            <div className="grid min-w-0 gap-1.5">
              <Label htmlFor="overview-to" className="text-xs">
                {t('dateTo')}
              </Label>
              <Input
                key={`to-${period.endDate ?? ''}`}
                id="overview-to"
                name="to"
                type="date"
                max={maxDate}
                defaultValue={period.endDate ?? ''}
                onChange={(): void => setRangeError(null)}
                className="h-11 min-w-0 text-sm tabular-nums"
              />
            </div>
          </div>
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
