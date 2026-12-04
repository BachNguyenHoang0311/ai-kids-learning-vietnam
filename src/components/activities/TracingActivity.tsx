import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import Mascot from '../mascot/Mascot';
import { useSound } from '../../context/SoundContext';
import { useRewards } from '../../context/RewardsContext';
import { MASCOT_PHRASES } from '../../data/constants';
import { randomPhrase } from '../../utils';
import type { TraceItem } from '../../types';

interface TracingActivityProps {
  items: TraceItem[];
  /** Called once per successfully traced item (for progress tracking). */
  onAttempt?: () => void;
  /** Called once, after the last item in the session is traced. */
  onFinish?: () => void;
  onClose: () => void;
}

const VIEW_SIZE = 200;
const SAMPLE_COUNT = 48;
const TOLERANCE = 22; // generous — this is for a toddler, not a calligraphy test
const COMPLETE_THRESHOLD = 65; // percent of the guide that needs to be covered

export default function TracingActivity({ items, onAttempt, onFinish, onClose }: TracingActivityProps) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [strokes, setStrokes] = useState<{ x: number; y: number }[][]>([]);
  const [celebrating, setCelebrating] = useState(false);
  const [complete, setComplete] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const coveredRef = useRef<boolean[]>(new Array(SAMPLE_COUNT).fill(false));
  const drawingRef = useRef(false);
  const doneRef = useRef(false);

  const { play, speak } = useSound();
  const { addStars } = useRewards();
  const item = items[index];
  const isLast = index === items.length - 1;

  const resetTrace = useCallback(() => {
    coveredRef.current = new Array(SAMPLE_COUNT).fill(false);
    doneRef.current = false;
    setProgress(0);
    setStrokes([]);
  }, []);

  useEffect(() => {
    resetTrace();
    if (pathRef.current) setStartPoint(pathRef.current.getPointAtLength(0));
    if (item?.speechText) speak(item.speechText, item.speechLang);
    // Fresh trace + fresh speech whenever the item changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (complete) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Mascot mood="happy" size={110} message={randomPhrase(MASCOT_PHRASES.success)} />
        <h2 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">🏆 Hoàn thành!</h2>
        <p className="text-stone-500 dark:text-stone-300">Tô chữ đẹp lắm!</p>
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

  if (!item) return null;

  const toSvgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW_SIZE,
      y: ((clientY - rect.top) / rect.height) * VIEW_SIZE,
    };
  };

  const registerPoint = (x: number, y: number) => {
    const path = pathRef.current;
    if (!path || doneRef.current) return;
    const total = path.getTotalLength();
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      if (coveredRef.current[i]) continue;
      const pt = path.getPointAtLength((i / (SAMPLE_COUNT - 1)) * total);
      if (Math.hypot(pt.x - x, pt.y - y) <= TOLERANCE) coveredRef.current[i] = true;
    }
    const coveredCount = coveredRef.current.filter(Boolean).length;
    const pct = Math.round((coveredCount / SAMPLE_COUNT) * 100);
    setProgress(pct);

    if (pct >= COMPLETE_THRESHOLD && !doneRef.current) {
      doneRef.current = true;
      play('success');
      addStars(1, 'Tô xong một chữ', 'writing');
      onAttempt?.();
      setCelebrating(true);
      window.setTimeout(() => {
        setCelebrating(false);
        if (isLast) {
          addStars(3, 'Hoàn thành bài tô chữ', 'writing');
          onFinish?.();
          setComplete(true);
        } else {
          setIndex((i) => i + 1);
        }
      }, 1300);
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (doneRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = toSvgPoint(e.clientX, e.clientY);
    setStrokes((s) => [...s, [pt]]);
    registerPoint(pt.x, pt.y);
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!drawingRef.current || doneRef.current) return;
    const pt = toSvgPoint(e.clientX, e.clientY);
    setStrokes((s) => {
      if (s.length === 0) return s;
      return [...s.slice(0, -1), [...s[s.length - 1], pt]];
    });
    registerPoint(pt.x, pt.y);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const replay = () => item.speechText && speak(item.speechText, item.speechLang);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-xs items-center justify-between px-1">
        <button
          type="button"
          onClick={resetTrace}
          aria-label="Tô lại"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-stone-500 shadow-sm transition-transform active:scale-90 hover:scale-105 dark:bg-slate-800 dark:text-stone-300"
        >
          <RotateCcw size={18} aria-hidden="true" />
        </button>
        <span className="font-heading text-sm font-bold text-amber-500">✨ {progress}%</span>
        <button
          type="button"
          onClick={replay}
          aria-label="Nghe lại"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-600 transition-transform active:scale-90 hover:scale-105 dark:bg-slate-700 dark:text-amber-300"
        >
          <Volume2 size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="aspect-square w-full max-w-xs touch-none select-none overflow-hidden rounded-3xl bg-white shadow-sm dark:bg-slate-800">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
          className="h-full w-full touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {item.referenceGlyph && (
            <text x="100" y="140" textAnchor="middle" fontSize="130" className="select-none fill-stone-100 font-heading dark:fill-slate-700">
              {item.referenceGlyph}
            </text>
          )}
          <path ref={pathRef} d={item.pathD} fill="none" stroke="#FDE68A" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          {startPoint && !doneRef.current && <circle cx={startPoint.x} cy={startPoint.y} r={9} className="animate-pulse fill-emerald-400" />}
          {strokes.map((stroke, i) => (
            <polyline
              key={i}
              points={stroke.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#F97316"
              strokeWidth={10}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </div>

      <p className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">{item.caption}</p>

      <Mascot mood={celebrating ? 'happy' : 'idle'} size={64} message={celebrating ? randomPhrase(MASCOT_PHRASES.success) : undefined} />

      <span className="text-xs font-semibold text-stone-400 dark:text-stone-500">
        {index + 1} of {items.length}
      </span>
    </div>
  );
}
