import * as React from 'react';
import { getTranslations } from 'next-intl/server';
import { getOwnProfileReadRepository } from '@/features/users/di/users.di';
import { WholesaleAccount } from '@/features/users/components/wholesale-account';
import { ProfileForm } from '@/features/users/components/profile-form';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

function initialsOf(first: string, last: string, email: string): string {
  const letters = `${first.trim().charAt(0)}${last.trim().charAt(0)}`;
  return (letters || email.trim().charAt(0) || '?').toLocaleUpperCase();
}

/**
 * Profile body shared by the dashboard (`/dashboard/profile`) and the buyer area
 * (`/account/profile`). Each route wraps it in its own shell so the page matches its context.
 */
export async function ProfileContent({
  userId,
  email,
  buyer = false,
}: {
  userId: string;
  email: string;
  buyer?: boolean;
}): Promise<React.JSX.Element> {
  const [t, profile] = await Promise.all([
    getTranslations('Profile'),
    getOwnProfileReadRepository().findForUser(userId),
  ]);
  const firstName = profile?.firstName ?? '';
  const lastName = profile?.lastName ?? '';
  const shownEmail = profile?.email ?? email;
  const fullName = `${firstName} ${lastName}`.trim();

  return (
    <div className={cn('w-full max-w-3xl space-y-8 text-left', buyer && 'mx-auto')}>
      <header className="space-y-3">
        <div className="flex items-center gap-4">
          <Avatar className="size-14 shrink-0 text-base font-semibold" aria-hidden="true">
            <AvatarFallback>{initialsOf(firstName, lastName, shownEmail)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 space-y-0.5">
            <h1 className="truncate text-2xl font-semibold tracking-[-0.025em] text-balance sm:text-3xl">
              {fullName || t('title')}
            </h1>
            <p className="truncate text-sm text-muted-foreground">{shownEmail}</p>
          </div>
        </div>
        <p className="max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">
          {t('subtitle')}
        </p>
      </header>
      {buyer && <WholesaleAccount enabled={profile?.wholesaleEnabled ?? false} />}
      <ProfileForm
        initial={{
          firstName,
          lastName,
          email: shownEmail,
          consent: profile?.demographicConsent ?? false,
        }}
      />
    </div>
  );
}
