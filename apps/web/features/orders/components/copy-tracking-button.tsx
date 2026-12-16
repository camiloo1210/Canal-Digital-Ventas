'use client';

import * as React from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyTrackingButton({
  value,
  copyLabel,
  copiedLabel,
}: {
  readonly value: string;
  readonly copyLabel: string;
  readonly copiedLabel: string;
}): React.JSX.Element {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect((): (() => void) => {
    return (): void => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (): Promise<void> => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout((): void => setCopied(false), 2000);
    } catch {
      // Clipboard access can be denied in non-secure contexts; fail silently without breaking UI.
    }
  };

  return (
    <button
      type="button"
      onClick={(): void => {
        void handleCopy();
      }}
      aria-label={copied ? copiedLabel : copyLabel}
      className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
    >
      {copied ? (
        <>
          <Check className="size-3.5 text-success" aria-hidden="true" />
          <span className="text-foreground">{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="size-3.5" aria-hidden="true" />
          <span>{copyLabel}</span>
        </>
      )}
    </button>
  );
}
