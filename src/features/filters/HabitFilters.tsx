import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { inputClass } from '@/components/form/Form';
import { SegmentedControl } from '@/components/ui/Card';
import {
  categoryChanged,
  type CategoryFilter,
  searchChanged,
  statusChanged,
  type StatusFilter,
} from '@/features/filters/filtersSlice';
import { HABIT_CATEGORIES } from '@/types';

function SearchInput() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const search = useAppSelector((state) => state.filters.search);
  return (
    <div className="relative flex-1">
      <Search
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
      <input
        type="search"
        aria-label={t('filters.search')}
        value={search}
        placeholder={t('filters.search')}
        className={`${inputClass} ps-9`}
        onChange={(event) => dispatch(searchChanged(event.target.value))}
      />
    </div>
  );
}

const STATUSES: StatusFilter[] = ['active', 'archived'];

function StatusToggle() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.filters.status);
  const options = STATUSES.map((value) => ({ value, label: t(`filters.${value}`) }));
  return (
    <SegmentedControl
      label={t('filters.status')}
      value={status}
      options={options}
      onChange={(value) => dispatch(statusChanged(value))}
    />
  );
}

export function HabitFilters() {
  return (
    <div role="search" className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchInput />
      <CategorySelect />
      <StatusToggle />
    </div>
  );
}

function CategorySelect() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const category = useAppSelector((state) => state.filters.category);
  return (
    <select
      aria-label={t('filters.category')}
      value={category}
      className={`${inputClass} sm:w-48`}
      onChange={(event) => dispatch(categoryChanged(event.target.value as CategoryFilter))}
    >
      <option value="all">{t('filters.allCategories')}</option>
      {HABIT_CATEGORIES.map((value) => (
        <option key={value} value={value}>
          {t(`categories.${value}`)}
        </option>
      ))}
    </select>
  );
}
