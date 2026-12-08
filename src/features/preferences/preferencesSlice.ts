import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Language } from '@/i18n';

interface PreferencesState {
  language: Language;
}

const initialState: PreferencesState = { language: 'en' };

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    languageChanged(state, action: PayloadAction<Language>) {
      state.language = action.payload;
    },
  },
});

export const { languageChanged } = preferencesSlice.actions;
export const preferencesReducer = preferencesSlice.reducer;
