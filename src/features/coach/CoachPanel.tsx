import { clsx } from 'clsx';
import { SendHorizontal, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AiError, type ChatMessage } from '@/api/ai';
import { inputClass } from '@/components/form/Form';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Dialog';
import { InlineError } from '@/components/ui/Feedback';
import { useCoachChat, useComposer } from '@/features/coach/coach';
import type { Habit } from '@/types';

interface CoachErrorProps {
  error: Error;
  onRetry: () => void;
}

function CoachError({ error, onRetry }: CoachErrorProps) {
  const { t } = useTranslation();
  const code = error instanceof AiError ? error.code : 'unknown';
  const canRetry = code !== 'missingKey' && code !== 'invalidKey';
  const action = canRetry ? (
    <Button size="sm" variant="secondary" onClick={onRetry}>
      {t('common.retry')}
    </Button>
  ) : undefined;
  return <InlineError message={t(`coach.errors.${code}`)} action={action} />;
}

const SUGGESTION_KEYS = ['consistency', 'missedDays', 'nextWeek', 'motivation'] as const;

interface SuggestedPromptsProps {
  disabled: boolean;
  onSend: (text: string) => void;
}

function SuggestedPrompts({ disabled, onSend }: SuggestedPromptsProps) {
  const { t } = useTranslation();
  return (
    <ul className="flex flex-wrap gap-2" aria-label={t('coach.suggestedTitle')}>
      {SUGGESTION_KEYS.map((key) => (
        <li key={key}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSend(t(`coach.suggestions.${key}`))}
            className="bg-brand-50 text-brand-700 hover:bg-brand-100 rounded-full px-3 py-1.5 text-start text-xs font-medium disabled:opacity-50"
          >
            {t(`coach.suggestions.${key}`)}
          </button>
        </li>
      ))}
    </ul>
  );
}

interface CoachIntroProps {
  disabled: boolean;
  onSend: (text: string) => void;
}

function CoachIntro({ disabled, onSend }: CoachIntroProps) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-slate-600">{t('coach.intro')}</p>
      <Button onClick={() => onSend(t('coach.analyzePrompt'))} disabled={disabled}>
        <Sparkles className="size-4" aria-hidden="true" />
        {t('coach.analyze')}
      </Button>
      <SuggestedPrompts disabled={disabled} onSend={onSend} />
    </div>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const mine = message.role === 'user';
  return (
    <li
      className={clsx(
        'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap',
        mine ? 'bg-brand-600 self-end text-white' : 'self-start bg-slate-100 text-slate-800',
      )}
    >
      <bdi>{message.content}</bdi>
    </li>
  );
}

function MessageList({ messages, isPending }: { messages: ChatMessage[]; isPending: boolean }) {
  const { t } = useTranslation();
  const endRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    // Block body on purpose: newer browsers return a Promise from scrollIntoView,
    // which React would otherwise treat as an effect cleanup function.
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isPending]);
  return (
    <ol aria-live="polite" className="flex flex-col gap-3">
      {messages.map((message, index) => (
        <Bubble key={index} message={message} />
      ))}
      <li ref={endRef} className="self-start text-xs text-slate-500">
        {isPending && t('coach.thinking')}
      </li>
    </ol>
  );
}

interface ChatComposerProps {
  disabled: boolean;
  onSend: (text: string) => void;
}

function ChatComposer({ disabled, onSend }: ChatComposerProps) {
  const { t } = useTranslation();
  const { text, setText, canSend, submit } = useComposer(disabled, onSend);
  return (
    <form onSubmit={submit} className="flex gap-2 border-t border-slate-200 p-4">
      <input
        aria-label={t('coach.placeholder')}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={t('coach.placeholder')}
        className={inputClass}
        autoComplete="off"
      />
      <Button type="submit" disabled={!canSend} aria-label={t('coach.send')}>
        <SendHorizontal className="size-4 rtl:-scale-x-100" aria-hidden="true" />
      </Button>
    </form>
  );
}

interface CoachPanelProps {
  habit: Habit | null;
  onClose: () => void;
}

export function CoachPanel({ habit, onClose }: CoachPanelProps) {
  const { t } = useTranslation();
  return (
    <Drawer open={habit !== null} title={t('coach.title', { habit: habit?.name ?? '' })} onClose={onClose}>
      {habit && <CoachChat key={habit.id} habit={habit} />}
    </Drawer>
  );
}

function CoachChat({ habit }: { habit: Habit }) {
  const { t } = useTranslation();
  const { messages, send, retry, isPending, error } = useCoachChat(habit);
  return (
    <>
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
        <CoachIntro disabled={isPending} onSend={send} />
        <MessageList messages={messages} isPending={isPending} />
        {error && !isPending && <CoachError error={error} onRetry={retry} />}
      </div>
      <p className="px-5 pb-1 text-[11px] text-slate-400">{t('coach.privacy')}</p>
      <ChatComposer disabled={isPending} onSend={send} />
    </>
  );
}
