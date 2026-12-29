import { describe, expect, it } from 'vitest';
import type { BusinessIntelligenceReport } from '@canaldigital/packages/core';
import {
  findIntelligenceDay,
  intelligenceBarSignal,
} from '@/features/dashboard/components/business-intelligence-chart-data';

const daily: BusinessIntelligenceReport['daily'] = [
  {
    date: '2026-10-24',
    previousDate: '2026-10-17',
    revenueCents: 100,
    previousRevenueCents: 0,
    estimatedProfitCents: 50,
    previousEstimatedProfitCents: 0,
    unitsSold: 1,
    previousUnitsSold: 0,
  },
];

describe('chart payload boundary', (): void => {
  it('distinguishes meaningful changes, zero baselines and loss days', (): void => {
    expect(intelligenceBarSignal(10, 8, 2, false)).toBe('ahead');
    expect(intelligenceBarSignal(0, 8, 2, false)).toBe('behind');
    expect(intelligenceBarSignal(0, 0, 0, false)).toBe('uncompared');
    expect(intelligenceBarSignal(10, 0, 0, false)).toBe('uncompared');
    expect(intelligenceBarSignal(0, 0, 2, false)).toBe('even');
    expect(intelligenceBarSignal(-5, -10, 1, true)).toBe('behind');
    expect(intelligenceBarSignal(-5, 0, 0, true)).toBe('behind');
  });
  it('resolves chart dates only against the trusted report', (): void => {
    expect(findIntelligenceDay('2026-10-24', daily)).toBe(daily[0]);
    expect(findIntelligenceDay({ date: '2026-10-24', revenueCents: 'invalid' }, daily)).toBe(
      daily[0],
    );
  });
  it('rejects missing, malformed and unknown chart payloads', (): void => {
    for (const payload of [
      undefined,
      null,
      42,
      [],
      { date: 42 },
      { date: 'not-a-date' },
      '2026-11-01',
    ]) {
      expect(findIntelligenceDay(payload, daily)).toBeNull();
    }
  });
});
