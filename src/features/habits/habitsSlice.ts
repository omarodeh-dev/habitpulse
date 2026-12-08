import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { accountDeleted, allDataReset, habitDeleted, sampleDataLoaded } from '@/app/sharedActions';
import { completionToggled } from '@/features/completions/completionsSlice';
import { createId } from '@/lib/utils';
import type { DateKey, Habit, HabitDraft } from '@/types';

interface HabitsState {
  items: Habit[];
}

const initialState: HabitsState = { items: [] };

interface DatedId {
  id: string;
  date: DateKey;
}

function findHabit(state: HabitsState, id: string): Habit | undefined {
  return state.items.find((habit) => habit.id === id);
}

const habitsSlice = createSlice({
  name: 'habits',
  initialState,
  reducers: {
    habitCreated: {
      reducer(state, action: PayloadAction<Habit>) {
        state.items.push(action.payload);
      },
      prepare(draft: HabitDraft, createdAt: DateKey) {
        return { payload: { ...draft, id: createId(), createdAt, archivedAt: null } };
      },
    },
    habitUpdated(state, action: PayloadAction<{ id: string; changes: HabitDraft }>) {
      const habit = findHabit(state, action.payload.id);
      if (habit) Object.assign(habit, action.payload.changes);
    },
    habitArchived(state, action: PayloadAction<DatedId>) {
      const habit = findHabit(state, action.payload.id);
      if (habit) habit.archivedAt = action.payload.date;
    },
    habitRestored(state, action: PayloadAction<string>) {
      const habit = findHabit(state, action.payload);
      if (habit) habit.archivedAt = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(habitDeleted, (state, action) => {
        state.items = state.items.filter((habit) => habit.id !== action.payload);
      })
      .addCase(completionToggled, (state, action) => {
        // Backfilling a day before the habit existed moves its start date back to that day.
        const habit = findHabit(state, action.payload.habitId);
        if (habit && action.payload.date < habit.createdAt) habit.createdAt = action.payload.date;
      })
      .addCase(sampleDataLoaded, (state, action) => {
        state.items = action.payload.habits;
      })
      .addCase(allDataReset, () => initialState)
      .addCase(accountDeleted, () => initialState);
  },
});

export const { habitCreated, habitUpdated, habitArchived, habitRestored } = habitsSlice.actions;
export const habitsReducer = habitsSlice.reducer;
