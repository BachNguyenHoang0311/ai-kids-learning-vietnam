import { useState, type HTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import type { AreaDef, ModuleDef } from '../../types';
import { useSound } from '../../context/SoundContext';
import { cn } from '../../utils';

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      {...rest}
      className={cn('rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-800', className)}
    >
      {children}
    </div>
  );
}

export function AreaCard({ area }: { area: AreaDef }) {
  const { play } = useSound();
  const Icon = area.Icon;
  return (
    <Link
      to={`/${area.id}`}
      onClick={() => play('tap')}
      className={cn(
        'flex flex-col items-center gap-3 rounded-3xl p-6 text-center shadow-sm transition-transform active:scale-95 hover:-translate-y-1 hover:shadow-md',
        area.card
      )}
    >
      <span className={cn('flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-inner', area.badge)}>
        <Icon size={32} strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">{area.label}</span>
      <span className="text-sm text-stone-500 dark:text-stone-300">{area.tagline}</span>
    </Link>
  );
}

export function ActivityCard({
  emoji,
  label,
  description,
  onClick,
}: {
  emoji: string;
  label: string;
  description: string;
  onClick: () => void;
}) {
  const { play } = useSound();
  return (
    <button
      type="button"
      onClick={() => {
        play('tap');
        onClick();
      }}
      className="flex flex-col items-start gap-2 rounded-3xl bg-white p-5 text-left shadow-sm transition-transform active:scale-95 hover:-translate-y-1 hover:shadow-md dark:bg-slate-800"
    >
      <span className="text-3xl" aria-hidden="true">
        {emoji}
      </span>
      <span className="font-heading text-lg font-bold text-stone-700 dark:text-stone-100">{label}</span>
      <p className="text-sm text-stone-500 dark:text-stone-300">{description}</p>
    </button>
  );
}

export function LiveModuleCard({ module }: { module: ModuleDef }) {
  const { play } = useSound();
  if (!module.path) return null;

  return (
    <Link
      to={module.path}
      onClick={() => play('tap')}
      className="flex flex-col items-start gap-2 rounded-3xl bg-white p-5 text-left shadow-sm transition-transform active:scale-95 hover:-translate-y-1 hover:shadow-md dark:bg-slate-800"
    >
      <div className="flex w-full items-center justify-between">
        <span className="text-3xl" aria-hidden="true">
          {module.emoji}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-600 dark:bg-slate-700 dark:text-emerald-300">
          ▶ Vào học
        </span>
      </div>
      <span className="font-heading text-lg font-bold text-stone-700 dark:text-stone-100">{module.label}</span>
      <p className="text-sm text-stone-500 dark:text-stone-300">{module.teaser}</p>
    </Link>
  );
}

export function ComingSoonCard({ module }: { module: ModuleDef }) {
  const { play } = useSound();
  const [wobbling, setWobbling] = useState(false);

  const handleTap = () => {
    play('gentle');
    setWobbling(true);
    window.setTimeout(() => setWobbling(false), 600);
  };

  return (
    <button
      type="button"
      onClick={handleTap}
      className={cn(
        'flex flex-col items-start gap-2 rounded-3xl border-2 border-dashed border-stone-200 bg-white/80 p-5 text-left shadow-sm transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 dark:border-slate-600 dark:bg-slate-800/80',
        wobbling && 'animate-wiggle'
      )}
    >
      <div className="flex w-full items-center justify-between">
        <span className="text-3xl" aria-hidden="true">
          {module.emoji}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-600 dark:bg-slate-700 dark:text-amber-300">
          <Sparkles size={12} aria-hidden="true" />
          Sắp có
        </span>
      </div>
      <span className="font-heading text-lg font-bold text-stone-700 dark:text-stone-100">{module.label}</span>
      <p className="text-sm text-stone-500 dark:text-stone-300">{module.teaser}</p>
    </button>
  );
}
