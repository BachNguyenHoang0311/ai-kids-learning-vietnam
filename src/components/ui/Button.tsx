import { Link } from 'react-router-dom';
import { ChevronLeft, Home, type LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useSound } from '../../context/SoundContext';
import { cn } from '../../utils';

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  tone?: 'default' | 'soft';
}

export function PrimaryButton({ children, className, onClick, tone = 'default', ...rest }: PrimaryButtonProps) {
  const { play } = useSound();
  return (
    <button
      {...rest}
      onClick={(e) => {
        play('tap');
        onClick?.(e);
      }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-lg font-heading font-bold shadow-md transition-transform active:scale-95 hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300',
        tone === 'default'
          ? 'bg-gradient-to-b from-amber-400 to-orange-400 text-white'
          : 'bg-white text-stone-700 border-2 border-stone-200 dark:bg-slate-800 dark:text-stone-100 dark:border-slate-600',
        className
      )}
    >
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  active?: boolean;
}

export function IconButton({ icon: Icon, label, active, className, onClick, ...rest }: IconButtonProps) {
  const { play } = useSound();
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      onClick={(e) => {
        play('tap');
        onClick?.(e);
      }}
      className={cn(
        'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-sm transition-transform active:scale-90 hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300',
        active
          ? 'bg-amber-400 text-white'
          : 'bg-white text-stone-500 dark:bg-slate-800 dark:text-stone-300',
        className
      )}
    >
      <Icon size={22} strokeWidth={2.25} aria-hidden="true" />
    </button>
  );
}

export function BackButton({ to }: { to: string }) {
  const { play } = useSound();
  return (
    <Link
      to={to}
      onClick={() => play('tap')}
      className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm transition-transform active:scale-95 hover:scale-105 dark:bg-slate-800 dark:text-stone-200"
    >
      <ChevronLeft size={20} aria-hidden="true" />
      Quay lại
    </Link>
  );
}

export function HomeButton({ className }: { className?: string }) {
  const { play } = useSound();
  return (
    <Link
      to="/world"
      onClick={() => play('tap')}
      aria-label="Về trang chủ"
      className={cn(
        'inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-stone-500 shadow-sm transition-transform active:scale-90 hover:scale-105 dark:bg-slate-800 dark:text-stone-300',
        className
      )}
    >
      <Home size={22} strokeWidth={2.25} aria-hidden="true" />
    </Link>
  );
}
