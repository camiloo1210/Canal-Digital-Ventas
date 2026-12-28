import { cn } from '@/lib/utils';

export interface DistributionSlice {
  readonly label: string;
  readonly count: number;
  readonly color: 'blue' | 'lightBlue' | 'teal' | 'green' | 'amber' | 'violet' | 'red' | 'neutral';
}

const tones: Record<DistributionSlice['color'], { css: string; dot: string }> = {
  blue: { css: 'var(--primary)', dot: 'bg-primary' },
  lightBlue: { css: 'color-mix(in oklch, var(--primary) 62%, var(--card))', dot: 'bg-primary/60' },
  teal: { css: 'var(--chart-2)', dot: 'bg-chart-2' },
  green: { css: 'var(--success)', dot: 'bg-success' },
  amber: { css: 'var(--warning)', dot: 'bg-warning' },
  violet: { css: 'var(--chart-5)', dot: 'bg-chart-5' },
  red: { css: 'var(--destructive)', dot: 'bg-destructive' },
  neutral: { css: 'var(--muted-foreground)', dot: 'bg-muted-foreground' },
};

export function BusinessIntelligenceDistribution({
  slices,
  totalLabel,
  number,
  empty,
}: {
  slices: readonly DistributionSlice[];
  totalLabel: string;
  number: Intl.NumberFormat;
  empty: string;
}): React.JSX.Element {
  const visible = slices.filter((slice): boolean => slice.count > 0);
  const total = visible.reduce((sum, slice): number => sum + slice.count, 0);
  if (total === 0) {
    return <p className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">{empty}</p>;
  }

  const gradient: string[] = [];
  let offset = 0;
  for (const slice of visible) {
    const start = offset / total;
    offset += slice.count;
    gradient.push(`${tones[slice.color].css} ${start}turn ${offset / total}turn`);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div
        className="mx-auto grid size-24 shrink-0 place-items-center rounded-full bg-muted lg:size-32"
        style={{ backgroundImage: `conic-gradient(${gradient.join(', ')})` }}
      >
        <div className="grid size-3/4 content-center justify-items-center rounded-full bg-card px-1 text-center">
          <span className="min-w-0 text-base leading-tight font-semibold tabular-nums [overflow-wrap:anywhere] lg:text-xl">
            {number.format(total)}
          </span>
          <span className="text-xs text-muted-foreground">{totalLabel}</span>
        </div>
      </div>
      <ul className="min-w-40 flex-1 divide-y divide-border">
        {visible.map((slice): React.JSX.Element => (
          <li key={slice.label} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn('size-2 shrink-0 rounded-full', tones[slice.color].dot)}
              />
              {slice.label}
            </span>
            <span className="shrink-0 font-semibold tabular-nums">
              {number.format(slice.count)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
