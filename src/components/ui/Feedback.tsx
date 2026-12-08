import { clsx } from 'clsx';
import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
      <p className="font-medium text-slate-700">{title}</p>
      {description && <p className="max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

interface InlineErrorProps {
  message: string;
  action?: ReactNode;
}

export function InlineError({ message, action }: InlineErrorProps) {
  return (
    <div role="alert" className="flex items-center gap-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
      <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
      <p className="flex-1">{message}</p>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={clsx('animate-pulse rounded-md bg-slate-200', className)} />;
}
