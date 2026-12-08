import { useMemo } from 'react';
import { useAppSelector } from '@/app/store';
import { selectCompletions, selectHabits } from '@/features/habits/habits';
import { useToday } from '@/lib/dates';
import { buildHeatmap, type HeatLevel } from '@/lib/stats';

export const HEATMAP_RANGES = [30, 60] as const;
export type HeatmapRange = (typeof HEATMAP_RANGES)[number];

export const HEAT_CLASSES: Record<HeatLevel, string> = {
  0: 'bg-slate-100',
  1: 'bg-emerald-200',
  2: 'bg-emerald-300',
  3: 'bg-emerald-500',
  4: 'bg-emerald-700',
};

/** Heatmap cells plus how many blank cells precede day one so rows align to weekdays. */
export function useHeatmap(days: number) {
  const habits = useAppSelector(selectHabits);
  const completions = useAppSelector(selectCompletions);
  const today = useToday();
  return useMemo(() => {
    const cells = buildHeatmap(habits, completions, days, today);
    const firstDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() - days + 1);
    const leadingBlanks = (firstDay.getDay() + 6) % 7;
    return { cells, leadingBlanks };
  }, [habits, completions, days, today]);
}
