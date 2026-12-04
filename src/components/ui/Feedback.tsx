import type { ReactNode } from 'react';
import { cn } from '../../utils';

export function LoadingState({ label = 'Đang tải…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-stone-400 dark:text-stone-400">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-stone-200 border-t-amber-400 dark:border-slate-600 dark:border-t-amber-400" />
      <p className="font-body text-sm">{label}</p>
    </div>
  );
}

interface EmptyStateProps {
  emoji?: string;
  title: string;
  description?: string;
  className?: string;
  children?: ReactNode;
}

export function EmptyState({ emoji = '🌈', title, description, className, children }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-stone-200 bg-white/60 p-8 text-center dark:border-slate-600 dark:bg-slate-800/60',
        className
      )}
    >
      <span className="text-4xl" aria-hidden="true">
        {emoji}
      </span>
      <h3 className="font-heading text-lg font-bold text-stone-600 dark:text-stone-100">{title}</h3>
      {description && <p className="max-w-sm text-sm text-stone-500 dark:text-stone-300">{description}</p>}
      {children}
    </div>
  );
}

export function ErrorState({ title = 'Ối, có lỗi nhỏ rồi!', description }: { title?: string; description?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-3xl bg-rose-50 p-8 text-center dark:bg-slate-800">
      <span className="text-4xl" aria-hidden="true">
        😊
      </span>
      <h3 className="font-heading text-lg font-bold text-rose-500">{title}</h3>
      {description && <p className="max-w-sm text-sm text-stone-500 dark:text-stone-300">{description}</p>}
    </div>
  );
}
