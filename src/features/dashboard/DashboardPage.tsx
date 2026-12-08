import type { TFunction } from 'i18next';
import { CalendarCheck, CircleCheckBig, Flame, ListChecks, type LucideIcon, Pencil } from 'lucide-react';
import { lazy, type ReactNode, Suspense, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useAppSelector } from '@/app/store';
import { Avatar, Card } from '@/components/ui/Card';
import { EmptyState, Skeleton } from '@/components/ui/Feedback';
import { DataControls } from '@/features/data/DataControls';
import { selectCompletions, selectHabits } from '@/features/habits/habits';
import { ActivityHeatmap } from '@/features/heatmap/ActivityHeatmap';
import { goalLabel } from '@/features/profile/profile';
import { QuoteBanner } from '@/features/quote/QuoteBanner';
import { useToday } from '@/lib/dates';
import { computeDashboardStats, type DashboardStats } from '@/lib/stats';
import type { UserProfile } from '@/types';

function useDashboardStats() {
  const habits = useAppSelector(selectHabits);
  const completions = useAppSelector(selectCompletions);
  const today = useToday();
  return useMemo(() => computeDashboardStats(habits, completions, today), [habits, completions, today]);
}

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  tone: string;
}

function StatCard({ icon: Icon, label, value, detail, tone }: StatCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-0.5 text-2xl font-bold text-slate-900">{value}</p>
        {detail && <p className="mt-0.5 text-xs text-slate-500">{detail}</p>}
      </div>
    </div>
  );
}

type StatKey = 'active' | 'today' | 'bestStreak' | 'monthlyRate';

const STAT_STYLES: Record<StatKey, { icon: LucideIcon; tone: string }> = {
  active: { icon: ListChecks, tone: 'bg-brand-50 text-brand-600' },
  today: { icon: CircleCheckBig, tone: 'bg-emerald-50 text-emerald-600' },
  bestStreak: { icon: Flame, tone: 'bg-orange-50 text-orange-600' },
  monthlyRate: { icon: CalendarCheck, tone: 'bg-violet-50 text-violet-600' },
};

function statValues(stats: DashboardStats, t: TFunction): Record<StatKey, { value: string | number; detail?: string }> {
  const { completed, total, percent } = stats.today;
  return {
    active: { value: stats.activeCount },
    today: { value: `${percent}%`, detail: t('dashboard.stats.todayDetail', { completed, total }) },
    bestStreak: { value: stats.bestStreak, detail: t('dashboard.stats.days', { count: stats.bestStreak }) },
    monthlyRate: { value: `${stats.monthlyRate}%` },
  };
}

function StatGrid() {
  const { t } = useTranslation();
  const values = statValues(useDashboardStats(), t);
  const keys = Object.keys(STAT_STYLES) as StatKey[];
  return (
    <section aria-label={t('dashboard.statsLabel')} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {keys.map((key) => (
        <StatCard key={key} {...STAT_STYLES[key]} {...values[key]} label={t(`dashboard.stats.${key}`)} />
      ))}
    </section>
  );
}

function ProfileFacts({ profile }: { profile: UserProfile }) {
  const { t } = useTranslation();
  const rows: [string, string][] = [
    [t('dashboard.profile.height'), t('dashboard.profile.heightValue', { value: profile.heightCm })],
    [t('dashboard.profile.weight'), t('dashboard.profile.weightValue', { value: profile.weightKg })],
    [t('dashboard.profile.goal'), goalLabel(profile, t)],
  ];
  return (
    <dl className="grid w-full gap-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-slate-500">{label}</dt>
          <dd className="font-medium text-slate-800">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProfileCard() {
  const { t } = useTranslation();
  const profile = useAppSelector((state) => state.profile.data);
  if (!profile) return null;
  return (
    <Card className="flex flex-col items-center gap-4 text-center">
      <Avatar src={profile.avatar} name={profile.fullName} className="size-20 text-xl" />
      <h2 className="text-lg font-semibold text-slate-900">{profile.fullName}</h2>
      <ProfileFacts profile={profile} />
      <Link
        to="/profile"
        state={{ edit: true }}
        className="text-brand-600 hover:text-brand-700 inline-flex items-center gap-1.5 text-sm font-medium"
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        {t('dashboard.profile.edit')}
      </Link>
    </Card>
  );
}

function DashboardEmpty() {
  const { t } = useTranslation();
  const action = (
    <>
      <DataControls />
      <Link
        to="/habits"
        className="bg-brand-600 hover:bg-brand-700 inline-flex h-8 items-center rounded-lg px-3 text-sm font-medium text-white"
      >
        {t('habits.new')}
      </Link>
    </>
  );
  return <EmptyState title={t('dashboard.empty')} description={t('dashboard.emptyHint')} action={action} />;
}

const ChartsSection = lazy(() => import('@/features/dashboard/Charts'));

export function DashboardPage() {
  const { t } = useTranslation();
  const name = useAppSelector((state) => state.profile.data?.fullName.split(' ')[0] ?? '');
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-slate-900">{t('dashboard.greeting', { name })}</h1>
      <QuoteBanner />
      <StatGrid />
      <div className="grid gap-6 lg:grid-cols-3">
        <ProfileCard />
        <DashboardCharts />
      </div>
      <ActivityHeatmap />
    </div>
  );
}

function DashboardCharts() {
  const hasHabits = useAppSelector((state) => state.habits.items.length > 0);
  return (
    <div className="grid gap-6 lg:col-span-2">
      {hasHabits ? (
        <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
          <ChartsSection />
        </Suspense>
      ) : (
        <DashboardEmpty />
      )}
    </div>
  );
}
