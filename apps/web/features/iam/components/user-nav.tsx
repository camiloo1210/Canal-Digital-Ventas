'use client';

import * as React from 'react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LogOutIcon,
  LayoutDashboardIcon,
  LanguagesIcon,
  LogInIcon,
  UserPlusIcon,
  UserRoundIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { buyerAuthHref } from '@/features/iam/utils/auth-return-path';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { LogoutForm } from '@/features/iam/components/logout-form';
import { StoreViewer } from '@/features/store/queries/store-viewer.query';

interface UserNavProps {
  viewer: StoreViewer;
  redirectTo?: string;
  labels: {
    login: string;
    createAccount: string;
    logout: string;
    dashboard: string;
    settings: string;
  };
}

export function UserNav({ viewer, redirectTo = '/', labels }: UserNavProps): React.JSX.Element {
  const t = useTranslations('Storefront.accessibility');
  const profileT = useTranslations('Profile');
  if (!viewer.isAuthenticated) {
    return (
      <div className="flex items-center gap-2 text-sm font-medium">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" className="size-11" aria-label={t('language')} />}
          >
            <LanguagesIcon aria-hidden="true" className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56" sideOffset={4}>
            <LocaleSwitcher />
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          className="size-11 sm:w-auto"
          render={<Link href={buyerAuthHref('/login', redirectTo)} />}
          nativeButton={false}
          aria-label={labels.login}
        >
          <LogInIcon aria-hidden="true" className="sm:hidden" />
          <span className="hidden sm:inline">{labels.login}</span>
        </Button>
        <Button
          className="size-11 sm:w-auto"
          render={<Link href={buyerAuthHref('/signup', redirectTo)} />}
          nativeButton={false}
          aria-label={labels.createAccount}
        >
          <UserPlusIcon aria-hidden="true" className="sm:hidden" />
          <span className="hidden sm:inline">{labels.createAccount}</span>
        </Button>
      </div>
    );
  }

  const initials = (viewer.displayName?.trim() || viewer.email?.trim() || 'U')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              className="size-11 rounded-full focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={t('account')}
            />
          }
        >
          <Avatar className="size-8 rounded-full border">
            {viewer.avatarUrl && (
              <AvatarImage src={viewer.avatarUrl} alt={viewer.displayName || ''} />
            )}
            <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56" sideOffset={4}>
          <DropdownMenuGroup>
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="size-8">
                  {viewer.avatarUrl && (
                    <AvatarImage src={viewer.avatarUrl} alt={viewer.displayName || ''} />
                  )}
                  <AvatarFallback className="rounded-lg font-semibold">{initials}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{viewer.displayName}</span>
                  <span className="truncate text-xs text-muted-foreground">{viewer.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {viewer.hasDashboardAccess && (
              <DropdownMenuItem
                render={
                  <Link
                    href="/dashboard"
                    className="flex w-full items-center gap-2 cursor-pointer"
                  />
                }
              >
                <LayoutDashboardIcon className="size-4" />
                <span>{labels.dashboard}</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              render={
                <Link
                  href="/account/profile"
                  className="flex w-full items-center gap-2 cursor-pointer"
                />
              }
            >
              <UserRoundIcon className="size-4" />
              <span>{profileT('menu')}</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <LocaleSwitcher />

          <DropdownMenuSeparator />
          <LogoutForm className="w-full">
            <input type="hidden" name="redirectTo" value={redirectTo} />
            <DropdownMenuItem
              nativeButton
              render={
                <button type="submit" className="flex w-full items-center gap-2 cursor-pointer" />
              }
            >
              <LogOutIcon className="size-4" />
              <span>{labels.logout}</span>
            </DropdownMenuItem>
          </LogoutForm>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
