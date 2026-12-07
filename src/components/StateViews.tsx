import { AlertCircle, PackageOpen, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

export function LoadingSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="glass-panel animate-pulse rounded-2xl p-5">
          <div className="flex items-start gap-3.5">
            <div className="h-14 w-14 shrink-0 rounded-2xl bg-slate-300/40 dark:bg-slate-700/40" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 w-3/4 rounded bg-slate-300/40 dark:bg-slate-700/40" />
              <div className="h-3 w-1/2 rounded bg-slate-300/40 dark:bg-slate-700/40" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-3 w-full rounded bg-slate-300/40 dark:bg-slate-700/40" />
            <div className="h-3 w-5/6 rounded bg-slate-300/40 dark:bg-slate-700/40" />
          </div>
          <div className="mt-5 flex justify-between">
            <div className="h-5 w-20 rounded bg-slate-300/40 dark:bg-slate-700/40" />
            <div className="h-5 w-16 rounded bg-slate-300/40 dark:bg-slate-700/40" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-300/60 bg-rose-50/70 px-6 py-10 text-center backdrop-blur-xl dark:border-rose-500/30 dark:bg-rose-950/35"
    >
      <AlertCircle className="h-9 w-9 text-rose-600 dark:text-rose-400" aria-hidden="true" />
      <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="liquid-btn-primary mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="glass-panel flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-12 text-center">
      <PackageOpen className="h-9 w-9 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
      <h2 className="mt-3 text-base font-semibold text-[var(--text-primary)]">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-[var(--text-secondary)]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
