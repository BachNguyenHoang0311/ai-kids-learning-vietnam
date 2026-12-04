import { useState, type ReactNode } from 'react';
import Mascot from '../mascot/Mascot';
import { useSound } from '../../context/SoundContext';
import { useRewards } from '../../context/RewardsContext';
import { MASCOT_PHRASES } from '../../data/constants';
import { cn, randomPhrase } from '../../utils';

export interface SortItem {
  id: string;
  content: ReactNode;
  basketId: string;
}

export interface SortBasket {
  id: string;
  label: string;
  content: ReactNode;
}

interface SortingActivityProps {
  items: SortItem[];
  baskets: SortBasket[];
  promptText: string;
  onAttempt?: (correct: boolean) => void;
  onFinish?: () => void;
  onClose: () => void;
}

export default function SortingActivity({ items, baskets, promptText, onAttempt, onFinish, onClose }: SortingActivityProps) {
  const [remaining, setRemaining] = useState(items);
  const [placed, setPlaced] = useState<Record<string, SortItem[]>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shakeBasketId, setShakeBasketId] = useState<string | null>(null);
  const [complete, setComplete] = useState(false);
  const { play } = useSound();
  const { addStars } = useRewards();

  if (complete) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Mascot mood="happy" size={110} message={randomPhrase(MASCOT_PHRASES.success)} />
        <h2 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">🏆 Hoàn thành!</h2>
        <p className="text-stone-500 dark:text-stone-300">Phân loại xong hết rồi — giỏi quá!</p>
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

  const selected = remaining.find((i) => i.id === selectedId) ?? null;

  const handleBasketTap = (basketId: string) => {
    if (!selected) return;
    const isCorrect = selected.basketId === basketId;
    onAttempt?.(isCorrect);

    if (isCorrect) {
      play('success');
      addStars(1, 'Phân loại đúng một món');
      const nextRemaining = remaining.filter((i) => i.id !== selected.id);
      setPlaced((p) => ({ ...p, [basketId]: [...(p[basketId] ?? []), selected] }));
      setRemaining(nextRemaining);
      setSelectedId(null);
      if (nextRemaining.length === 0) {
        addStars(3, 'Hoàn thành trò phân loại');
        onFinish?.();
        setComplete(true);
      }
    } else {
      play('gentle');
      setShakeBasketId(basketId);
      window.setTimeout(() => setShakeBasketId(null), 500);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-center font-heading text-xl font-bold text-stone-700 dark:text-stone-100">{promptText}</p>

      <div className="flex min-h-[76px] flex-wrap items-center justify-center gap-3 rounded-3xl bg-white/60 p-3 dark:bg-slate-800/60">
        {remaining.length === 0 && <span className="px-4 text-sm text-stone-400">Xong hết rồi!</span>}
        {remaining.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedId(item.id)}
            aria-pressed={selectedId === item.id}
            className={cn(
              'flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm transition-transform active:scale-90 hover:scale-105 dark:bg-slate-800',
              selectedId === item.id && 'ring-4 ring-amber-400'
            )}
          >
            {item.content}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-start justify-center gap-4">
        {baskets.map((basket) => (
          <button
            key={basket.id}
            type="button"
            onClick={() => handleBasketTap(basket.id)}
            className={cn(
              'flex w-32 flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-stone-200 bg-white/70 p-4 transition-transform dark:border-slate-600 dark:bg-slate-800/70',
              selected && 'active:scale-95 hover:scale-105',
              shakeBasketId === basket.id && 'animate-wiggle'
            )}
          >
            <span className="text-3xl">{basket.content}</span>
            <span className="font-heading text-sm font-bold text-stone-600 dark:text-stone-200">{basket.label}</span>
            <div className="flex flex-wrap justify-center gap-1">
              {(placed[basket.id] ?? []).map((it) => (
                <span key={it.id} className="text-xl">
                  {it.content}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      <Mascot mood="idle" size={64} message={selected ? 'Giờ chạm vào giỏ đúng nhé!' : 'Chạm một món để phân loại!'} />
    </div>
  );
}
