import type { SampleData } from '@/app/sharedActions';
import { lastNDayKeys } from '@/lib/dates';
import { createRandom } from '@/lib/utils';
import type { CompletionDays, Habit, HabitDraft } from '@/types';

const SAMPLE_HISTORY_DAYS = 30;

type SampleKey = 'water' | 'reading' | 'running' | 'meditation' | 'planning' | 'stretching';

interface SampleHabit extends Omit<HabitDraft, 'name' | 'notes'> {
  key: SampleKey;
  /** Chance (0–1) that the habit was completed on a given day. */
  consistency: number;
}

/** Resolves the localised name and notes for a sample habit. */
export type SampleTranslator = (key: SampleKey) => { name: string; notes: string };

const SAMPLE_HABITS: SampleHabit[] = [
  { key: 'water', category: 'health', color: 'sky', weeklyTarget: 7, consistency: 0.9 },
  { key: 'reading', category: 'learning', color: 'amber', weeklyTarget: 5, consistency: 0.7 },
  { key: 'running', category: 'fitness', color: 'emerald', weeklyTarget: 3, consistency: 0.5 },
  {
    key: 'meditation',
    category: 'mindfulness',
    color: 'violet',
    weeklyTarget: 7,
    consistency: 0.75,
  },
  {
    key: 'planning',
    category: 'productivity',
    color: 'indigo',
    weeklyTarget: 5,
    consistency: 0.65,
  },
  { key: 'stretching', category: 'fitness', color: 'rose', weeklyTarget: 4, consistency: 0.55 },
];

function sampleHistory(consistency: number, keys: string[], random: () => number): CompletionDays {
  const past = keys.slice(0, -1);
  return Object.fromEntries(past.filter(() => random() < consistency).map((key) => [key, true as const]));
}

function toHabit(sample: SampleHabit, createdAt: string, translate: SampleTranslator): Habit {
  const { category, color, weeklyTarget } = sample;
  const text = translate(sample.key);
  return {
    ...text,
    category,
    color,
    weeklyTarget,
    id: `sample-${sample.key}`,
    createdAt,
    archivedAt: null,
  };
}

/** Six habits with 30 days of history ending yesterday (today is left to the user). */
export function buildSampleData(today: Date, translate: SampleTranslator): SampleData {
  const keys = lastNDayKeys(SAMPLE_HISTORY_DAYS, today);
  const random = createRandom(2026);
  const habits = SAMPLE_HABITS.map((sample) => toHabit(sample, keys[0] ?? '', translate));
  const completions = Object.fromEntries(
    SAMPLE_HABITS.map((sample) => [`sample-${sample.key}`, sampleHistory(sample.consistency, keys, random)]),
  );
  return { habits, completions };
}
