import { createAction } from '@reduxjs/toolkit';
import type { CompletionMap, Habit } from '@/types';

/** Clears habits, completions and filters. The profile and sign-in are kept. */
export const allDataReset = createAction('app/allDataReset');

/** Deletes the account: wipes every slice except preferences and signs the user out. */
export const accountDeleted = createAction('app/accountDeleted');

export interface SampleData {
  habits: Habit[];
  completions: CompletionMap;
}

/** Replaces habits and completions with generated demo data. */
export const sampleDataLoaded = createAction<SampleData>('app/sampleDataLoaded');

/** Removes a habit and everything recorded for it. */
export const habitDeleted = createAction<string>('habits/deleted');
