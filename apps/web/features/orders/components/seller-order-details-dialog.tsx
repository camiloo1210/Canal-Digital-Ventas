'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export function SellerOrderDetailsDialog({
  orderId,
  title,
  closeHref,
  children,
}: {
  orderId: string;
  title: string;
  closeHref: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const [open, setOpen] = useState(true);
  const router = useRouter();
  const t = useTranslations('AdminOrders');
  return (
    <Dialog
      open={open}
      onOpenChange={(value): void => {
        setOpen(value);
        if (!value) router.push(closeHref, { scroll: false });
      }}
    >
      <DialogContent
        closeLabel={t('close')}
        className="gap-5 p-6 sm:max-w-2xl"
        finalFocus={(): HTMLElement | null => {
          const desktop = document.getElementById('order-link-' + orderId);
          return desktop?.offsetParent
            ? desktop
            : (document.getElementById('order-mobile-link-' + orderId) ??
                document.getElementById('orders-heading'));
        }}
      >
        <DialogHeader className="pr-11">
          <DialogTitle className="font-mono text-lg font-semibold tracking-tight tabular-nums">
            {title}
          </DialogTitle>
          <DialogDescription className="sr-only">{t('detailsDescription')}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
