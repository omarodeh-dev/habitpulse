import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { completionToggled } from '@/features/completions/completionsSlice';
import { useLanguage } from '@/i18n';
import { getWeekDays, toDateKey, useToday } from '@/lib/dates';
import { formatLongDate } from '@/lib/utils';
import type { DateKey, Habit } from '@/types';

type DayAvailability = 'open' | 'backfill' | 'future' | 'beforeStart' | 'archived';

/**
 * Whether a habit's day cell can be toggled, and why not if it can't.
 * Days before the habit was created are locked unless the user turns on backfilling.
 */
function dayAvailability(habit: Habit, key: DateKey, todayKey: DateKey, allowBackfill: boolean): DayAvailability {
  if (key > todayKey) return 'future';
  if (habit.archivedAt !== null) return 'archived';
  if (key < habit.createdAt) return allowBackfill ? 'backfill' : 'beforeStart';
  return 'open';
}

/** State, labels and toggle action for one habit/day cell. */
export function useDayCell(habit: Habit, dateKey: DateKey, todayKey: DateKey, allowBackfill: boolean) {
  const { t } = useTranslation();
  const { intlLocale } = useLanguage();
  const dispatch = useAppDispatch();
  const done = useAppSelector((state) => Boolean(state.completions.byHabit[habit.id]?.[dateKey]));
  const availability = dayAvailability(habit, dateKey, todayKey, allowBackfill);
  const label = t('board.toggle', { habit: habit.name, date: formatLongDate(dateKey, intlLocale) });
  const locked = availability === 'future' || availability === 'beforeStart' || availability === 'archived';
  return {
    done,
    isBackfill: availability === 'backfill',
    disabled: locked,
    label,
    hint: locked ? t(`board.${availability}`) : label,
    toggle: () => dispatch(completionToggled({ habitId: habit.id, date: dateKey })),
  };
}

/** Today plus the Monday–Sunday days (and keys) of the current local week. */
export function useWeek() {
  const today = useToday();
  return useMemo(() => {
    const days = getWeekDays(today);
    return { today, todayKey: toDateKey(today), days, dayKeys: days.map(toDateKey) };
  }, [today]);
}
