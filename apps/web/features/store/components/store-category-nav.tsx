'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PublicCategoryReadModel } from '@canaldigital/packages/core';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface StoreCategoryNavProps {
  categories: PublicCategoryReadModel[];
  currentCategorySlug?: string;
  currentQuery?: string;
  labels: {
    categories: string;
    allProducts: string;
    noCategories: string;
  };
}

export function StoreCategoryNav({
  categories,
  currentCategorySlug,
  currentQuery,
  labels,
}: StoreCategoryNavProps): React.JSX.Element {
  const listRef = React.useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  const updateScrollHints = React.useCallback((): void => {
    const el = listRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  React.useEffect((): (() => void) => {
    updateScrollHints();
    const el = listRef.current;
    if (!el) return (): void => undefined;
    el.addEventListener('scroll', updateScrollHints, { passive: true });
    window.addEventListener('resize', updateScrollHints);
    return (): void => {
      el.removeEventListener('scroll', updateScrollHints);
      window.removeEventListener('resize', updateScrollHints);
    };
  }, [categories.length, updateScrollHints]);

  const scrollByAmount = (delta: number): void => {
    listRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const buildHref = (categorySlug?: string): string => {
    const params = new URLSearchParams();
    if (currentQuery) params.set('q', currentQuery);
    if (categorySlug) params.set('category', categorySlug);
    const qs = params.toString();
    return qs ? `?${qs}` : '?';
  };

  return (
    <nav className="relative min-w-0 w-full" aria-label={labels.categories}>
      <h2 className="sr-only">{labels.categories}</h2>

      {categories.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.noCategories}</p>
      ) : (
        <div className="relative flex items-center">
          {canScrollLeft && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-background to-transparent"
              />
              <button
                type="button"
                aria-label="‹"
                onClick={(): void => scrollByAmount(-220)}
                className="absolute left-0 z-20 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
              </button>
            </>
          )}

          <ul
            ref={listRef}
            className="flex w-full items-center gap-2 overflow-x-auto scroll-smooth overscroll-x-contain py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <li className="shrink-0">
              <Link
                href={buildHref()}
                scroll={false}
                aria-current={!currentCategorySlug ? 'page' : undefined}
                className={cn(
                  buttonVariants({ variant: !currentCategorySlug ? 'default' : 'outline' }),
                  'min-h-10 rounded-full px-4 focus-visible:ring-2 focus-visible:ring-ring',
                )}
              >
                {labels.allProducts}
              </Link>
            </li>

            {categories.map((category): React.JSX.Element => {
              const isActive = category.slug === currentCategorySlug;
              return (
                <li key={category.slug} className="shrink-0">
                  <Link
                    href={buildHref(isActive ? undefined : category.slug)}
                    scroll={false}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      buttonVariants({ variant: isActive ? 'default' : 'outline' }),
                      'min-h-10 rounded-full px-4 focus-visible:ring-2 focus-visible:ring-ring',
                    )}
                  >
                    {category.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          {canScrollRight && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-background to-transparent"
              />
              <button
                type="button"
                aria-label="›"
                onClick={(): void => scrollByAmount(220)}
                className="absolute right-0 z-20 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
