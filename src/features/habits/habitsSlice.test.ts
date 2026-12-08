import { describe, expect, it } from 'vitest';
import { completionToggled } from '@/features/completions/completionsSlice';
import { habitsReducer } from '@/features/habits/habitsSlice';
import type { Habit } from '@/types';

const habit: Habit = {
  id: 'a',
  name: 'Read',
  category: 'learning',
  color: 'amber',
  weeklyTarget: 5,
  notes: '',
  createdAt: '2026-12-04',
  archivedAt: null,
};

describe('habitsReducer backfill', () => {
  it('moves the start date back when a day before it is ticked', () => {
    const state = habitsReducer({ items: [habit] }, completionToggled({ habitId: 'a', date: '2026-12-01' }));
    expect(state.items[0]?.createdAt).toBe('2026-12-01');
  });

  it('keeps the start date for days after it', () => {
    const state = habitsReducer({ items: [habit] }, completionToggled({ habitId: 'a', date: '2026-12-05' }));
    expect(state.items[0]?.createdAt).toBe('2026-12-04');
  });
});
