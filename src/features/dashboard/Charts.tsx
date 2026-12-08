import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppSelector } from '@/app/store';
import { Card, CardHeader } from '@/components/ui/Card';
import { selectCompletions, selectHabits } from '@/features/habits/habits';
import { useLanguage } from '@/i18n';
import { CATEGORY_HEX } from '@/lib/colors';
import { fromDateKey, lastNDayKeys, useToday } from '@/lib/dates';
import { completionsByCategory, dayProgress } from '@/lib/stats';
import { formatDayMonth } from '@/lib/utils';
import { HABIT_CATEGORIES } from '@/types';

const TREND_DAYS = 14;
const CATEGORY_DAYS = 30;

/** Daily completion % for the last two weeks, labelled in the active locale. */
function useTrendData() {
  const habits = useAppSelector(selectHabits);
  const completions = useAppSelector(selectCompletions);
  const today = useToday();
  const { intlLocale } = useLanguage();
  return useMemo(
    () =>
      lastNDayKeys(TREND_DAYS, today).map((key) => ({
        label: formatDayMonth(fromDateKey(key), intlLocale),
        percent: dayProgress(habits, completions, key).percent,
      })),
    [habits, completions, today, intlLocale],
  );
}

/** Completions per category over the last 30 days, empty categories removed. */
function useCategoryData() {
  const { t } = useTranslation();
  const habits = useAppSelector(selectHabits);
  const completions = useAppSelector(selectCompletions);
  const today = useToday();
  return useMemo(() => {
    const totals = completionsByCategory(habits, completions, lastNDayKeys(CATEGORY_DAYS, today));
    return HABIT_CATEGORIES.map((category) => ({
      category,
      name: t(`categories.${category}`),
      value: totals[category] ?? 0,
    })).filter((entry) => entry.value > 0);
  }, [habits, completions, today, t]);
}

const TICK = { fontSize: 11, fill: '#64748b' };
const AXIS_BASE = { tick: TICK, tickLine: false, axisLine: false } as const;
const MARGIN = { top: 4, right: 4, bottom: 0, left: 4 };

function formatPercent(value: number): string {
  return `${value}%`;
}

function TrendChart() {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader title={t('dashboard.charts.trend')} />
      <div className="h-56" dir="ltr" role="img" aria-label={t('dashboard.charts.trendLabel')}>
        <TrendBars />
      </div>
    </Card>
  );
}

/** Rendered in an LTR box (SVG text layout); axes are mirrored in RTL so time flows right-to-left. */
function TrendBars() {
  const { t } = useTranslation();
  const rtl = useLanguage().direction === 'rtl';
  const tooltipFormatter = (value: unknown) => [`${String(value)}%`, t('dashboard.charts.completion')];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={useTrendData()} margin={MARGIN}>
        <CartesianGrid vertical={false} stroke="#e2e8f0" />
        <XAxis {...AXIS_BASE} dataKey="label" reversed={rtl} interval="preserveStartEnd" />
        <YAxis
          {...AXIS_BASE}
          orientation={rtl ? 'right' : 'left'}
          domain={[0, 100]}
          tickFormatter={formatPercent}
          width={40}
        />
        <Tooltip cursor={{ fill: '#eef2ff' }} formatter={tooltipFormatter} />
        <Bar dataKey="percent" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function CategoryChart() {
  const { t } = useTranslation();
  const data = useCategoryData();
  return (
    <Card>
      <CardHeader title={t('dashboard.charts.categories')} />
      {data.length === 0 ? (
        <p className="grid h-56 place-items-center text-sm text-slate-500">{t('dashboard.charts.empty')}</p>
      ) : (
        <div className="h-56" dir="ltr" role="img" aria-label={t('dashboard.charts.categoriesLabel')}>
          <CategoryDonut data={data} />
        </div>
      )}
    </Card>
  );
}

function CategoryDonut({ data }: { data: ReturnType<typeof useCategoryData> }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2}>
          {data.map((entry) => (
            <Cell key={entry.category} fill={CATEGORY_HEX[entry.category]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

/** Loaded lazily so the charting library stays out of the initial bundle. */
export default function ChartsSection() {
  return (
    <>
      <TrendChart />
      <CategoryChart />
    </>
  );
}
