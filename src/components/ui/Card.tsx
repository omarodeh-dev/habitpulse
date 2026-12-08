import { clsx } from 'clsx';
import type { HTMLAttributes, ReactNode } from 'react';

export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section className={clsx('rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70', className)} {...props} />
  );
}

interface CardHeaderProps {
  title: ReactNode;
  action?: ReactNode;
}

export function CardHeader({ title, action }: CardHeaderProps) {
  return (
    <header className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-base font-semibold text-slate-800">{title}</h2>
      {action}
    </header>
  );
}

interface AvatarProps {
  src: string | null | undefined;
  name: string;
  className?: string;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || '?'
  );
}

export function Avatar({ src, name, className }: AvatarProps) {
  const base = clsx('shrink-0 rounded-full object-cover ring-2 ring-white', className);
  if (src) return <img src={src} alt={name} className={base} />;
  return (
    <span aria-label={name} className={clsx(base, 'bg-brand-100 text-brand-700 grid place-items-center font-semibold')}>
      {initials(name)}
    </span>
  );
}

interface Option<T> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string | number> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}

/** A small toggle group where exactly one option is pressed. */
export function SegmentedControl<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex shrink-0 rounded-lg bg-slate-100 p-1 text-sm">
      {options.map((option) => (
        <SegmentButton
          key={option.value}
          label={option.label}
          pressed={value === option.value}
          onClick={() => onChange(option.value)}
        />
      ))}
    </div>
  );
}

function SegmentButton({ label, pressed, onClick }: { label: string; pressed: boolean; onClick: () => void }) {
  const tone = pressed ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900';
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={clsx('rounded-md px-3 py-1 font-medium', tone)}
    >
      {label}
    </button>
  );
}
