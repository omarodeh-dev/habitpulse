import { describe, expect, it } from 'vitest';
import { addDays, elapsedMonthKeys, getWeekDays, lastNDayKeys, toDateKey } from '@/lib/dates';

describe('toDateKey', () => {
  it('uses local calendar parts, not UTC', () => {
    expect(toDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('getWeekDays', () => {
  it('starts on Monday even when the reference is a Sunday', () => {
    const days = getWeekDays(new Date(2026, 11, 6)).map(toDateKey);
    expect(days[0]).toBe('2026-11-30');
    expect(days[6]).toBe('2026-12-06');
  });
});

describe('lastNDayKeys and elapsedMonthKeys', () => {
  it('returns oldest first and includes the reference day', () => {
    expect(lastNDayKeys(3, new Date(2026, 2, 1))).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
  });

  it('covers the month up to today', () => {
    expect(elapsedMonthKeys(new Date(2026, 11, 5))).toHaveLength(5);
  });

  it('crosses month boundaries with addDays', () => {
    expect(toDateKey(addDays(new Date(2026, 0, 31), 1))).toBe('2026-02-01');
  });
});
