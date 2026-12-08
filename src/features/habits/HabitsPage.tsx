import { clsx } from 'clsx';
import { Archive, ArchiveRestore, Bot, Flame, Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/store';
import { Button, IconButton } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/Feedback';
import { WeeklyBoard } from '@/features/board/WeeklyBoard';
import { CoachPanel } from '@/features/coach/CoachPanel';
import { DataControls } from '@/features/data/DataControls';
import { HabitFilters } from '@/features/filters/HabitFilters';
import { HabitFormDialog } from '@/features/habits/HabitForm';
import { selectFilteredHabits, useHabitDialogs, useHabitMetrics } from '@/features/habits/habits';
import { HABIT_COLOR_CLASSES } from '@/lib/colors';
import { useToday } from '@/lib/dates';
import type { Habit } from '@/types';

export function StreakBadge({ count }: { count: number }) {
  const { t } = useTranslation();
  const tone = count > 0 ? 'bg-orange-50 text-orange-700' : 'bg-slate-100 text-slate-500';
  return (
    <span
      className={clsx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold', tone)}
      title={t('habits.streak', { count })}
    >
      <Flame className="size-3.5" aria-hidden="true" />
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{t('habits.streak', { count })}</span>
    </span>
  );
}

/** Category, streaks and weekly progress line shown under a habit's name. */
function HabitMeta({ habit }: { habit: Habit }) {
  const { t } = useTranslation();
  const metrics = useHabitMetrics(habit.id, useToday());
  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
      <span className={clsx('rounded-full px-2 py-0.5 font-medium', HABIT_COLOR_CLASSES[habit.color].soft)}>
        {t(`categories.${habit.category}`)}
      </span>
      <StreakBadge count={metrics.current} />
      <span className="text-slate-500">
        {t('habits.weekProgress', { done: metrics.thisWeek, target: habit.weeklyTarget })}
      </span>
      <span className="text-slate-500">{t('habits.longest', { count: metrics.longest })}</span>
    </div>
  );
}

interface HabitActionHandlers {
  onEdit: (habit: Habit) => void;
  onToggleArchive: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
  onAskAi: (habit: Habit) => void;
}

type HabitActionsProps = HabitActionHandlers & { habit: Habit };

function HabitActions({ habit, onEdit, onToggleArchive, onDelete, onAskAi }: HabitActionsProps) {
  const { t } = useTranslation();
  const archived = habit.archivedAt !== null;
  return (
    <div className="flex flex-wrap items-center gap-1">
      <Button size="sm" variant="secondary" onClick={() => onAskAi(habit)}>
        <Bot className="size-4" aria-hidden="true" />
        {t('habits.actions.askAi')}
      </Button>
      <IconButton icon={Pencil} label={t('habits.actions.edit')} onClick={() => onEdit(habit)} />
      <IconButton
        icon={archived ? ArchiveRestore : Archive}
        label={t(archived ? 'habits.actions.restore' : 'habits.actions.archive')}
        onClick={() => onToggleArchive(habit)}
      />
      <IconButton
        icon={Trash2}
        label={t('habits.actions.delete')}
        className="text-rose-600 hover:bg-rose-50"
        onClick={() => onDelete(habit)}
      />
    </div>
  );
}

function HabitCard({ habit, ...handlers }: HabitActionHandlers & { habit: Habit }) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
      <div className="flex items-start gap-3">
        <span
          className={clsx('mt-1.5 size-3 shrink-0 rounded-full', HABIT_COLOR_CLASSES[habit.color].dot)}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-slate-900">
            <bdi>{habit.name}</bdi>
          </h3>
          <HabitMeta habit={habit} />
        </div>
      </div>
      {habit.notes && (
        <p className="line-clamp-2 text-sm text-slate-600">
          <bdi>{habit.notes}</bdi>
        </p>
      )}
      <HabitActions habit={habit} {...handlers} />
    </li>
  );
}

function HabitList({ habits, ...handlers }: HabitActionHandlers & { habits: Habit[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {habits.map((habit) => (
        <HabitCard key={habit.id} habit={habit} {...handlers} />
      ))}
    </ul>
  );
}

/** Form, delete confirmation and AI coach overlays for the habits page. */
function HabitDialogs({ dialogs }: { dialogs: ReturnType<typeof useHabitDialogs> }) {
  const { t } = useTranslation();
  const { form, deleting } = dialogs;
  return (
    <>
      <HabitFormDialog open={form.open} habit={form.open ? form.habit : null} onClose={dialogs.closeForm} />
      <ConfirmDialog
        open={deleting !== null}
        title={t('habits.deleteTitle')}
        body={t('habits.deleteBody', { name: deleting?.name ?? '' })}
        confirmLabel={t('habits.actions.delete')}
        onConfirm={dialogs.confirmDelete}
        onCancel={dialogs.cancelDelete}
      />
      <CoachPanel habit={dialogs.coachHabit} onClose={dialogs.closeCoach} />
    </>
  );
}

/** Board and cards for the habits that match the current filters. */
function HabitsContent(handlers: HabitActionHandlers) {
  const { t } = useTranslation();
  const habits = useAppSelector(selectFilteredHabits);
  const status = useAppSelector((state) => state.filters.status);
  const hasAny = useAppSelector((state) => state.habits.items.length > 0);
  if (!hasAny)
    return <EmptyState title={t('habits.empty')} description={t('habits.emptyHint')} action={<DataControls />} />;
  if (habits.length === 0)
    return <EmptyState title={t(status === 'active' ? 'habits.noMatch' : 'habits.noArchived')} />;
  return (
    <div className="flex flex-col gap-6">
      {status === 'active' && <WeeklyBoard habits={habits} />}
      <HabitList habits={habits} {...handlers} />
    </div>
  );
}

export function HabitsPage() {
  const dialogs = useHabitDialogs();
  return (
    <div className="flex flex-col gap-6">
      <HabitsToolbar onCreate={dialogs.openCreate} />
      <HabitFilters />
      <HabitsContent {...dialogs.handlers} />
      <HabitDialogs dialogs={dialogs} />
    </div>
  );
}

function HabitsToolbar({ onCreate }: { onCreate: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold text-slate-900">{t('habits.title')}</h1>
      <div className="flex flex-wrap items-center gap-2">
        <DataControls />
        <Button onClick={onCreate}>
          <Plus className="size-4" aria-hidden="true" />
          {t('habits.new')}
        </Button>
      </div>
    </div>
  );
}
