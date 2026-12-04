import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Gamepad2, Palette, Compass, Star } from 'lucide-react';
import { useSound } from '../../context/SoundContext';
import { cn } from '../../utils';

const ITEMS = [
  { to: '/world', label: 'Trang chủ', Icon: Home },
  { to: '/learn', label: 'Học', Icon: BookOpen },
  { to: '/play', label: 'Chơi', Icon: Gamepad2 },
  { to: '/create', label: 'Sáng tạo', Icon: Palette },
  { to: '/explore', label: 'Khám phá', Icon: Compass },
  { to: '/rewards', label: 'Phần thưởng', Icon: Star },
];

export default function BottomNav() {
  const { play } = useSound();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95"
      aria-label="Khu vực chính"
    >
      <ul className="mx-auto flex max-w-3xl items-stretch justify-between px-1">
        {ITEMS.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              onClick={() => play('tap')}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold transition-colors',
                  isActive ? 'text-amber-500' : 'text-stone-400 dark:text-stone-500'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-2xl transition-colors',
                      isActive && 'bg-amber-100 dark:bg-slate-700'
                    )}
                  >
                    <Icon size={20} strokeWidth={2.25} aria-hidden="true" />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
