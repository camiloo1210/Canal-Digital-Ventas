import type { BusinessIntelligenceReport } from '@canaldigital/packages/core';

export type IntelligenceBarSignal = 'ahead' | 'even' | 'uncompared' | 'behind';

export function intelligenceBarSignal(
  current: number,
  previous: number,
  previousUnits: number,
  isProfit: boolean,
): IntelligenceBarSignal {
  if (isProfit && current < 0) return 'behind';
  if (previous === 0 && previousUnits === 0) return 'uncompared';
  if (current === previous) return 'even';
  return current > previous ? 'ahead' : 'behind';
}

/** Chart-library payloads are untrusted; resolve them against our serializable read model. */
export function findIntelligenceDay(
  payload: unknown,
  daily: BusinessIntelligenceReport['daily'],
): BusinessIntelligenceReport['daily'][number] | null {
  const date =
    typeof payload === 'string'
      ? payload
      : typeof payload === 'object' &&
          payload !== null &&
          'date' in payload &&
          typeof payload.date === 'string'
        ? payload.date
        : null;
  return daily.find((point): boolean => point.date === date) ?? null;
}
