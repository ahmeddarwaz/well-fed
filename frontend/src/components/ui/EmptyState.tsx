import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--wf-border)] bg-[var(--wf-surface)] px-6 py-12 text-center shadow-sm${
        className ? ` ${className}` : ''
      }`}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--wf-accent-soft)] text-[var(--wf-accent)]">
        {icon ?? <Inbox className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="font-display text-lg font-bold text-[var(--wf-ink)]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--wf-ink-muted)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-[var(--wf-accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--wf-accent-hover)] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--wf-accent)] focus:ring-offset-2"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
