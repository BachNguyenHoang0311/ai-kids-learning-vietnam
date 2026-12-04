import { useEffect, useState, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import Mascot from '../mascot/Mascot';
import { useSound } from '../../context/SoundContext';
import { useRewards } from '../../context/RewardsContext';
import { MASCOT_PHRASES } from '../../data/constants';
import { cn, randomPhrase } from '../../utils';

export interface FindItOption {
  id: string;
  content: ReactNode;
  label: string;
  /** Percent (0-100) position within the scene box — only used when layout="scene". */
  x?: number;
  y?: number;
}

export interface FindItRound {
  id: string;
  promptText: string;
  /** Optional rich visual shown above the prompt text — e.g. a pattern sequence or a visual sum. */
  promptVisual?: ReactNode;
  speechText?: string;
  speechLang?: string;
  options: FindItOption[];
  correctOptionId: string;
}

interface FindItActivityProps {
  rounds: FindItRound[];
  /** 'scene' scatters options by their x/y percent instead of a tidy row — for "find it in the picture" games. */
  layout?: 'row' | 'scene';
  onAttempt?: (correct: boolean) => void;
  onFinish?: () => void;
  /** Fires once per round start, alongside the built-in speech — e.g. to play a custom sound cue instead of/alongside TTS. */
  onRoundStart?: (round: FindItRound) => void;
  onClose: () => void;
}

type Status = 'active' | 'correct' | 'incorrect';

export default function FindItActivity({ rounds, layout = 'row', onAttempt, onFinish, onRoundStart, onClose }: FindItActivityProps) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [status, setStatus] = useState<Status>('active');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [complete, setComplete] = useState(false);

  const { play, speak } = useSound();
  const { addStars } = useRewards();
  const round = rounds[roundIndex];

  useEffect(() => {
    if (!round) return;
    speak(round.speechText ?? round.promptText, round.speechLang);
    onRoundStart?.(round);
    // Speak fresh (and fire the round-start hook) whenever a new round begins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIndex]);

  if (complete) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Mascot mood="happy" size={110} message={randomPhrase(MASCOT_PHRASES.success)} />
        <h2 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">🏆 Hoàn thành!</h2>
        <p className="text-stone-500 dark:text-stone-300">
          {correctCount} of {rounds.length} correct — great exploring!
        </p>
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

  if (!round) return null;

  const replay = () => speak(round.speechText ?? round.promptText, round.speechLang);

  const handlePick = (optionId: string) => {
    if (status !== 'active') return;
    const isCorrect = optionId === round.correctOptionId;
    setSelectedId(optionId);
    onAttempt?.(isCorrect);

    if (isCorrect) {
      play('success');
      addStars(1, 'Trả lời đúng');
      setStatus('correct');
      setCorrectCount((c) => c + 1);
      window.setTimeout(() => {
        if (roundIndex + 1 >= rounds.length) {
          addStars(3, 'Hoàn thành trò Tìm đúng');
          onFinish?.();
          setComplete(true);
        } else {
          setRoundIndex((i) => i + 1);
          setStatus('active');
          setSelectedId(null);
        }
      }, 1100);
    } else {
      play('gentle');
      setStatus('incorrect');
      window.setTimeout(() => {
        setStatus('active');
        setSelectedId(null);
      }, 900);
    }
  };

  const mascotMessage =
    status === 'correct' ? randomPhrase(MASCOT_PHRASES.success) : status === 'incorrect' ? randomPhrase(MASCOT_PHRASES.retry) : undefined;

  return (
    <div className="flex flex-col items-center gap-6">
      {round.promptVisual && <div className="flex items-center justify-center">{round.promptVisual}</div>}

      <div className="flex items-center gap-2">
        <p className="text-center font-heading text-xl font-bold text-stone-700 dark:text-stone-100">{round.promptText}</p>
        <button
          type="button"
          onClick={replay}
          aria-label="Nghe lại câu hỏi"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-600 transition-transform active:scale-90 hover:scale-105 dark:bg-slate-700 dark:text-amber-300"
        >
          <Volume2 size={16} aria-hidden="true" />
        </button>
      </div>

      {layout === 'scene' ? (
        <div className="relative h-64 w-full max-w-sm overflow-hidden rounded-3xl bg-gradient-to-b from-sky-50 to-emerald-50 dark:from-slate-800 dark:to-slate-800">
          {round.options.map((option) => {
            const isSelected = selectedId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handlePick(option.id)}
                aria-label={option.label}
                disabled={status !== 'active'}
                style={{ left: `${option.x ?? 50}%`, top: `${option.y ?? 50}%` }}
                className={cn(
                  'absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl bg-white/90 text-3xl shadow-sm transition-transform dark:bg-slate-900/90',
                  status === 'active' && 'active:scale-90 hover:scale-105',
                  isSelected && status === 'correct' && 'ring-4 ring-emerald-400',
                  isSelected && status === 'incorrect' && 'animate-wiggle ring-4 ring-rose-200'
                )}
              >
                {option.content}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-4">
          {round.options.map((option) => {
            const isSelected = selectedId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handlePick(option.id)}
                aria-label={option.label}
                disabled={status !== 'active'}
                className={cn(
                  'flex h-24 w-24 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm transition-transform sm:h-28 sm:w-28 dark:bg-slate-800',
                  status === 'active' && 'active:scale-90 hover:scale-105',
                  isSelected && status === 'correct' && 'ring-4 ring-emerald-400',
                  isSelected && status === 'incorrect' && 'animate-wiggle ring-4 ring-rose-200'
                )}
              >
                {option.content}
              </button>
            );
          })}
        </div>
      )}

      <Mascot mood={status === 'active' ? 'idle' : status === 'correct' ? 'happy' : 'wave'} size={72} message={mascotMessage} />

      <span className="text-xs font-semibold text-stone-400 dark:text-stone-500">
        Câu {roundIndex + 1}/{rounds.length}
      </span>
    </div>
  );
}
