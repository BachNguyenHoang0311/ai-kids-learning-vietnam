import { useEffect, useState } from 'react';
import { MASCOT_NAME } from '../../data/constants';
import { useSound } from '../../context/SoundContext';
import { cn } from '../../utils';

export type MascotMood = 'idle' | 'wave' | 'happy';

interface MascotProps {
  size?: number;
  mood?: MascotMood;
  message?: string;
  tappable?: boolean;
  onTap?: () => void;
}

export default function Mascot({ size = 120, mood = 'idle', message, tappable = false, onTap }: MascotProps) {
  const { play } = useSound();
  const [burst, setBurst] = useState(mood !== 'idle');

  useEffect(() => {
    if (mood === 'idle') return;
    setBurst(true);
    const t = window.setTimeout(() => setBurst(false), 900);
    return () => window.clearTimeout(t);
  }, [mood]);

  const handleTap = () => {
    if (!tappable) return;
    play('tap');
    setBurst(true);
    window.setTimeout(() => setBurst(false), 700);
    onTap?.();
  };

  return (
    <div className="flex flex-col items-center gap-2">
      {message && (
        <div className="max-w-[14rem] rounded-2xl bg-white px-4 py-2 text-center font-body text-sm font-semibold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-100">
          {message}
        </div>
      )}
      <button
        type="button"
        onClick={handleTap}
        aria-label={tappable ? `Chào ${MASCOT_NAME}` : MASCOT_NAME}
        className={cn(
          'origin-bottom focus:outline-none',
          tappable && 'cursor-pointer',
          burst ? 'animate-wiggle' : 'animate-float'
        )}
        style={{ width: size, height: size }}
      >
        <svg viewBox="0 0 160 160" width={size} height={size} role="img" aria-hidden="true">
          {/* ears */}
          <ellipse cx="62" cy="25" rx="10" ry="26" fill="#FFF3E4" transform="rotate(-15 62 25)" />
          <ellipse cx="98" cy="25" rx="10" ry="26" fill="#FFF3E4" transform="rotate(15 98 25)" />
          <ellipse cx="62" cy="27" rx="5" ry="16" fill="#F9A8D4" transform="rotate(-15 62 27)" />
          <ellipse cx="98" cy="27" rx="5" ry="16" fill="#F9A8D4" transform="rotate(15 98 27)" />

          {/* body */}
          <ellipse cx="80" cy="112" rx="42" ry="38" fill="#FFF3E4" />
          <ellipse cx="80" cy="118" rx="22" ry="20" fill="#FFFDF9" />

          {/* feet */}
          <ellipse cx="60" cy="147" rx="13" ry="8" fill="#FFF3E4" />
          <ellipse cx="100" cy="147" rx="13" ry="8" fill="#FFF3E4" />

          {/* arms */}
          <ellipse cx="43" cy="104" rx="10" ry="14" fill="#FFF3E4" transform="rotate(-18 43 104)" />
          <ellipse cx="117" cy="104" rx="10" ry="14" fill="#FFF3E4" transform="rotate(18 117 104)" />

          {/* head */}
          <circle cx="80" cy="62" r="34" fill="#FFF3E4" />

          {/* cheeks */}
          <circle cx="59" cy="72" r="7" fill="#FBCFE8" opacity="0.8" />
          <circle cx="101" cy="72" r="7" fill="#FBCFE8" opacity="0.8" />

          {/* eyes */}
          <circle cx="68" cy="59" r="4" fill="#4A4458" />
          <circle cx="92" cy="59" r="4" fill="#4A4458" />

          {/* nose + mouth */}
          <ellipse cx="80" cy="68" rx="5" ry="3.5" fill="#F472B6" />
          <path d="M72 76 Q80 82 88 76" stroke="#4A4458" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
