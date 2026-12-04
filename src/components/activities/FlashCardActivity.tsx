import { useEffect, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import Mascot from '../mascot/Mascot';
import { useSound } from '../../context/SoundContext';
import { cn } from '../../utils';

export interface FlashCardItem {
  id: string;
  content: ReactNode;
  caption: string;
  subCaption?: string;
  speechText?: string;
  speechLang?: string;
}

interface FlashCardActivityProps {
  items: FlashCardItem[];
  onClose: () => void;
  /** Called once, the first time the child reaches the final card. */
  onComplete?: () => void;
  /** Fires whenever the visible card changes, alongside the built-in speech — e.g. to play a creature sound. */
  onCardChange?: (item: FlashCardItem) => void;
}

export default function FlashCardActivity({ items, onClose, onComplete, onCardChange }: FlashCardActivityProps) {
  const [index, setIndex] = useState(0);
  const { play, speak } = useSound();
  const item = items[index];
  const isLast = index === items.length - 1;

  useEffect(() => {
    if (item?.speechText) speak(item.speechText, item.speechLang);
    if (item) onCardChange?.(item);
    // Re-speak (and re-fire the change hook) only when the card actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!item) return null;

  const replay = () => {
    if (item.speechText) speak(item.speechText, item.speechLang);
  };

  const goNext = () => {
    if (isLast) {
      play('success');
      onComplete?.();
      onClose();
      return;
    }
    play('tap');
    setIndex((i) => Math.min(items.length - 1, i + 1));
  };

  const goPrev = () => {
    play('tap');
    setIndex((i) => Math.max(0, i - 1));
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex w-full items-center justify-center gap-1.5" aria-hidden="true">
        {items.map((it, i) => (
          <span
            key={it.id}
            className={cn('h-2 rounded-full transition-all', i === index ? 'w-6 bg-amber-400' : 'w-2 bg-stone-200 dark:bg-slate-700')}
          />
        ))}
      </div>

      <div className="flex min-h-[220px] w-full max-w-sm flex-col items-center justify-center gap-3 rounded-3xl bg-white p-8 text-center shadow-sm dark:bg-slate-800">
        <div className="text-7xl leading-none">{item.content}</div>
        <p className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">{item.caption}</p>
        {item.subCaption && <p className="text-sm text-stone-400 dark:text-stone-400">{item.subCaption}</p>}

        <button
          type="button"
          onClick={replay}
          aria-label="Nghe lại"
          className="mt-1 inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 font-heading font-bold text-amber-600 transition-transform active:scale-90 hover:scale-105 dark:bg-slate-700 dark:text-amber-300"
        >
          <Volume2 size={18} aria-hidden="true" />
          Nghe lại
        </button>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={goPrev}
          disabled={index === 0}
          aria-label="Thẻ trước"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-stone-500 shadow-sm transition-transform active:scale-90 hover:scale-105 disabled:opacity-30 disabled:hover:scale-100 dark:bg-slate-800 dark:text-stone-300"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>

        <Mascot size={64} mood="idle" tappable onTap={replay} />

        <button
          type="button"
          onClick={goNext}
          aria-label={isLast ? 'Hoàn thành' : 'Tiếp theo'}
          className="flex h-12 items-center justify-center gap-1 rounded-full bg-gradient-to-b from-amber-400 to-orange-400 px-5 font-heading font-bold text-white shadow-sm transition-transform active:scale-90 hover:scale-105"
        >
          {isLast ? (
            '🎉 Xong'
          ) : (
            <>
              Tiếp
              <ChevronRight size={20} aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      <span className="text-xs font-semibold text-stone-400 dark:text-stone-500">
        {index + 1}/{items.length}
      </span>
    </div>
  );
}
