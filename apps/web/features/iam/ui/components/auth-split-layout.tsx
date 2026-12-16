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
  const widthClass = contentMaxWidth === 'sm' ? 'max-w-[380px]' : 'max-w-md';
  const hasPanelCopy = Boolean(panelHeadline || panelSummary);

  return (
    <div className="grid min-h-svh grid-cols-1 lg:grid-cols-12">
      <main className="flex flex-col px-6 pt-5 pb-12 sm:px-10 sm:pt-7 lg:col-span-6">
        <div className={cn('mx-auto flex w-full items-center justify-between gap-4', widthClass)}>
          <Link
            href={brandHref}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-lg font-medium text-foreground outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image src="/Logo.svg" alt={logoAlt} width={26} height={26} priority />
            <span className="text-base font-semibold tracking-[-0.02em]">{brandName}</span>
          </Link>
          <AuthLocaleToggle />
        </div>

        <div className="flex flex-1 items-center justify-center pt-6 sm:pt-8">
          <div className={cn('w-full', widthClass)}>{children}</div>
        </div>
      </main>

      <aside
        aria-label={brandName}
        className="relative hidden overflow-hidden border-l border-zinc-200/70 bg-muted/65 dark:border-border/70 lg:sticky lg:top-0 lg:col-span-6 lg:flex lg:h-svh lg:flex-col lg:items-center lg:justify-center lg:p-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-96 w-96 rounded-full bg-[#30E4E8]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-[26rem] w-[26rem] rounded-full bg-[#923DED]/11 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E643EF]/8 blur-3xl"
        />

        <div className="relative z-10 flex max-w-sm flex-col items-center gap-8 text-center">
          <div
            className={cn(
              'relative flex items-center justify-center',
              hasPanelCopy ? 'h-64 w-64 xl:h-72 xl:w-72' : 'h-72 w-72 xl:h-[340px] xl:w-[340px]',
            )}
          >
            <Image
              src="/Logo.svg"
              alt=""
              aria-hidden="true"
              width={340}
              height={488}
              priority
              className="h-full w-full object-contain"
            />
          </div>
          {hasPanelCopy && (
            <div className="flex flex-col gap-2">
              {panelHeadline && (
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground text-balance sm:text-2xl">
                  {panelHeadline}
                </h2>
              )}
              {panelSummary && (
                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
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
