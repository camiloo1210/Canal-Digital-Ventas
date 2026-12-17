'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const DEBOUNCE_MS = 300;

export function StoreDirectorySearch({ query }: { query: string }): React.JSX.Element {
  const t = useTranslations('BuyerDashboard');
  const router = useRouter();
  const [value, setValue] = React.useState(query);
  const [prevQuery, setPrevQuery] = React.useState(query);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  if (query !== prevQuery) {
    setPrevQuery(query);
    setValue(query);
  }

  React.useEffect(
    (): (() => void) => (): void => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const navigate = React.useCallback(
    (next: string): void => {
      const trimmed = next.trim().slice(0, 100);
      if (trimmed === query) return;
      const href = trimmed ? `/?storeSearch=${encodeURIComponent(trimmed)}` : '/';
      router.replace(href, { scroll: false });
    },
    [query, router],
  );

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const next = event.target.value;
    setValue(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout((): void => navigate(next), DEBOUNCE_MS);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (timerRef.current) clearTimeout(timerRef.current);
    navigate(value);
  };

  const handleClear = (): void => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setValue('');
    navigate('');
  };

  return (
    <form
      action="/"
      method="get"
      role="search"
      aria-label={t('search_stores_label')}
      onSubmit={handleSubmit}
      className="max-w-2xl"
    >
      <Label htmlFor="store-directory-search" className="sr-only">
        {t('search_stores_label')}
      </Label>
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="store-directory-search"
            type="search"
            name="storeSearch"
            value={value}
            onChange={handleChange}
            maxLength={100}
            placeholder={t('search_stores_placeholder')}
            className="h-11 rounded-xl bg-background pl-10 pr-10 focus-visible:ring-2 focus-visible:ring-ring"
          />
          {value && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={t('clear_store_search')}
              className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
        <Button
          type="submit"
          className="h-11 shrink-0 rounded-xl px-5 focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t('search_stores_button')}
        </Button>
      </div>
    </form>
  );
}
