import { useMemo, useState, type ReactNode } from 'react';
import Mascot from '../mascot/Mascot';
import { useSound } from '../../context/SoundContext';
import { useRewards } from '../../context/RewardsContext';
import { MASCOT_PHRASES } from '../../data/constants';
import { cn, randomPhrase, shuffle } from '../../utils';

export interface MemoryPieceDef {
  id: string;
  pairId: string;
  content: ReactNode;
  label: string;
}

interface MemoryGameActivityProps {
  /** Should contain exactly two pieces per pairId. */
  pieces: MemoryPieceDef[];
  onFinish?: () => void;
  onClose: () => void;
}

export default function MemoryGameActivity({ pieces, onFinish, onClose }: MemoryGameActivityProps) {
  const [board] = useState(() => shuffle(pieces));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const { play } = useSound();
  const { addStars } = useRewards();

  const pieceById = useMemo(() => Object.fromEntries(board.map((p) => [p.id, p])), [board]);
  const totalPairs = useMemo(() => new Set(pieces.map((p) => p.pairId)).size, [pieces]);

  if (complete) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Mascot mood="happy" size={110} message={randomPhrase(MASCOT_PHRASES.success)} />
        <h2 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">🏆 Hoàn thành!</h2>
        <p className="text-stone-500 dark:text-stone-300">Tìm đủ các cặp rồi — trí nhớ tuyệt vời!</p>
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

  const handleTap = (id: string) => {
    if (busy) return;
    if (matchedPairIds.has(pieceById[id].pairId)) return;
    if (flippedIds.includes(id)) return;
    if (flippedIds.length >= 2) return;

    const nextFlipped = [...flippedIds, id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setBusy(true);
      const [firstId, secondId] = nextFlipped;
      const isMatch = pieceById[firstId].pairId === pieceById[secondId].pairId;

      if (isMatch) {
        play('success');
        addStars(1, 'Lật đúng một cặp');
        const matchedPairId = pieceById[firstId].pairId;
        const willComplete = matchedPairIds.size + 1 >= totalPairs;
        window.setTimeout(() => {
          setMatchedPairIds((s) => new Set(s).add(matchedPairId));
          setFlippedIds([]);
          setBusy(false);
          if (willComplete) {
            addStars(3, 'Hoàn thành trò lật thẻ');
            onFinish?.();
            setComplete(true);
          }
        }, 500);
      } else {
        play('gentle');
        window.setTimeout(() => {
          setFlippedIds([]);
          setBusy(false);
        }, 800);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-center font-heading text-xl font-bold text-stone-700 dark:text-stone-100">Tìm các cặp giống nhau!</p>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {board.map((piece) => {
          const isMatched = matchedPairIds.has(piece.pairId);
          const isFaceUp = isMatched || flippedIds.includes(piece.id);
          return (
            <button
              key={piece.id}
              type="button"
              onClick={() => handleTap(piece.id)}
              disabled={isMatched}
              aria-label={isFaceUp ? piece.label : 'Thẻ úp'}
              className={cn(
                'flex h-20 w-20 items-center justify-center rounded-2xl text-4xl shadow-sm transition-transform sm:h-24 sm:w-24',
                isFaceUp
                  ? 'bg-white dark:bg-slate-800'
                  : 'bg-gradient-to-br from-amber-300 to-orange-400 text-white active:scale-90 hover:scale-105',
                isMatched && 'opacity-60'
              )}
            >
              {isFaceUp ? piece.content : '✨'}
            </button>
          );
        })}
      </div>

      <Mascot mood="idle" size={64} />
    </div>
  );
}
