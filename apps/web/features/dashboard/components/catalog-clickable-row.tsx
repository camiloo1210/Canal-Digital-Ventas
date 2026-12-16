'use client';

import * as React from 'react';
import { TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

function triggerRowNavigation(event: React.MouseEvent<HTMLElement>, linkId: string): void {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  const target = event.target;
  if (
    target instanceof HTMLElement &&
    target.closest('a, button, input, select, textarea, [role="menu"], [role="menuitem"]')
  ) {
    return;
  }
  const selection = typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
  if (selection) return;
  const link = document.getElementById(linkId);
  if (link instanceof HTMLAnchorElement) {
    link.click();
  }
}

export function CatalogClickableRow({
  linkId,
  className,
  children,
}: {
  linkId: string;
  className?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <TableRow
      onClick={(event): void => triggerRowNavigation(event, linkId)}
      className={cn(
        'group cursor-pointer transition-colors hover:bg-muted/50 has-[a:focus-visible]:bg-muted/60 motion-reduce:transition-none',
        className,
      )}
    >
      {children}
    </TableRow>
  );
}

export function CatalogClickableCard({
  linkId,
  className,
  children,
}: {
  linkId: string;
  className?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <li
      onClick={(event): void => triggerRowNavigation(event, linkId)}
      className={cn(
        'group cursor-pointer transition-colors hover:bg-muted/50 has-[a:focus-visible]:bg-muted/60 motion-reduce:transition-none',
        className,
      )}
    >
      {children}
    </li>
  );
}
