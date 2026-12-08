import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { STORAGE_KEYS } from '@/config';
import { authReducer } from '@/features/auth/auth';
import { completionsReducer } from '@/features/completions/completionsSlice';
import { filtersReducer } from '@/features/filters/filtersSlice';
import { habitsReducer } from '@/features/habits/habitsSlice';
import { preferencesReducer } from '@/features/preferences/preferencesSlice';
import { profileReducer } from '@/features/profile/profile';
import { readJson, writeJson } from '@/lib/utils';

type PersistedSlice = keyof typeof STORAGE_KEYS;
type PersistedState = Pick<RootState, PersistedSlice>;

const PERSISTED_SLICES = Object.keys(STORAGE_KEYS) as PersistedSlice[];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Reads every persisted slice; missing or corrupt entries are skipped. */
function loadPersistedState(storage: Storage = localStorage): Partial<PersistedState> {
  return PERSISTED_SLICES.reduce<Partial<PersistedState>>((state, slice) => {
    const value = readJson<unknown>(storage, STORAGE_KEYS[slice]);
    if (isRecord(value)) Object.assign(state, { [slice]: value });
    return state;
  }, {});
}

/** Writes only the slices whose reference changed since the last write. */
function persistChangedSlices(
  previous: PersistedState | null,
  next: PersistedState,
  storage: Storage = localStorage,
): void {
  PERSISTED_SLICES.forEach((slice) => {
    if (previous?.[slice] !== next[slice]) writeJson(storage, STORAGE_KEYS[slice], next[slice]);
  });
}

const rootReducer = combineReducers({
  auth: authReducer,
  profile: profileReducer,
  habits: habitsReducer,
  completions: completionsReducer,
  preferences: preferencesReducer,
  filters: filtersReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof createAppStore>;
type AppDispatch = AppStore['dispatch'];

/** Keeps localStorage in sync with the persisted slices of the store. */
function syncStoreToStorage(store: AppStore): () => void {
  let previous: PersistedState | null = null;
  return store.subscribe(() => {
    const next = store.getState();
    persistChangedSlices(previous, next);
    previous = next;
  });
}

export function createPersistedStore(): AppStore {
  const store = createAppStore(loadPersistedState());
  syncStoreToStorage(store);
  return store;
}

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
