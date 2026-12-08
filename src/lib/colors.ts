import type { HabitCategory, HabitColor } from '@/types';

export const CATEGORY_HEX: Record<HabitCategory, string> = {
  health: '#0ea5e9',
  learning: '#f59e0b',
  fitness: '#10b981',
  mindfulness: '#8b5cf6',
  productivity: '#6366f1',
};

interface ColorClasses {
  dot: string;
  soft: string;
  solid: string;
  hex: string;
}

/** Static class names so Tailwind can see every colour at build time. */
export const HABIT_COLOR_CLASSES: Record<HabitColor, ColorClasses> = {
  indigo: {
    dot: 'bg-indigo-500',
    soft: 'bg-indigo-50 text-indigo-700',
    solid: 'bg-indigo-500 text-white',
    hex: '#6366f1',
  },
  emerald: {
    dot: 'bg-emerald-500',
    soft: 'bg-emerald-50 text-emerald-700',
    solid: 'bg-emerald-500 text-white',
    hex: '#10b981',
  },
  sky: {
    dot: 'bg-sky-500',
    soft: 'bg-sky-50 text-sky-700',
    solid: 'bg-sky-500 text-white',
    hex: '#0ea5e9',
  },
  amber: {
    dot: 'bg-amber-500',
    soft: 'bg-amber-50 text-amber-700',
    solid: 'bg-amber-500 text-white',
    hex: '#f59e0b',
  },
  rose: {
    dot: 'bg-rose-500',
    soft: 'bg-rose-50 text-rose-700',
    solid: 'bg-rose-500 text-white',
    hex: '#f43f5e',
  },
  violet: {
    dot: 'bg-violet-500',
    soft: 'bg-violet-50 text-violet-700',
    solid: 'bg-violet-500 text-white',
    hex: '#8b5cf6',
  },
};
