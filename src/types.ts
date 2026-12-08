/** Local calendar date in `YYYY-MM-DD` form. Never derived from UTC. */
export type DateKey = string;

export const HABIT_CATEGORIES = ['health', 'learning', 'fitness', 'mindfulness', 'productivity'] as const;
export type HabitCategory = (typeof HABIT_CATEGORIES)[number];

export const HABIT_COLORS = ['indigo', 'emerald', 'sky', 'amber', 'rose', 'violet'] as const;
export type HabitColor = (typeof HABIT_COLORS)[number];

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  color: HabitColor;
  /** Days per week the user aims to complete the habit (1–7). */
  weeklyTarget: number;
  notes: string;
  createdAt: DateKey;
  /** Day the habit was archived, or null while it is active. */
  archivedAt: DateKey | null;
}

export type HabitDraft = Pick<Habit, 'name' | 'category' | 'color' | 'weeklyTarget' | 'notes'>;

/** Set of completed days for one habit. */
export type CompletionDays = Record<DateKey, true>;

/** Completed days keyed by habit id. */
export type CompletionMap = Record<string, CompletionDays>;

export const GENDERS = ['male', 'female'] as const;
type Gender = (typeof GENDERS)[number];

export const WELLNESS_GOALS = [
  'buildRoutine',
  'improveFitness',
  'loseWeight',
  'reduceStress',
  'learnSkills',
  'sleepBetter',
  'other',
] as const;
type WellnessGoal = (typeof WELLNESS_GOALS)[number];

export interface UserProfile {
  fullName: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  goal: WellnessGoal;
  /** The user's own goal, used when `goal` is 'other'. */
  customGoal?: string;
  /** Resized avatar as a data URL, or null when none was uploaded. */
  avatar: string | null;
}
