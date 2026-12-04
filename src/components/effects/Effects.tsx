import { cn } from '../../utils';

export function SparkleBurst({ active, className }: { active: boolean; className?: string }) {
  if (!active) return null;
  const sparkles = [0, 1, 2, 3];
  return (
    <span className={cn('pointer-events-none absolute inset-0 overflow-visible', className)} aria-hidden="true">
      {sparkles.map((i) => (
        <span
          key={i}
          className="absolute animate-sparkle-fade text-amber-400"
          style={{
            left: `${15 + i * 22}%`,
            top: i % 2 === 0 ? '-30%' : '55%',
            animationDelay: `${i * 60}ms`,
            fontSize: 12 + (i % 2) * 4,
          }}
        >
          ✨
        </span>
      ))}
    </span>
  );
}

const CONFETTI_COLORS = ['#FCD34D', '#F9A8D4', '#7DD3FC', '#6EE7B7', '#C4B5FD', '#FCA5A5'];

export function ConfettiBurst({ active }: { active: boolean }) {
  if (!active) return null;
  const pieces = Array.from({ length: 12 });
  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center" aria-hidden="true">
      {pieces.map((_, i) => {
        const angle = (360 / pieces.length) * i;
        const distance = 90 + (i % 3) * 22;
        const x = Math.cos((angle * Math.PI) / 180) * distance;
        const y = Math.sin((angle * Math.PI) / 180) * distance;
        return (
          <span key={i} className="absolute" style={{ transform: `translate(${x}px, ${y}px)` }}>
            <span
              className="block h-3 w-3 animate-sparkle-fade rounded-sm"
              style={{ backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length], animationDelay: `${i * 30}ms` }}
            />
          </span>
        );
      })}
    </div>
  );
}

const CLOUDS = [
  { top: '6%', duration: '52s', delay: '-6s', scale: 1 },
  { top: '18%', duration: '68s', delay: '-30s', scale: 0.7 },
  { top: '3%', duration: '60s', delay: '-45s', scale: 0.55 },
];

export function FloatingClouds() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden" aria-hidden="true">
      {CLOUDS.map((cloud, i) => (
        <svg
          key={i}
          viewBox="0 0 120 50"
          width={120 * cloud.scale}
          height={50 * cloud.scale}
          className="absolute animate-drift opacity-70 dark:opacity-20"
          style={{ top: cloud.top, animationDuration: cloud.duration, animationDelay: cloud.delay }}
        >
          <ellipse cx="30" cy="30" rx="26" ry="18" fill="white" />
          <ellipse cx="60" cy="20" rx="22" ry="20" fill="white" />
          <ellipse cx="90" cy="30" rx="24" ry="16" fill="white" />
        </svg>
      ))}
    </div>
  );
}
