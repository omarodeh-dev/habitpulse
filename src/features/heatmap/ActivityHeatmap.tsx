import { clsx } from 'clsx';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardHeader, SegmentedControl } from '@/components/ui/Card';
import { HEAT_CLASSES, HEATMAP_RANGES, type HeatmapRange, useHeatmap } from '@/features/heatmap/heatmap';
import { useLanguage } from '@/i18n';
import { HEAT_LEVELS, type HeatCell } from '@/lib/stats';
import { formatLongDate } from '@/lib/utils';

function useCellText(cell: HeatCell): string {
  const { t } = useTranslation();
  const { intlLocale } = useLanguage();
  const detail =
    cell.total === 0
      ? t('heatmap.noHabits')
      : t('heatmap.detail', {
          completed: cell.completed,
          total: cell.total,
          percent: cell.percent,
        });
  return `${formatLongDate(cell.key, intlLocale)}: ${detail}`;
}

function HeatmapCell({ cell }: { cell: HeatCell }) {
  const text = useCellText(cell);
  return (
    <li
      tabIndex={0}
      aria-label={text}
      className={clsx('group relative size-4 rounded-[4px] outline-offset-1 sm:size-5', HEAT_CLASSES[cell.level])}
    >
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-max max-w-56 -translate-x-1/2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg group-hover:block group-focus-visible:block"
      >
        {text}
      </span>
    </li>
  );
}

const LEVEL_RANGES = ['0%', '1–25%', '26–50%', '51–75%', '76–100%'];

function HeatmapLegend() {
  const { t } = useTranslation();
  return (
    <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
      <span>{t('heatmap.less')}</span>
      {HEAT_LEVELS.map((level) => (
        <span key={level} title={LEVEL_RANGES[level]} className={clsx('size-3.5 rounded-[3px]', HEAT_CLASSES[level])}>
          <span className="sr-only">{LEVEL_RANGES[level]}</span>
        </span>
      ))}
      <span>{t('heatmap.more')}</span>
    </div>
  );
}

interface RangeToggleProps {
  value: HeatmapRange;
  onChange: (range: HeatmapRange) => void;
}

function RangeToggle({ value, onChange }: RangeToggleProps) {
  const { t } = useTranslation();
  const options = HEATMAP_RANGES.map((range) => ({
    value: range,
    label: t('heatmap.days', { count: range }),
  }));
  return <SegmentedControl label={t('heatmap.range')} value={value} options={options} onChange={onChange} />;
}

export function ActivityHeatmap() {
  const { t } = useTranslation();
  const [range, setRange] = useState<HeatmapRange>(60);
  const { cells, leadingBlanks } = useHeatmap(range);
  return (
    <Card>
      <CardHeader title={t('heatmap.title')} action={<RangeToggle value={range} onChange={setRange} />} />
      <div className="-mt-10 overflow-x-auto pt-12">
        <ol aria-label={t('heatmap.title')} className="grid w-max grid-flow-col grid-rows-7 gap-1">
          {Array.from({ length: leadingBlanks }, (_, index) => (
            <li key={`blank-${index}`} aria-hidden="true" className="size-4 sm:size-5" />
          ))}
          {cells.map((cell) => (
            <HeatmapCell key={cell.key} cell={cell} />
          ))}
        </ol>
      </div>
      <HeatmapLegend />
    </Card>
  );
}
