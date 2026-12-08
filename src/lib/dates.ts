import { useEffect, useState } from 'react';
import type { DateKey } from '@/types';

const DAYS_IN_WEEK = 7;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Formats a date as a local `YYYY-MM-DD` key (never via UTC). */
export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Parses a `YYYY-MM-DD` key into a Date at local midnight. */
export function fromDateKey(key: DateKey): Date {
  const [year = 0, month = 1, day = 1] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Returns a new date shifted by whole calendar days, safe across DST changes. */
export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function shiftKey(key: DateKey, amount: number): DateKey {
  return toDateKey(addDays(fromDateKey(key), amount));
}

/** Monday of the week that contains `date`. */
function startOfWeek(date: Date): Date {
  const mondayOffset = (date.getDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK;
  return addDays(date, -mondayOffset);
}

/** The seven days of the current week, Monday first. */
export function getWeekDays(reference: Date): Date[] {
  const monday = startOfWeek(reference);
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(monday, index));
}

/** The last `count` days ending on `reference`, oldest first. */
export function lastNDayKeys(count: number, reference: Date): DateKey[] {
  return Array.from({ length: count }, (_, index) => toDateKey(addDays(reference, index - count + 1)));
}

/** Keys from the first of the month up to and including `reference`. */
export function elapsedMonthKeys(reference: Date): DateKey[] {
  return lastNDayKeys(reference.getDate(), reference);
}

function msUntilNextMidnight(now: Date): number {
  return addDays(now, 1).getTime() - now.getTime();
}

/** Current date that re-renders the caller when the local day changes. */
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setTimeout(() => setToday(new Date()), msUntilNextMidnight(today) + 1000);
    return () => window.clearTimeout(timer);
  }, [today]);

  return today;
}
