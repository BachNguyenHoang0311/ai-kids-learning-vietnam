import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import Mascot from '../mascot/Mascot';
import { useSound } from '../../context/SoundContext';
import { useRewards } from '../../context/RewardsContext';
import { EXTENDED_PALETTE } from '../../data/artContent';
import { cn } from '../../utils';
import type { ColoringPageDef } from '../../types';

interface ColoringActivityProps {
  page: ColoringPageDef;
  onSave?: (fills: Record<string, string>) => void;
  onClose: () => void;
}

export default function ColoringActivity({ page, onSave, onClose }: ColoringActivityProps) {
  const [fills, setFills] = useState<Record<string, string>>({});
  const [activeColor, setActiveColor] = useState(EXTENDED_PALETTE[0]);
  const [saved, setSaved] = useState(false);
  const { play } = useSound();
  const { addStars } = useRewards();

  const handleRegionTap = (regionId: string) => {
    play('tap');
    setFills((f) => ({ ...f, [regionId]: activeColor }));
  };

  const handleSave = () => {
    play('success');
    addStars(1, `Tô màu tranh ${page.label}`, 'art');
    onSave?.(fills);
    setSaved(true);
  };

  if (saved) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Mascot mood="happy" size={110} message="Ôi! Màu sắc đẹp quá! ❤️" />
        <h2 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">🏆 Đã lưu vào bộ sưu tập!</h2>
        <button
          type="button"
          onClick={onClose}
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-amber-400 to-orange-400 px-8 py-3 font-heading text-lg font-bold text-white shadow-md transition-transform active:scale-95 hover:scale-105"
        >
          Xong
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">
        {page.emoji} Color the {page.label}
      </p>

      <div className="aspect-square w-full max-w-sm rounded-3xl bg-white p-4 shadow-sm dark:bg-slate-800">
        <svg viewBox="0 0 200 200" className="h-full w-full">
          {page.regions.map((r) => (
            <path
              key={r.id}
              d={r.d}
              fill={fills[r.id] ?? '#FFFFFF'}
              stroke="#A8A29E"
              strokeWidth={3}
              strokeLinejoin="round"
              onClick={() => handleRegionTap(r.id)}
              className="cursor-pointer transition-colors"
            />
          ))}
          {page.detailD && <path d={page.detailD} fill="none" stroke="#57534E" strokeWidth={3} strokeLinecap="round" />}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 px-2">
        {EXTENDED_PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              play('tap');
              setActiveColor(c);
            }}
            aria-label={`Màu ${c}`}
            aria-pressed={activeColor === c}
            className={cn(
              'h-8 w-8 rounded-full border-2 shadow-sm transition-transform active:scale-90 hover:scale-105',
              activeColor === c ? 'border-stone-500' : 'border-white dark:border-slate-700'
            )}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button type="button" onClick={onClose} className="rounded-full bg-white px-5 py-2.5 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
          Đóng
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-amber-400 to-orange-400 px-6 py-2.5 font-heading font-bold text-white shadow-md transition-transform active:scale-95 hover:scale-105"
        >
          <Sparkles size={18} aria-hidden="true" />
          Lưu tranh
        </button>
      </div>
    </div>
  );
}
