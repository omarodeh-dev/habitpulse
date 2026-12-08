import { clsx } from 'clsx';
import { Activity, Languages, LayoutDashboard, ListChecks, LogOut, type LucideIcon, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet } from 'react-router-dom';
import { useAppDispatch } from '@/app/store';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { signedOut } from '@/features/auth/auth';
import { languageChanged } from '@/features/preferences/preferencesSlice';
import { LANGUAGE_CONFIG, otherLanguage, useLanguage } from '@/i18n';

export function Logo() {
  const { t } = useTranslation();
  return (
    <span className="flex items-center gap-2 text-lg font-bold text-slate-900">
      <span className="bg-brand-600 grid size-8 place-items-center rounded-lg text-white">
        <Activity className="size-5" aria-hidden="true" />
      </span>
      {t('app.name')}
    </span>
  );
}

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { language } = useLanguage();
  const next = otherLanguage(language);
  return (
    <Button
      variant="ghost"
      size="sm"
      lang={next}
      aria-label={t('header.switchLanguage')}
      onClick={() => dispatch(languageChanged(next))}
    >
      <Languages className="size-4" aria-hidden="true" />
      {LANGUAGE_CONFIG[next].nativeName}
    </Button>
  );
}

const LINKS: { to: string; key: 'dashboard' | 'habits' | 'profile'; icon: LucideIcon }[] = [
  { to: '/', key: 'dashboard', icon: LayoutDashboard },
  { to: '/habits', key: 'habits', icon: ListChecks },
  { to: '/profile', key: 'profile', icon: UserRound },
];

function linkClass({ isActive }: { isActive: boolean }): string {
  const tone = isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100';
  return clsx('flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium', tone);
}

function MainNav() {
  const { t } = useTranslation();
  return (
    <nav aria-label={t('nav.label')} className="flex items-center gap-1">
      {LINKS.map(({ to, key, icon: Icon }) => (
        <NavLink key={to} to={to} end className={linkClass}>
          <Icon className="size-4" aria-hidden="true" />
          <span className="hidden md:inline">{t(`nav.${key}`)}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function Header() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Logo />
        <MainNav />
        <div className="ms-auto flex items-center gap-1">
          <LanguageSwitcher />
          <Button variant="ghost" size="sm" onClick={() => dispatch(signedOut())}>
            <LogOut className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            <span className="hidden sm:inline">{t('header.signOut')}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function AppLayout() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}

/** Friendly fallback for unexpected render errors anywhere in a route. */
export function RouteError() {
  const { t } = useTranslation();
  const reload = (
    <a href="/" className="bg-brand-600 inline-flex h-8 items-center rounded-lg px-3 text-sm font-medium text-white">
      {t('errors.reload')}
    </a>
  );
  return (
    <main className="mx-auto max-w-lg p-8">
      <EmptyState title={t('errors.title')} description={t('errors.body')} action={reload} />
    </main>
  );
}
