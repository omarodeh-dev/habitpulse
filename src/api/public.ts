import axios from 'axios';
import { z } from 'zod';
import type { HabitCategory } from '@/types';

/** Shared client for the public, key-less APIs (quotes, habit ideas). */
const publicHttp = axios.create({ timeout: 10_000 });

const QUOTE_URL = 'https://dummyjson.com/quotes/random';

const quoteSchema = z.object({ quote: z.string().min(1), author: z.string().min(1) });

export interface Quote {
  text: string;
  author: string;
}

export async function fetchRandomQuote(signal?: AbortSignal): Promise<Quote> {
  const { data } = await publicHttp.get<unknown>(QUOTE_URL, { signal });
  const parsed = quoteSchema.parse(data);
  return { text: parsed.quote, author: parsed.author };
}

const BORED_URL = 'https://bored.api.lewagon.com/api/activity';
const TODO_URL = 'https://dummyjson.com/todos/random';

const boredSchema = z.object({ activity: z.string().min(1), type: z.string().optional() });
const todoSchema = z.object({ todo: z.string().min(1) });

export interface HabitSuggestion {
  name: string;
  /** Best-guess category, when the source provides a hint. */
  category: HabitCategory | null;
}

const BORED_TYPE_TO_CATEGORY: Record<string, HabitCategory> = {
  education: 'learning',
  music: 'learning',
  relaxation: 'mindfulness',
  busywork: 'productivity',
  diy: 'productivity',
  cooking: 'health',
  recreational: 'fitness',
};

async function fetchFromBored(): Promise<HabitSuggestion> {
  const { data } = await publicHttp.get<unknown>(BORED_URL);
  const parsed = boredSchema.parse(data);
  return { name: parsed.activity, category: BORED_TYPE_TO_CATEGORY[parsed.type ?? ''] ?? null };
}

async function fetchFromTodos(): Promise<HabitSuggestion> {
  const { data } = await publicHttp.get<unknown>(TODO_URL);
  return { name: todoSchema.parse(data).todo, category: null };
}

/** Bored API first; dummyjson todos if it is down or returns junk. */
export async function fetchHabitSuggestion(): Promise<HabitSuggestion> {
  try {
    return await fetchFromBored();
  } catch {
    return fetchFromTodos();
  }
}
