import { clsx } from 'clsx';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader } from '@/components/ui/Card';
import { useDayCell, useWeek } from '@/features/board/board';
import { StreakBadge } from '@/features/habits/HabitsPage';
import { useHabitMetrics } from '@/features/habits/habits';
import { useLanguage } from '@/i18n';
import { HABIT_COLOR_CLASSES } from '@/lib/colors';
import { toDateKey } from '@/lib/dates';
import { formatDayMonth, formatWeekday } from '@/lib/utils';
import type { DateKey, Habit } from '@/types';

interface DayCellProps {
  habit: Habit;
  dateKey: DateKey;
  todayKey: DateKey;
  allowBackfill: boolean;
}

function DayCell({ habit, dateKey, todayKey, allowBackfill }: DayCellProps) {
  const cell = useDayCell(habit, dateKey, todayKey, allowBackfill);
  const tone = cell.done ? HABIT_COLOR_CLASSES[habit.color].solid : 'bg-slate-100 hover:bg-slate-200';
  const backfillRing = cell.isBackfill && !cell.done && 'border border-dashed border-slate-400 bg-white';
  return (
    <td className={clsx('p-1 text-center', dateKey === todayKey && 'bg-brand-50/70')}>
      <button
        type="button"
        aria-pressed={cell.done}
        aria-label={cell.label}
        title={cell.hint}
        disabled={cell.disabled}
        onClick={cell.toggle}
        className={clsx(
          'mx-auto grid size-9 place-items-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40',
          tone,
          backfillRing,
        )}
      >
        {cell.done && <Check className="size-4" aria-hidden="true" />}
      </button>
    </td>
  );
}

interface BoardRowProps {
  habit: Habit;
  dayKeys: DateKey[];
  todayKey: DateKey;
  today: Date;
  allowBackfill: boolean;
}

function BoardRow({ habit, dayKeys, todayKey, today, allowBackfill }: BoardRowProps) {
  const { current } = useHabitMetrics(habit.id, today);
  return (
    <tr className="border-t border-slate-100">
      <th scope="row" className="max-w-48 py-2 pe-3 text-start font-medium">
        <span className="flex items-center gap-2">
          <span
            className={clsx('size-2.5 shrink-0 rounded-full', HABIT_COLOR_CLASSES[habit.color].dot)}
            aria-hidden="true"
          />
          <bdi className="truncate">{habit.name}</bdi>
          <StreakBadge count={current} />
        </span>
      </th>
      {dayKeys.map((key) => (
        <DayCell key={key} habit={habit} dateKey={key} todayKey={todayKey} allowBackfill={allowBackfill} />
      ))}
    </tr>
  );
}

function BoardHeader({ days, todayKey }: { days: Date[]; todayKey: string }) {
  const { t } = useTranslation();
  return (
    <thead>
      <tr className="text-xs text-slate-500">
        <th scope="col" className="pb-2 text-start font-medium">
          {t('board.habit')}
        </th>
        {days.map((day) => (
          <DayHeading key={toDateKey(day)} day={day} isToday={toDateKey(day) === todayKey} />
        ))}
      </tr>
    </thead>
  );
}

function DayHeading({ day, isToday }: { day: Date; isToday: boolean }) {
  const { intlLocale } = useLanguage();
  const tone = isToday && 'bg-brand-50/70 text-brand-700';
  return (
    <th
      scope="col"
      aria-current={isToday ? 'date' : undefined}
      className={clsx('min-w-11 rounded-t-lg px-1 pt-1 pb-2 text-center font-medium', tone)}
    >
      <span className="block">{formatWeekday(day, intlLocale)}</span>
      <span className="block text-[11px] font-normal">{formatDayMonth(day, intlLocale)}</span>
    </th>
  );
}

export function WeeklyBoard({ habits }: { habits: Habit[] }) {
  const { t } = useTranslation();
  const week = useWeek();
  const [allowBackfill, setAllowBackfill] = useState(false);
  return (
    <Card>
      <CardHeader
        title={t('board.title')}
        action={<BackfillSwitch checked={allowBackfill} onChange={setAllowBackfill} />}
      />
      <div className="-mx-2 overflow-x-auto px-2">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">{t('board.title')}</caption>
          <BoardHeader days={week.days} todayKey={week.todayKey} />
          <tbody>
            {habits.map((habit) => (
              <BoardRow key={habit.id} habit={habit} {...week} allowBackfill={allowBackfill} />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/** Off by default: days before a habit was created stay locked until the user opts in. */
function BackfillSwitch({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  const { t } = useTranslation();
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600" title={t('board.backfillHint')}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="accent-brand-600 size-4"
      />
      {t('board.backfill')}
    </label>
  );
}
