'use client';

import * as React from 'react';
import { TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export function SellerOrderRow({
  id,
  linkId,
  className,
  children,
}: {
  id: string;
  linkId: string;
  className?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const handleClick = (event: React.MouseEvent<HTMLTableRowElement>): void => {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('a, button, input, select, textarea')) {
      return;
    }
    const selection = typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
    if (selection) return;
    const link = document.getElementById(linkId);
    if (link instanceof HTMLAnchorElement) {
      link.click();
    }
  };

  return (
    <TableRow
      id={id}
      onClick={handleClick}
      className={cn(
        'group cursor-pointer scroll-mt-6 transition-colors hover:bg-muted/50 has-[a:focus-visible]:bg-muted/60 motion-reduce:transition-none',
        className,
      )}
    >
      {children}
    </TableRow>
  );
}
