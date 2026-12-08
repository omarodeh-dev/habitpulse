import { describe, expect, it } from 'vitest';
import { accountDeleted, allDataReset } from '@/app/sharedActions';
import { createAppStore } from '@/app/store';
import type { UserProfile } from '@/types';

const profile: UserProfile = {
  fullName: 'Sam Lee',
  age: 30,
  gender: 'female',
  heightCm: 170,
  weightKg: 65,
  goal: 'buildRoutine',
  avatar: null,
};

function seededStore() {
  return createAppStore({
    auth: { email: 'demo@habitpulse.app' },
    profile: { data: profile },
    habits: {
      items: [
        {
          id: 'a',
          name: 'Read',
          category: 'learning',
          color: 'amber',
          weeklyTarget: 5,
          notes: '',
          createdAt: '2026-12-01',
          archivedAt: null,
        },
      ],
    },
    completions: { byHabit: { a: { '2026-12-01': true } } },
    filters: { search: 'read', category: 'learning', status: 'archived' },
  });
}

describe('allDataReset', () => {
  it('clears habits, history and filters but keeps the profile and sign-in', () => {
    const store = seededStore();
    store.dispatch(allDataReset());
    const state = store.getState();
    expect(state.habits.items).toEqual([]);
    expect(state.completions.byHabit).toEqual({});
    expect(state.filters).toEqual({ search: '', category: 'all', status: 'active' });
    expect(state.profile.data).toEqual(profile);
    expect(state.auth.email).toBe('demo@habitpulse.app');
  });
});

describe('accountDeleted', () => {
  it('wipes everything and signs the user out', () => {
    const store = seededStore();
    store.dispatch(accountDeleted());
    const state = store.getState();
    expect(state.habits.items).toEqual([]);
    expect(state.profile.data).toBeNull();
    expect(state.auth.email).toBeNull();
  });
});
