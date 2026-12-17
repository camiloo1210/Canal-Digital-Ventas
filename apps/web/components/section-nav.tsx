'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SectionNavItem {
  /** DOM id of the section this entry jumps to. */
  id: string;
  label: string;
}

const SCROLL_SPY_OFFSET_PX = 148;

/**
 * In-page navigation for long dashboard screens with deterministic scroll-spy.
 * Always keeps the first section active near the top of the document and follows
 * the last section whose top edge has crossed the reading line during scrolling.
 */
export function SectionNav({
  label,
  items,
  variant = 'bar',
  className,
}: {
  label: string;
  items: readonly SectionNavItem[];
  variant?: 'bar' | 'rail';
  className?: string;
}): React.JSX.Element | null {
  const [activeId, setActiveId] = React.useState<string | null>(items[0]?.id ?? null);
  const ids = items.map((item): string => item.id).join('|');

  React.useEffect((): (() => void) | undefined => {
    const idList = ids.split('|').filter(Boolean);
    if (idList.length === 0 || typeof window === 'undefined') return undefined;

    let rafId: number | null = null;
    const syncActiveSection = (): void => {
      rafId = null;
      const targets = idList
        .map((id): HTMLElement | null => document.getElementById(id))
        .filter((element): element is HTMLElement => element !== null);
      if (targets.length === 0) return;

      if (window.scrollY < 40) {
        setActiveId(targets[0].id);
        return;
      }

      let current = targets[0].id;
      for (const target of targets) {
        const rect = target.getBoundingClientRect();
        if (rect.top <= SCROLL_SPY_OFFSET_PX) {
          current = target.id;
        } else {
          break;
        }
      }
      setActiveId(current);
    };

    const scheduleSync = (): void => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncActiveSection);
    };

    syncActiveSection();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    return (): void => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [ids]);

  if (items.length < 2) return null;

  const jump = (event: React.MouseEvent<HTMLAnchorElement>, id: string): void => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    window.history.replaceState(null, '', '#' + id);
    setActiveId(id);
  };

  return (
    <nav
      aria-label={label}
      className={cn(
        'sticky top-(--header-height) z-10 -mx-4 border-b border-border/70 bg-background/90 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/75 lg:-mx-6 lg:px-6',
        variant === 'rail' &&
          'lg:top-[calc(var(--header-height)+1.5rem)] lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none',
        className,
      )}
    >
      <ul
        className={cn(
          'flex gap-1 overflow-x-auto py-2',
          variant === 'rail' && 'lg:flex-col lg:overflow-visible lg:py-0',
        )}
      >
        {items.map((item): React.JSX.Element => {
          const active = item.id === activeId;
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={'#' + item.id}
                aria-current={active ? 'location' : undefined}
                onClick={(event): void => jump(event, item.id)}
                className={cn(
                  'flex min-h-11 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
                  active
                    ? 'bg-foreground font-medium text-background'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
