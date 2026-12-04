import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../utils';

interface ProgressRingProps {
  progress: number; // 0..1
  size?: number;
  strokeWidth?: number;
  trackClassName?: string;
  fillClassName?: string;
  children?: ReactNode;
}

export function ProgressRing({
  progress,
  size = 64,
  strokeWidth = 6,
  trackClassName = 'text-stone-200 dark:text-slate-600',
  fillClassName = 'text-amber-400',
  children,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, progress));
  const offset = circumference * (1 - clamped);
  const center = size / 2;

  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={trackClassName}
          stroke="currentColor"
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className={fillClassName}
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 80ms linear' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">{children}</span>
    </span>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-slate-700 dark:text-amber-300',
        className
      )}
    >
      {children}
    </span>
  );
}

export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-300 to-sky-300 font-heading font-bold text-white shadow-inner"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
}

export function SectionHeader({ title, subtitle, icon: Icon }: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-center gap-3">
      {Icon && (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-amber-500 shadow-sm dark:bg-slate-800">
          <Icon size={22} aria-hidden="true" />
        </span>
      )}
      <div>
        <h2 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">{title}</h2>
        {subtitle && <p className="text-sm text-stone-500 dark:text-stone-300">{subtitle}</p>}
      </div>
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex w-full items-center justify-between gap-4 rounded-2xl bg-stone-50 px-4 py-3 text-left dark:bg-slate-700/60"
    >
      <span className="font-body font-semibold text-stone-600 dark:text-stone-100">{label}</span>
      <span
        className={cn(
          'relative h-8 w-14 shrink-0 rounded-full transition-colors',
          checked ? 'bg-emerald-400' : 'bg-stone-300 dark:bg-slate-600'
        )}
      >
        <span
          className={cn(
            'absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-7' : 'translate-x-1'
          )}
        />
      </span>
    </button>
  );
}

/** A simple horizontal progress bar — used by Parent Mode's Learning Progress panel. */
export function LinearProgress({
  percent,
  emoji,
  label,
  colorClassName = 'bg-amber-400',
}: {
  percent: number;
  emoji?: string;
  label: string;
  colorClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-body font-semibold text-stone-600 dark:text-stone-200">
          {emoji && <span aria-hidden="true">{emoji} </span>}
          {label}
        </span>
        <span className="text-stone-400 dark:text-stone-400">{clamped}%</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-slate-700">
        <div
          className={cn('h-full rounded-full transition-all', colorClassName)}
          style={{ width: `${clamped}%` }}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
