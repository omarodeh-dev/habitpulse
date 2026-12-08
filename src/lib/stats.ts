import { elapsedMonthKeys, lastNDayKeys, shiftKey, toDateKey } from '@/lib/dates';
import type { CompletionDays, CompletionMap, DateKey, Habit, HabitCategory } from '@/types';

function countBackwardsFrom(days: CompletionDays, start: DateKey): number {
  let count = 0;
  let cursor = start;
  while (days[cursor]) {
    count += 1;
    cursor = shiftKey(cursor, -1);
  }
  return count;
}

/**
 * Consecutive completed days counting back from today. If today is not
 * checked yet, the streak is kept alive when yesterday was completed.
 */
export function currentStreak(days: CompletionDays, today: Date): number {
  const todayKey = toDateKey(today);
  const start = days[todayKey] ? todayKey : shiftKey(todayKey, -1);
  return countBackwardsFrom(days, start);
}

function isNextDay(previous: DateKey, next: DateKey): boolean {
  return shiftKey(previous, 1) === next;
}

/** Longest unbroken run of completed calendar days in the history. */
export function longestStreak(days: CompletionDays): number {
  const sorted = Object.keys(days).sort();
  let longest = 0;
  let run = 0;
  sorted.forEach((key, index) => {
    const previous = sorted[index - 1];
    run = previous && isNextDay(previous, key) ? run + 1 : 1;
    longest = Math.max(longest, run);
  });
  return longest;
}

/** Number of completions on the given days (for example, the current week). */
export function completionsInWeek(days: CompletionDays, weekKeys: DateKey[]): number {
  return weekKeys.filter((key) => days[key]).length;
}

interface DayProgress {
  completed: number;
  total: number;
  /** 0–100, rounded. 0 when there are no habits to complete. */
  percent: number;
}

function isActiveHabit(habit: Habit): boolean {
  return habit.archivedAt === null;
}

/** True when the habit existed and was not archived on `key`. */
function wasActiveOn(habit: Habit, key: DateKey): boolean {
  const created = habit.createdAt <= key;
  return created && (habit.archivedAt === null || key < habit.archivedAt);
}

function isCompleted(completions: CompletionMap, habitId: string, key: DateKey): boolean {
  return Boolean(completions[habitId]?.[key]);
}

export function toPercent(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

/** Completed vs. tracked habits on one day, using habits active that day. */
export function dayProgress(habits: Habit[], completions: CompletionMap, key: DateKey): DayProgress {
  const tracked = habits.filter((habit) => wasActiveOn(habit, key));
  const completed = tracked.filter((habit) => isCompleted(completions, habit.id, key)).length;
  return { completed, total: tracked.length, percent: toPercent(completed, tracked.length) };
}

/** Best current streak across the given habits. */
function bestCurrentStreak(habits: Habit[], completions: CompletionMap, today: Date): number {
  const streaks = habits.map((habit) => currentStreak(completions[habit.id] ?? {}, today));
  return Math.max(0, ...streaks);
}

/**
 * Completions this month divided by (elapsed days × active habits), as the
 * spec defines it. Returns a 0–100 percentage.
 */
export function monthlyCompletionRate(activeHabits: Habit[], completions: CompletionMap, today: Date): number {
  const keys = elapsedMonthKeys(today);
  const done = activeHabits.reduce(
    (sum, habit) => sum + keys.filter((key) => isCompleted(completions, habit.id, key)).length,
    0,
  );
  return toPercent(done, keys.length * activeHabits.length);
}

export interface DashboardStats {
  activeCount: number;
  today: DayProgress;
  bestStreak: number;
  monthlyRate: number;
}

export function computeDashboardStats(habits: Habit[], completions: CompletionMap, now: Date): DashboardStats {
  const active = habits.filter(isActiveHabit);
  return {
    activeCount: active.length,
    today: dayProgress(active, completions, toDateKey(now)),
    bestStreak: bestCurrentStreak(active, completions, now),
    monthlyRate: monthlyCompletionRate(active, completions, now),
  };
}

type CategoryCounts = Record<HabitCategory, number>;

/** Completions over the given days, grouped by habit category. */
export function completionsByCategory(
  habits: Habit[],
  completions: CompletionMap,
  keys: DateKey[],
): Partial<CategoryCounts> {
  return habits.reduce<Partial<CategoryCounts>>((totals, habit) => {
    const done = keys.filter((key) => isCompleted(completions, habit.id, key)).length;
    totals[habit.category] = (totals[habit.category] ?? 0) + done;
    return totals;
  }, {});
}

/** 0 = 0%, 1 = 1–25%, 2 = 26–50%, 3 = 51–75%, 4 = 76–100%. */
export type HeatLevel = 0 | 1 | 2 | 3 | 4;

export const HEAT_LEVELS: readonly HeatLevel[] = [0, 1, 2, 3, 4];

export function heatLevel(percent: number): HeatLevel {
  if (percent <= 0) return 0;
  if (percent <= 25) return 1;
  if (percent <= 50) return 2;
  if (percent <= 75) return 3;
  return 4;
}

export interface HeatCell extends DayProgress {
  key: DateKey;
  level: HeatLevel;
}

export function buildHeatmap(habits: Habit[], completions: CompletionMap, days: number, today: Date): HeatCell[] {
  return lastNDayKeys(days, today).map((key) => {
    const progress = dayProgress(habits, completions, key);
    return { key, ...progress, level: heatLevel(progress.percent) };
  });
}
