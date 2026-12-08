import { zodResolver } from '@hookform/resolvers/zod';
import { createSelector } from '@reduxjs/toolkit';
import { useMutation } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { fetchHabitSuggestion, type HabitSuggestion } from '@/api/public';
import { habitDeleted } from '@/app/sharedActions';
import { type RootState, useAppDispatch, useAppSelector } from '@/app/store';
import type { FiltersState } from '@/features/filters/filtersSlice';
import { habitArchived, habitCreated, habitRestored, habitUpdated } from '@/features/habits/habitsSlice';
import { getWeekDays, toDateKey } from '@/lib/dates';
import { completionsInWeek, currentStreak, longestStreak } from '@/lib/stats';
import { type Habit, HABIT_CATEGORIES, HABIT_COLORS, type HabitDraft } from '@/types';

export const selectHabits = (state: RootState) => state.habits.items;
export const selectCompletions = (state: RootState) => state.completions.byHabit;
const selectFilters = (state: RootState) => state.filters;

const selectHabitById = (state: RootState, id: string | null) =>
  state.habits.items.find((habit) => habit.id === id) ?? null;

function matchesFilters(habit: Habit, filters: FiltersState): boolean {
  const query = filters.search.trim().toLocaleLowerCase();
  const statusMatch = (habit.archivedAt === null) === (filters.status === 'active');
  const categoryMatch = filters.category === 'all' || habit.category === filters.category;
  const searchMatch = query === '' || habit.name.toLocaleLowerCase().includes(query);
  return statusMatch && categoryMatch && searchMatch;
}

export const selectFilteredHabits = createSelector([selectHabits, selectFilters], (habits, filters) =>
  habits.filter((habit) => matchesFilters(habit, filters)),
);

interface HabitMetrics {
  current: number;
  longest: number;
  thisWeek: number;
}

/** Streaks and this-week progress for one habit. */
export function useHabitMetrics(habitId: string, today: Date): HabitMetrics {
  const days = useAppSelector((state) => state.completions.byHabit[habitId]);
  return useMemo(() => {
    const history = days ?? {};
    const weekKeys = getWeekDays(today).map(toDateKey);
    return {
      current: currentStreak(history, today),
      longest: longestStreak(history),
      thisWeek: completionsInWeek(history, weekKeys),
    };
  }, [days, today]);
}

type FormState = { open: false } | { open: true; habit: Habit | null };

function useArchiveToggle() {
  const dispatch = useAppDispatch();
  return (habit: Habit) =>
    dispatch(habit.archivedAt ? habitRestored(habit.id) : habitArchived({ id: habit.id, date: toDateKey(new Date()) }));
}

function useDeleteFlow() {
  const dispatch = useAppDispatch();
  const [deleting, setDeleting] = useState<Habit | null>(null);
  const confirmDelete = () => {
    if (deleting) dispatch(habitDeleted(deleting.id));
    setDeleting(null);
  };
  return { deleting, setDeleting, confirmDelete, cancelDelete: () => setDeleting(null) };
}

/** Open/close state for the habit form, delete confirmation and AI coach. */
export function useHabitDialogs() {
  const [form, setForm] = useState<FormState>({ open: false });
  const [coachId, setCoachId] = useState<string | null>(null);
  const coachHabit = useAppSelector((state) => selectHabitById(state, coachId));
  const { setDeleting, ...deleteFlow } = useDeleteFlow();
  const handlers = {
    onEdit: (habit: Habit) => setForm({ open: true, habit }),
    onDelete: setDeleting,
    onAskAi: (habit: Habit) => setCoachId(habit.id),
    onToggleArchive: useArchiveToggle(),
  };
  return {
    ...deleteFlow,
    handlers,
    form,
    openCreate: () => setForm({ open: true, habit: null }),
    closeForm: () => setForm({ open: false }),
    coachHabit,
    closeCoach: () => setCoachId(null),
  };
}

const habitSchema = z.object({
  name: z.string().trim().min(1, 'validation.required').max(80, 'validation.habitNameLength'),
  category: z.enum(HABIT_CATEGORIES, { error: 'validation.required' }),
  color: z.enum(HABIT_COLORS),
  weeklyTarget: z.number().int().min(1, 'validation.targetRange').max(7, 'validation.targetRange'),
  notes: z.string().trim().max(500, 'validation.notesLength'),
}) satisfies z.ZodType<HabitDraft>;

const EMPTY_HABIT: HabitDraft = {
  name: '',
  category: 'health',
  color: 'indigo',
  weeklyTarget: 5,
  notes: '',
};

function toDraft({ name, category, color, weeklyTarget, notes }: Habit): HabitDraft {
  return { name, category, color, weeklyTarget, notes };
}

/** Create/edit form for one habit; `habit` null means create. */
export function useHabitForm(habit: Habit | null, onDone: () => void) {
  const dispatch = useAppDispatch();
  const form = useForm<HabitDraft>({
    resolver: zodResolver(habitSchema),
    defaultValues: habit ? toDraft(habit) : EMPTY_HABIT,
  });

  const onSubmit = form.handleSubmit((draft) => {
    if (habit) dispatch(habitUpdated({ id: habit.id, changes: draft }));
    else dispatch(habitCreated(draft, toDateKey(new Date())));
    onDone();
  });

  return { form, onSubmit };
}

function applySuggestion(form: UseFormReturn<HabitDraft>, suggestion: HabitSuggestion): void {
  form.setValue('name', suggestion.name, { shouldDirty: true, shouldValidate: true });
  if (suggestion.category) form.setValue('category', suggestion.category, { shouldDirty: true });
}

/** Fetches a random habit idea and pre-fills the form with it. */
export function useSuggestHabit(form: UseFormReturn<HabitDraft>) {
  return useMutation({
    mutationFn: fetchHabitSuggestion,
    onSuccess: (suggestion) => applySuggestion(form, suggestion),
  });
}
