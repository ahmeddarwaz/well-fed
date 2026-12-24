import { useEffect, useId } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  maxWidth?: string;
  children: ReactNode;
}

export function Modal({
  open,
  title,
  onClose,
  maxWidth = 'max-w-lg',
  children,
}: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      data-testid="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${maxWidth} overflow-hidden rounded-2xl border border-[var(--wf-border)] bg-[var(--wf-surface)] shadow-2xl`}
      >
        <div className="flex items-center justify-between border-b border-[var(--wf-border)] bg-[var(--wf-bg)]/60 px-6 py-4">
          <h2
            id={titleId}
            className="font-display text-lg font-bold text-[var(--wf-ink)]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="rounded-xl p-1.5 text-[var(--wf-ink-muted)] transition-colors hover:bg-[var(--wf-surface-muted)] hover:text-[var(--wf-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--wf-accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
