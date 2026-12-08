import { useMutation } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { type ChatMessage, sendChat } from '@/api/ai';
import { useAppSelector } from '@/app/store';
import { type Language, LANGUAGE_CONFIG, useLanguage } from '@/i18n';
import { lastNDayKeys } from '@/lib/dates';
import { currentStreak, longestStreak, toPercent } from '@/lib/stats';
import type { CompletionDays, Habit } from '@/types';

const COACH_HISTORY_DAYS = 30;

interface CoachContext {
  habit: Pick<Habit, 'name' | 'category' | 'weeklyTarget' | 'notes' | 'createdAt'> & {
    archived: boolean;
  };
  today: string;
  last30Days: { date: string; done: boolean }[];
  completedDays: number;
  completionRatePercent: number;
  currentStreak: number;
  longestStreak: number;
}

/** The only data sent to the AI: one habit and its last 30 days. */
function buildCoachContext(habit: Habit, days: CompletionDays, today: Date): CoachContext {
  const keys = lastNDayKeys(COACH_HISTORY_DAYS, today);
  const last30Days = keys.map((date) => ({ date, done: Boolean(days[date]) }));
  const completedDays = last30Days.filter((day) => day.done).length;
  const { name, category, weeklyTarget, notes, createdAt } = habit;
  return {
    habit: { name, category, weeklyTarget, notes, createdAt, archived: habit.archivedAt !== null },
    today: keys[keys.length - 1] ?? '',
    last30Days,
    completedDays,
    completionRatePercent: toPercent(completedDays, COACH_HISTORY_DAYS),
    currentStreak: currentStreak(days, today),
    longestStreak: longestStreak(days),
  };
}

/** System prompt that scopes the coach to one habit and the active language. */
function buildSystemMessage(context: CoachContext, language: Language): ChatMessage {
  const content = [
    'You are HabitPulse Coach, a warm, practical habit coach.',
    `Always reply in ${LANGUAGE_CONFIG[language].englishName}, whatever language the user writes in.`,
    'You only know about the single habit below. Base every claim on its data; never invent history.',
    'Keep answers short: at most 3 short paragraphs or 5 bullet points, with concrete next steps.',
    'Weekly target is the number of days per week the user aims to complete the habit.',
    'You are not a doctor; for medical concerns suggest seeing a professional.',
    `Habit data (JSON):\n${JSON.stringify(context)}`,
  ].join('\n');
  return { role: 'system', content };
}

/** In-memory chat scoped to one habit. Nothing here is persisted. */
export function useCoachChat(habit: Habit) {
  const { language } = useLanguage();
  const days = useAppSelector((state) => state.completions.byHabit[habit.id]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const mutation = useMutation({
    mutationFn: (history: ChatMessage[]) => {
      const system = buildSystemMessage(buildCoachContext(habit, days ?? {}, new Date()), language);
      return sendChat([system, ...history]);
    },
    onSuccess: (reply) => setMessages((current) => [...current, { role: 'assistant', content: reply }]),
  });

  const send = (text: string) => {
    const history: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(history);
    mutation.mutate(history);
  };
  const retry = () => mutation.mutate(messages);

  return { messages, send, retry, isPending: mutation.isPending, error: mutation.error };
}

/** Draft text for the chat box; submitting sends the trimmed text and clears it. */
export function useComposer(disabled: boolean, onSend: (text: string) => void) {
  const [text, setText] = useState('');
  const canSend = !disabled && text.trim().length > 0;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };
  return { text, setText, canSend, submit };
}
