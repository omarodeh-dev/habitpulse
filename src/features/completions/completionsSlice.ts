import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { accountDeleted, allDataReset, habitDeleted, sampleDataLoaded } from '@/app/sharedActions';
import type { CompletionMap, DateKey } from '@/types';

interface CompletionsState {
  byHabit: CompletionMap;
}

const initialState: CompletionsState = { byHabit: {} };

const completionsSlice = createSlice({
  name: 'completions',
  initialState,
  reducers: {
    completionToggled(state, action: PayloadAction<{ habitId: string; date: DateKey }>) {
      const { habitId, date } = action.payload;
      const { [date]: wasDone, ...others } = state.byHabit[habitId] ?? {};
      state.byHabit[habitId] = wasDone ? others : { ...others, [date]: true };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(habitDeleted, (state, action) => {
        const { [action.payload]: _removed, ...remaining } = state.byHabit;
        state.byHabit = remaining;
      })
      .addCase(sampleDataLoaded, (state, action) => {
        state.byHabit = action.payload.completions;
      })
      .addCase(allDataReset, () => initialState)
      .addCase(accountDeleted, () => initialState);
  },
});

export const { completionToggled } = completionsSlice.actions;
export const completionsReducer = completionsSlice.reducer;
