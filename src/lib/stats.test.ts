import { describe, expect, it } from 'vitest';
import { dayProgress, heatLevel, monthlyCompletionRate } from '@/lib/stats';
import type { Habit } from '@/types';

function habit(id: string, overrides: Partial<Habit> = {}): Habit {
  return {
    id,
    name: id,
    category: 'health',
    color: 'indigo',
    weeklyTarget: 7,
    notes: '',
    createdAt: '2026-01-01',
    archivedAt: null,
    ...overrides,
  };
}

describe('dayProgress', () => {
  it('handles zero habits without dividing by zero', () => {
    expect(dayProgress([], {}, '2026-12-05')).toEqual({ completed: 0, total: 0, percent: 0 });
  });

  it('ignores habits created later or archived earlier', () => {
    const habits = [habit('a'), habit('b', { createdAt: '2026-12-06' }), habit('c', { archivedAt: '2026-12-01' })];
    const result = dayProgress(habits, { a: { '2026-12-05': true } }, '2026-12-05');
    expect(result).toEqual({ completed: 1, total: 1, percent: 100 });
  });
});

describe('monthlyCompletionRate', () => {
  it('divides by elapsed days times active habits', () => {
    const completions = { a: { '2026-12-01': true as const, '2026-12-02': true as const } };
    expect(monthlyCompletionRate([habit('a'), habit('b')], completions, new Date(2026, 11, 2))).toBe(50);
  });
});

describe('heatLevel', () => {
  it.each([
    [0, 0],
    [1, 1],
    [25, 1],
    [26, 2],
    [50, 2],
    [75, 3],
    [76, 4],
    [100, 4],
  ])('maps %i%% to level %i', (percent, level) => {
    expect(heatLevel(percent)).toBe(level);
  });
});
