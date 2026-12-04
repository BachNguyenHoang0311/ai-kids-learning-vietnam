import { useState } from 'react';
import Mascot from '../mascot/Mascot';
import { useSound } from '../../context/SoundContext';
import { useRewards } from '../../context/RewardsContext';
import { MASCOT_PHRASES } from '../../data/constants';
import { cn, randomPhrase, shuffle } from '../../utils';

interface PuzzleActivityProps {
  emoji: string;
  label: string;
  gridSize?: 2;
  onFinish?: () => void;
  onClose: () => void;
}

const CELL_SIZE = 72;

function PuzzlePiece({ emoji, row, col, gridSize }: { emoji: string; row: number; col: number; gridSize: number }) {
  const fullSize = CELL_SIZE * gridSize;
  return (
    <div style={{ width: CELL_SIZE, height: CELL_SIZE, overflow: 'hidden', position: 'relative' }} aria-hidden="true">
      <div
        style={{
          position: 'absolute',
          width: fullSize,
          height: fullSize,
          left: -col * CELL_SIZE,
          top: -row * CELL_SIZE,
          fontSize: fullSize * 0.8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {emoji}
      </div>
    </div>
  );
}

export default function PuzzleActivity({ emoji, label, gridSize = 2, onFinish, onClose }: PuzzleActivityProps) {
  const pieceCount = gridSize * gridSize;
  const [arrangement, setArrangement] = useState<number[]>(() => {
    const home = Array.from({ length: pieceCount }, (_, i) => i);
    let arr = shuffle(home);
    let guard = 0;
    while (arr.every((v, i) => v === i) && guard < 10) {
      arr = shuffle(home);
      guard += 1;
    }
    return arr;
  });
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const { play } = useSound();
  const { addStars } = useRewards();

  const handleSlotTap = (slot: number) => {
    if (solved) return;
    play('tap');
    if (selectedSlot === null) {
      setSelectedSlot(slot);
      return;
    }
    if (selectedSlot === slot) {
      setSelectedSlot(null);
      return;
    }
    const next = [...arrangement];
    [next[selectedSlot], next[slot]] = [next[slot], next[selectedSlot]];
    setSelectedSlot(null);
    setArrangement(next);

    if (next.every((v, i) => v === i)) {
      play('success');
      addStars(2, `Ghép xong tranh ${label}`, 'games');
      onFinish?.();
      setSolved(true);
    }
  };

  if (solved) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Mascot mood="happy" size={110} message={randomPhrase(MASCOT_PHRASES.success)} />
        <h2 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">🏆 Ghép xong rồi!</h2>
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
    <div className="flex flex-col items-center gap-5">
      <p className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">Put the {label} back together!</p>

      <div className="flex flex-col items-center gap-1 rounded-2xl bg-white/70 p-2 dark:bg-slate-800/70">
        <span className="text-3xl" aria-hidden="true">
          {emoji}
        </span>
        <span className="text-[10px] font-bold text-stone-400">Mẫu</span>
      </div>

      <div className="grid gap-1 rounded-3xl bg-white p-2 shadow-sm dark:bg-slate-800" style={{ gridTemplateColumns: `repeat(${gridSize}, ${CELL_SIZE}px)` }}>
        {arrangement.map((pieceIndex, slot) => {
          const row = Math.floor(pieceIndex / gridSize);
          const col = pieceIndex % gridSize;
          return (
            <button
              key={slot}
              type="button"
              onClick={() => handleSlotTap(slot)}
              aria-label={`Mảnh ghép ${slot + 1}`}
              className={cn('rounded-xl transition-transform active:scale-95', selectedSlot === slot && 'ring-4 ring-amber-400')}
            >
              <PuzzlePiece emoji={emoji} row={row} col={col} gridSize={gridSize} />
            </button>
          );
        })}
      </div>

      <Mascot mood="idle" size={64} message={selectedSlot !== null ? 'Chạm mảnh khác để đổi chỗ!' : 'Chạm một mảnh để bắt đầu!'} />
    </div>
  );
}
