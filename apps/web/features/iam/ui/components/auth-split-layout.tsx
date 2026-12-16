import Image from 'next/image';
import Link from 'next/link';
import { AuthLocaleToggle } from '@/features/iam/ui/components/auth-locale-toggle';
import { cn } from '@/lib/utils';

export interface AuthSplitLayoutProps {
  brandHref?: string;
  brandName: string;
  logoAlt: string;
  panelHeadline?: string;
  panelSummary?: string;
  contentMaxWidth?: 'sm' | 'md';
  children: React.ReactNode;
}

export function AuthSplitLayout({
  brandHref = '/',
  brandName,
  logoAlt,
  panelHeadline,
  panelSummary,
  contentMaxWidth = 'md',
  children,
}: AuthSplitLayoutProps): React.JSX.Element {
  const widthClass =
    contentMaxWidth === 'sm' ? 'max-w-[500px] lg:max-w-[460px]' : 'max-w-[540px] lg:max-w-[500px]';
  const hasPanelCopy = Boolean(panelHeadline || panelSummary);

  return (
    <div className="grid min-h-svh grid-cols-1 lg:grid-cols-12">
      <main className="flex flex-col px-6 pt-6 pb-12 sm:px-12 sm:pt-8 lg:col-span-6 lg:px-14">
        <div className={cn('mx-auto flex w-full items-center justify-between gap-4', widthClass)}>
          <Link
            href={brandHref}
            className="inline-flex min-h-11 items-center gap-3 rounded-lg font-medium text-foreground outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image src="/Logo.svg" alt={logoAlt} width={32} height={32} priority />
            <span className="text-lg font-semibold tracking-[-0.02em]">{brandName}</span>
          </Link>
          <AuthLocaleToggle />
        </div>

        <div className="flex flex-1 items-center justify-center py-8 sm:py-12">
          <div className={cn('w-full', widthClass)}>{children}</div>
        </div>
      </main>

      <aside
        aria-label={brandName}
        className="relative hidden overflow-hidden border-l border-zinc-200/70 bg-muted/65 dark:border-border/70 lg:sticky lg:top-0 lg:col-span-6 lg:flex lg:h-svh lg:flex-col lg:items-center lg:justify-center lg:p-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-[28rem] w-[28rem] rounded-full bg-[#30E4E8]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-[30rem] w-[30rem] rounded-full bg-[#923DED]/11 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E643EF]/8 blur-3xl"
        />

        <div
          className={cn(
            'relative z-10 flex flex-col items-center gap-8 text-center',
            hasPanelCopy ? 'max-w-md' : 'max-w-lg',
          )}
        >
          <div
            className={cn(
              'relative flex items-center justify-center',
              hasPanelCopy
                ? 'h-72 w-72 xl:h-[340px] xl:w-[340px]'
                : 'h-[380px] w-[380px] xl:h-[440px] xl:w-[440px]',
            )}
          >
            <Image
              src="/Logo.svg"
              alt=""
              aria-hidden="true"
              width={440}
              height={632}
              priority
              className="h-full w-full object-contain"
            />
          </div>
          {hasPanelCopy && (
            <div className="flex flex-col gap-2">
              {panelHeadline && (
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-foreground text-balance xl:text-[1.75rem]">
                  {panelHeadline}
                </h2>
              )}
              {panelSummary && (
                <p className="text-base leading-relaxed text-muted-foreground text-pretty">
                  {panelSummary}
                </p>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
