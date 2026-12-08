import { describe, expect, it } from 'vitest';
import { currentStreak, longestStreak } from '@/lib/stats';
import type { CompletionDays } from '@/types';

const today = new Date(2026, 11, 5);

function days(...keys: string[]): CompletionDays {
  return Object.fromEntries(keys.map((key) => [key, true as const]));
}

describe('currentStreak', () => {
  it('counts back from today when today is checked', () => {
    expect(currentStreak(days('2026-12-05', '2026-12-04', '2026-12-03'), today)).toBe(3);
  });

  it('keeps the streak when today is unchecked but yesterday is done', () => {
    expect(currentStreak(days('2026-12-04', '2026-12-03'), today)).toBe(2);
  });

  it('is 0 when neither today nor yesterday is done', () => {
    expect(currentStreak(days('2026-12-03'), today)).toBe(0);
  });
});

describe('longestStreak', () => {
  it('finds the longest run across month boundaries', () => {
    const history = days('2026-11-29', '2026-11-30', '2026-12-01', '2026-12-03');
    expect(longestStreak(history)).toBe(3);
  });

  it('is 0 for an empty history', () => {
    expect(longestStreak({})).toBe(0);
  });
});
