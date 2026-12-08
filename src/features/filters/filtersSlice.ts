import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { accountDeleted, allDataReset } from '@/app/sharedActions';
import type { HabitCategory } from '@/types';

export type CategoryFilter = HabitCategory | 'all';
export type StatusFilter = 'active' | 'archived';

export interface FiltersState {
  search: string;
  category: CategoryFilter;
  status: StatusFilter;
}

const initialState: FiltersState = { search: '', category: 'all', status: 'active' };

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    searchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    categoryChanged(state, action: PayloadAction<CategoryFilter>) {
      state.category = action.payload;
    },
    statusChanged(state, action: PayloadAction<StatusFilter>) {
      state.status = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(allDataReset, () => initialState).addCase(accountDeleted, () => initialState);
  },
});

export const { searchChanged, categoryChanged, statusChanged } = filtersSlice.actions;
export const filtersReducer = filtersSlice.reducer;
