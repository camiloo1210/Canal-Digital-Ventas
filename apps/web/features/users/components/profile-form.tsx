'use client';

import { useActionState, useState } from 'react';
import { useTranslations } from 'next-intl';
import { CheckIcon, Loader2Icon, LockIcon, XIcon } from 'lucide-react';
import { updateOwnProfileAction } from '@/features/users/actions/profile.actions';
import type { ProfileActionState } from '@/features/users/types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { PERSON_NAME_INPUT } from '@/lib/input-attributes';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface ProfileInitial {
  firstName: string;
  lastName: string;
  email: string;
  consent: boolean;
}

interface EditedFields {
  revision: number;
  firstName: boolean;
  lastName: boolean;
}

export function ProfileForm({ initial }: { initial: ProfileInitial }): React.JSX.Element {
  const t = useTranslations('Profile');
  const [state, action, pending] = useActionState(updateOwnProfileAction, {
    success: false,
    message: null,
    revision: 0,
  } satisfies ProfileActionState);
  // The saved baseline moves forward after a successful save, so "unsaved changes" stays accurate.
  const baseline = state.success && state.values ? state.values : initial;
  const [firstName, setFirstName] = useState<string>((state.values ?? initial).firstName);
  const [lastName, setLastName] = useState<string>((state.values ?? initial).lastName);
  const [consent, setConsent] = useState<boolean>((state.values ?? initial).consent);
  const [edited, setEdited] = useState<EditedFields>({
    revision: 0,
    firstName: false,
    lastName: false,
  });
  const dirty =
    firstName !== baseline.firstName ||
    lastName !== baseline.lastName ||
    consent !== baseline.consent;
  // A server error is stale as soon as that field is edited again.
  const fresh = edited.revision === state.revision;
  const firstNameError = fresh && edited.firstName ? undefined : state.fieldErrors?.firstName;
  const lastNameError = fresh && edited.lastName ? undefined : state.fieldErrors?.lastName;
  const failed = Boolean(state.message) && !state.success;
  const showSaved = state.success && !dirty && !pending;

  function discard(): void {
    setFirstName(baseline.firstName);
    setLastName(baseline.lastName);
    setConsent(baseline.consent);
  }

  return (
    <form action={action} aria-busy={pending} className="space-y-8">
      {failed && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
        >
          {state.message}
        </p>
      )}

      <section aria-labelledby="profile-personal-heading" className="space-y-5 border-t pt-8">
        <div className="space-y-1">
          <h2 id="profile-personal-heading" className="text-base font-semibold tracking-tight">
            {t('sections.personal.title')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('sections.personal.description')}</p>
        </div>

        <fieldset disabled={pending} className="space-y-5 disabled:opacity-70">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-first-name">{t('firstName')}</Label>
              <Input
                id="profile-first-name"
                name="firstName"
                autoComplete="given-name"
                required
                maxLength={PERSON_NAME_INPUT.maxLength}
                pattern={PERSON_NAME_INPUT.pattern}
                value={firstName}
                onChange={(event): void => {
                  setFirstName(event.target.value);
                  setEdited((previous): EditedFields => ({
                    ...previous,
                    revision: state.revision,
                    firstName: true,
                  }));
                }}
                className="min-h-11"
                aria-invalid={Boolean(firstNameError)}
                aria-describedby={firstNameError ? 'profile-first-name-error' : undefined}
              />
              {firstNameError && (
                <p id="profile-first-name-error" role="alert" className="text-xs text-destructive">
                  {firstNameError}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-last-name">{t('lastName')}</Label>
              <Input
                id="profile-last-name"
                name="lastName"
                autoComplete="family-name"
                required
                maxLength={PERSON_NAME_INPUT.maxLength}
                pattern={PERSON_NAME_INPUT.pattern}
                value={lastName}
                onChange={(event): void => {
                  setLastName(event.target.value);
                  setEdited((previous): EditedFields => ({
                    ...previous,
                    revision: state.revision,
                    lastName: true,
                  }));
                }}
                className="min-h-11"
                aria-invalid={Boolean(lastNameError)}
                aria-describedby={lastNameError ? 'profile-last-name-error' : undefined}
              />
              {lastNameError && (
                <p id="profile-last-name-error" role="alert" className="text-xs text-destructive">
                  {lastNameError}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-email">{t('email')}</Label>
            <div className="relative">
              <LockIcon
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="profile-email"
                value={initial.email}
                readOnly
                disabled
                className="min-h-11 bg-muted/40 pl-10 text-foreground/85 disabled:cursor-default disabled:opacity-100"
                aria-describedby="profile-email-help"
              />
            </div>
            <p id="profile-email-help" className="text-xs text-muted-foreground">
              {t('emailHelp')}
            </p>
          </div>
        </fieldset>
      </section>

      <section aria-labelledby="profile-privacy-heading" className="space-y-5 border-t pt-8">
        <div className="space-y-1">
          <h2 id="profile-privacy-heading" className="text-base font-semibold tracking-tight">
            {t('sections.privacy.title')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('sections.privacy.description')}</p>
        </div>

        <label
          htmlFor="profile-consent"
          className="flex min-h-12 cursor-pointer items-start gap-3.5 rounded-lg py-2 transition-colors hover:bg-muted/30 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring motion-reduce:transition-none"
        >
          <Checkbox
            id="profile-consent"
            name="consent"
            value="on"
            checked={consent}
            disabled={pending}
            onCheckedChange={(checked): void => setConsent(checked)}
            className="mt-0.5 size-5 shrink-0 focus-visible:ring-2 focus-visible:ring-ring"
            aria-describedby="profile-consent-help"
          />
          <span className="min-w-0 flex-1 space-y-1">
            <span className="block text-sm font-medium text-foreground">{t('consentLabel')}</span>
            <span
              id="profile-consent-help"
              className="block text-xs leading-relaxed text-muted-foreground"
            >
              {t('consentHelp')}
            </span>
          </span>
        </label>

        <div className="grid gap-6 border-t border-border/70 pt-5 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-border/70">
          <div className="space-y-2.5 sm:pr-6">
            <h3 className="text-sm font-medium text-foreground">
              {t('sections.privacy.sharedTitle')}
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {(['ageRange', 'gender', 'province'] as const).map((item): React.JSX.Element => (
                <li key={item} className="flex items-start gap-2">
                  <CheckIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  />
                  <span>{t(`sections.privacy.shared.${item}`)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2.5 sm:pl-6">
            <h3 className="text-sm font-medium text-foreground">
              {t('sections.privacy.neverTitle')}
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {(['identity', 'link', 'individual'] as const).map((item): React.JSX.Element => (
                <li key={item} className="flex items-start gap-2">
                  <XIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
                  <span>{t(`sections.privacy.never.${item}`)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/95 py-4 backdrop-blur-xs supports-[backdrop-filter]:bg-background/85">
        <p
          role="status"
          aria-live="polite"
          className={cn(
            'text-sm',
            showSaved
              ? 'font-medium text-emerald-700 dark:text-emerald-400'
              : dirty
                ? 'font-medium text-foreground'
                : 'text-muted-foreground',
          )}
        >
          {pending
            ? t('saving')
            : showSaved
              ? (state.message ?? t('saved'))
              : dirty
                ? t('unsaved')
                : t('upToDate')}
        </p>
        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={discard}
            disabled={!dirty || pending}
          >
            {t('discard')}
          </Button>
          <Button
            type="submit"
            className="min-h-11"
            disabled={!dirty || pending}
            aria-busy={pending}
          >
            {pending && (
              <Loader2Icon
                aria-hidden="true"
                className="size-4 animate-spin motion-reduce:animate-none"
              />
            )}
            <span>{pending ? t('saving') : t('save')}</span>
          </Button>
        </div>
      </div>
    </form>
  );
}
