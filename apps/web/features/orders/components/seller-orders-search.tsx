'use client';

import * as React from 'react';
import Form from 'next/form';
import { useFormStatus } from 'react-dom';
import { Loader2, Search, X } from 'lucide-react';
import type { SellerOrderPriority } from '@canaldigital/packages/core';
import { Input } from '@/components/ui/input';

const DEBOUNCE_MS = 300;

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

export interface SellerOrdersSearchProps {
  initialQuery: string;
  status: string;
  priority: SellerOrderPriority;
  tenantId: string;
  searchLabel: string;
  placeholder: string;
  clearLabel: string;
}

export function SellerOrdersSearch({
  initialQuery,
  status,
  priority,
  tenantId,
  searchLabel,
  placeholder,
  clearLabel,
}: SellerOrdersSearchProps): React.JSX.Element {
  const [value, setValue] = React.useState(initialQuery);
  const formRef = React.useRef<HTMLFormElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSubmittedRef = React.useRef(initialQuery);

  React.useEffect((): (() => void) => {
    return (): void => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const submitNow = (nextTrimmed: string): void => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (nextTrimmed === lastSubmittedRef.current) return;
    lastSubmittedRef.current = nextTrimmed;
    formRef.current?.requestSubmit();
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const next = event.target.value;
    setValue(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    const trimmed = next.trim();
    timerRef.current = setTimeout((): void => {
      submitNow(trimmed);
    }, DEBOUNCE_MS);
  };

  const handleClear = (): void => {
    setValue('');
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
    submitNow('');
  };

  const handleSubmit = (): void => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    lastSubmittedRef.current = value.trim();
  };

  return (
    <Form
      ref={formRef}
      action="/dashboard/orders"
      scroll={false}
      role="search"
      aria-label={searchLabel}
      onSubmit={handleSubmit}
      className="relative w-full lg:w-80 xl:w-96"
    >
      <input type="hidden" name="tenant" value={tenantId} />
      {status !== 'all' && <input type="hidden" name="status" value={status} />}
      {priority !== 'all' && <input type="hidden" name="priority" value={priority} />}
      <label htmlFor="order-search" className="sr-only">
        {searchLabel}
      </label>
      <SearchLeadingIcon />
      <Input
        ref={inputRef}
        id="order-search"
        name="q"
        type="search"
        value={value}
        onChange={handleChange}
        maxLength={200}
        placeholder={placeholder}
        enterKeyHint="search"
        className="h-11 bg-card pl-10 pr-11 text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {value.length > 0 && (
        <button
          type="button"
          onClick={handleClear}
          aria-label={clearLabel}
          className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-lg text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </Form>
  );
}
