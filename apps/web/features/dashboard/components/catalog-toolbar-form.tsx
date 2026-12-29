'use client';

import * as React from 'react';
import Form from 'next/form';
import { useFormStatus } from 'react-dom';
import { Loader2, Search, X } from 'lucide-react';
import { TenantLink as Link, TenantParamField } from '@/features/dashboard/components/tenant-scope';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import type { CatalogKind } from '@/features/dashboard/queries/catalog-query';
import type { CatalogInventoryQueue } from '@canaldigital/packages/core';
import { cn } from '@/lib/utils';

const DEBOUNCE_MS = 300;

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

function SearchLeadingIcon(): React.JSX.Element {
  const { pending } = useFormStatus();
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 flex w-10 items-center justify-center text-muted-foreground"
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
      ) : (
        <Search className="size-4" />
      )}
    </span>
  );
}

export interface CatalogToolbarFormProps {
  kind: CatalogKind;
  initialQuery: string;
  initialCategory: string;
  initialStatus: string;
  inventory?: CatalogInventoryQueue;
  categories: readonly SelectOption[];
  statuses: readonly SelectOption[];
  categoryOptionsUnavailable: boolean;
  labels: {
    searchLabel: string;
    searchPlaceholder: string;
    clearSearch: string;
    categoryLabel: string;
    statusLabel: string;
    clearFilters: string;
    categoryOptionsUnavailable: string;
  };
}

export function CatalogToolbarForm({
  kind,
  initialQuery,
  initialCategory,
  initialStatus,
  inventory,
  categories,
  statuses,
  categoryOptionsUnavailable,
  labels,
}: CatalogToolbarFormProps): React.JSX.Element {
  const [searchValue, setSearchValue] = React.useState(initialQuery);
  const [categoryValue, setCategoryValue] = React.useState(initialCategory);
  const [statusValue, setStatusValue] = React.useState(initialStatus);
  const formRef = React.useRef<HTMLFormElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const categoryInputRef = React.useRef<HTMLInputElement>(null);
  const statusInputRef = React.useRef<HTMLInputElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSubmittedRef = React.useRef(initialQuery);

  React.useEffect((): (() => void) => {
    return (): void => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const submitForm = (): void => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    formRef.current?.requestSubmit();
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const next = event.target.value;
    setSearchValue(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    const trimmed = next.trim();
    timerRef.current = setTimeout((): void => {
      if (trimmed === lastSubmittedRef.current) return;
      lastSubmittedRef.current = trimmed;
      formRef.current?.requestSubmit();
    }, DEBOUNCE_MS);
  };

  const handleClearSearch = (): void => {
    setSearchValue('');
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
    if (lastSubmittedRef.current !== '') {
      lastSubmittedRef.current = '';
      submitForm();
    }
  };

  const handleCategoryChange = (nextValue: string | null): void => {
    const value = nextValue ?? '';
    if (value === categoryValue) return;
    setCategoryValue(value);
    if (categoryInputRef.current) {
      categoryInputRef.current.value = value;
    }
    submitForm();
  };

  const handleStatusChange = (nextValue: string | null): void => {
    const value = nextValue ?? 'all';
    if (value === statusValue) return;
    setStatusValue(value);
    if (statusInputRef.current) {
      statusInputRef.current.value = value;
    }
    submitForm();
  };

  const hasActiveFilters = Boolean(
    initialQuery || initialStatus !== 'all' || (kind === 'products' && initialCategory),
  );

  return (
    <Form
      ref={formRef}
      action={'/dashboard/catalog/' + kind}
      scroll={false}
      role="search"
      aria-label={labels.searchLabel}
      onSubmit={(): void => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        lastSubmittedRef.current = searchValue.trim();
      }}
      className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center"
    >
      <TenantParamField />
      {kind === 'products' && (
        <input
          ref={categoryInputRef}
          type="hidden"
          name="category"
          defaultValue={initialCategory}
        />
      )}
      <input ref={statusInputRef} type="hidden" name="status" defaultValue={initialStatus} />
      {kind === 'products' && inventory && (
        <input type="hidden" name="inventory" value={inventory} />
      )}

      <div className="relative min-w-0 flex-1 sm:max-w-sm">
        <label htmlFor="catalog-search" className="sr-only">
          {labels.searchLabel}
        </label>
        <SearchLeadingIcon />
        <Input
          ref={inputRef}
          id="catalog-search"
          type="search"
          name="q"
          value={searchValue}
          onChange={handleSearchChange}
          maxLength={200}
          enterKeyHint="search"
          placeholder={labels.searchPlaceholder}
          className="h-11 bg-card pl-10 pr-11 text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {searchValue.length > 0 && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label={labels.clearSearch}
            className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-lg text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        className={cn(
          'min-w-0',
          kind === 'products' ? 'grid grid-cols-2 gap-2.5 sm:flex' : 'sm:w-44',
        )}
      >
        {kind === 'products' && (
          <div className="w-full min-w-0 sm:w-52">
            <Select value={categoryValue} items={categories} onValueChange={handleCategoryChange}>
              <SelectTrigger
                id="catalog-category"
                aria-label={labels.categoryLabel}
                className="min-h-11 h-11 w-full min-w-0 max-w-full bg-card text-[13px] sm:text-sm"
              >
                <SelectValue className="min-w-0 overflow-hidden" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category): React.JSX.Element => (
                  <SelectItem key={category.value} value={category.value} className="min-h-11">
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="w-full min-w-0 sm:w-44">
          <Select value={statusValue} items={statuses} onValueChange={handleStatusChange}>
            <SelectTrigger
              id="catalog-status"
              aria-label={labels.statusLabel}
              className="min-h-11 h-11 w-full min-w-0 max-w-full bg-card text-[13px] sm:text-sm"
            >
              <SelectValue className="min-w-0 overflow-hidden" />
            </SelectTrigger>
            <SelectContent>
              {statuses.map((status): React.JSX.Element => (
                <SelectItem key={status.value} value={status.value} className="min-h-11">
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasActiveFilters && (
        <Link
          href={'/dashboard/catalog/' + kind}
          className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {labels.clearFilters}
        </Link>
      )}

      {kind === 'products' && categoryOptionsUnavailable && (
        <p role="status" className="basis-full text-xs text-muted-foreground">
          {labels.categoryOptionsUnavailable}
        </p>
      )}
    </Form>
  );
}
