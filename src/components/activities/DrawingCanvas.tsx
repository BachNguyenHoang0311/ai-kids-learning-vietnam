import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Eraser, Redo2, Sparkles, Trash2, Undo2, X } from 'lucide-react';

const TOOL_LABEL: Record<DrawTool, string> = { pencil: 'Bút chì', crayon: 'Bút sáp', brush: 'Cọ vẽ', eraser: 'Tẩy' };
import Mascot from '../mascot/Mascot';
import { Modal } from '../ui/Overlays';
import { useSound } from '../../context/SoundContext';
import { useRewards } from '../../context/RewardsContext';
import { EXTENDED_PALETTE, BRUSH_SIZES } from '../../data/artContent';
import { cn } from '../../utils';
import type { Creation, DrawTool, Stroke, StickerPlacement } from '../../types';

type CanvasAction = { kind: 'stroke'; stroke: Stroke } | { kind: 'sticker'; sticker: StickerPlacement };

interface DrawingCanvasProps {
  /** Free Practice mode: only pencil + eraser + clear + undo, a smaller palette. */
  simple?: boolean;
  stickerEmojis?: string[];
  /** 'center' (default) drops a tray item at the canvas center for stickers; 'tap' arms it so the next canvas tap places it there, for repeated stamping. */
  placementMode?: 'center' | 'tap';
  onSave?: (creation: Creation) => void;
  onClose: () => void;
}

const VIEW_SIZE = 200;
const BG = '#FFFFFF';
const TOOL_WIDTH_MULTIPLIER: Record<DrawTool, number> = { pencil: 0.6, crayon: 1.25, brush: 1.7, eraser: 2.4 };
const TOOL_OPACITY: Record<DrawTool, number> = { pencil: 1, crayon: 0.82, brush: 1, eraser: 1 };

export default function DrawingCanvas({ simple = false, stickerEmojis, placementMode = 'center', onSave, onClose }: DrawingCanvasProps) {
  const [actions, setActions] = useState<CanvasAction[]>([]);
  const [redoStack, setRedoStack] = useState<CanvasAction[]>([]);
  const [liveStroke, setLiveStroke] = useState<{ x: number; y: number }[]>([]);
  const [tool, setTool] = useState<DrawTool>('pencil');
  const [color, setColor] = useState(EXTENDED_PALETTE[0]);
  const [sizeId, setSizeId] = useState<'small' | 'medium' | 'large'>('medium');
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [pendingStamp, setPendingStamp] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [saved, setSaved] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef<{ x: number; y: number }[]>([]);
  const draggingStickerRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);

  const { play } = useSound();
  const { addStars } = useRewards();

  const strokes = useMemo(() => actions.filter((a): a is Extract<CanvasAction, { kind: 'stroke' }> => a.kind === 'stroke').map((a) => a.stroke), [actions]);
  const stickers = useMemo(
    () => actions.filter((a): a is Extract<CanvasAction, { kind: 'sticker' }> => a.kind === 'sticker').map((a) => a.sticker),
    [actions]
  );

  const brushWidth = BRUSH_SIZES.find((b) => b.id === sizeId)?.width ?? 9;

  const toSvgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return { x: ((clientX - rect.left) / rect.width) * VIEW_SIZE, y: ((clientY - rect.top) / rect.height) * VIEW_SIZE };
  };

  const pushAction = (action: CanvasAction) => {
    setActions((a) => [...a, action]);
    setRedoStack([]);
  };

  const undo = () => {
    if (actions.length === 0) return;
    play('tap');
    setActions((a) => a.slice(0, -1));
    setRedoStack((r) => [...r, actions[actions.length - 1]]);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    play('tap');
    setActions((a) => [...a, redoStack[redoStack.length - 1]]);
    setRedoStack((r) => r.slice(0, -1));
  };

  const handleRootPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    const pt = toSvgPoint(e.clientX, e.clientY);
    if (pendingStamp) {
      pushAction({ kind: 'sticker', sticker: { id: `st-${Date.now()}-${Math.random()}`, emoji: pendingStamp, x: pt.x, y: pt.y, scale: 1 } });
      play('sparkle');
      return;
    }
    setSelectedStickerId(null);
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    currentStrokeRef.current = [pt];
    setLiveStroke([pt]);
  };

  const handleRootPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const pt = toSvgPoint(e.clientX, e.clientY);
    if (draggingStickerRef.current) {
      const { id, offsetX, offsetY } = draggingStickerRef.current;
      setActions((prev) => prev.map((a) => (a.kind === 'sticker' && a.sticker.id === id ? { ...a, sticker: { ...a.sticker, x: pt.x - offsetX, y: pt.y - offsetY } } : a)));
      return;
    }
    if (!drawingRef.current) return;
    currentStrokeRef.current = [...currentStrokeRef.current, pt];
    setLiveStroke(currentStrokeRef.current);
  };

  const handleRootPointerUp = () => {
    if (draggingStickerRef.current) {
      draggingStickerRef.current = null;
      return;
    }
    if (drawingRef.current && currentStrokeRef.current.length > 1) {
      pushAction({
        kind: 'stroke',
        stroke: {
          id: `s-${Date.now()}-${Math.random()}`,
          tool,
          color: tool === 'eraser' ? BG : color,
          width: brushWidth * TOOL_WIDTH_MULTIPLIER[tool],
          points: currentStrokeRef.current,
        },
      });
    }
    drawingRef.current = false;
    currentStrokeRef.current = [];
    setLiveStroke([]);
  };

  const handleStickerPointerDown = (e: ReactPointerEvent<SVGGElement>, sticker: StickerPlacement) => {
    e.stopPropagation();
    play('tap');
    setSelectedStickerId(sticker.id);
    const pt = toSvgPoint(e.clientX, e.clientY);
    draggingStickerRef.current = { id: sticker.id, offsetX: pt.x - sticker.x, offsetY: pt.y - sticker.y };
  };

  const resizeSelected = (delta: number) => {
    if (!selectedStickerId) return;
    setActions((prev) =>
      prev.map((a) => (a.kind === 'sticker' && a.sticker.id === selectedStickerId ? { ...a, sticker: { ...a.sticker, scale: Math.max(0.5, Math.min(3, a.sticker.scale + delta)) } } : a))
    );
  };

  const deleteSelected = () => {
    if (!selectedStickerId) return;
    play('tap');
    setActions((prev) => prev.filter((a) => !(a.kind === 'sticker' && a.sticker.id === selectedStickerId)));
    setSelectedStickerId(null);
  };

  const addSticker = (emoji: string) => {
    play('tap');
    const sticker: StickerPlacement = { id: `st-${Date.now()}-${Math.random()}`, emoji, x: 100, y: 100, scale: 1 };
    pushAction({ kind: 'sticker', sticker });
    setSelectedStickerId(sticker.id);
  };

  const handleSave = () => {
    play('success');
    addStars(1, 'Vẽ một bức tranh', 'art');
    onSave?.({ strokes, stickers });
    setSaved(true);
  };

  const handleClear = () => {
    setActions([]);
    setRedoStack([]);
    setConfirmClear(false);
    setSelectedStickerId(null);
  };

  if (saved) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Mascot mood="happy" size={110} message="Bức tranh đẹp quá! ❤️" />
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
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(['pencil', 'crayon', 'brush', 'eraser'] as DrawTool[])
          .filter((t) => !simple || t === 'pencil' || t === 'eraser')
          .map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                play('tap');
                setTool(t);
                setPendingStamp(null);
              }}
              className={cn(
                'flex h-11 w-11 items-center justify-center rounded-2xl text-xl shadow-sm transition-transform active:scale-90 hover:scale-105',
                tool === t && !pendingStamp ? 'bg-amber-400 text-white' : 'bg-white text-stone-500 dark:bg-slate-800 dark:text-stone-300'
              )}
              aria-label={TOOL_LABEL[t]}
              aria-pressed={tool === t && !pendingStamp}
            >
              {t === 'pencil' ? '✏️' : t === 'crayon' ? '🖍️' : t === 'brush' ? '🖌️' : <Eraser size={18} aria-hidden="true" />}
            </button>
          ))}

        <span className="mx-1 h-7 w-px bg-stone-200 dark:bg-slate-600" aria-hidden="true" />

        {BRUSH_SIZES.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => {
              play('tap');
              setSizeId(b.id);
            }}
            aria-label={b.label}
            aria-pressed={sizeId === b.id}
            className={cn('flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm transition-transform active:scale-90 hover:scale-105', sizeId === b.id ? 'bg-amber-400' : 'bg-white dark:bg-slate-800')}
          >
            <span className={cn('rounded-full', sizeId === b.id ? 'bg-white' : 'bg-stone-400 dark:bg-stone-300')} style={{ width: b.width, height: b.width }} />
          </button>
        ))}

        <span className="mx-1 h-7 w-px bg-stone-200 dark:bg-slate-600" aria-hidden="true" />

        <button type="button" onClick={undo} disabled={actions.length === 0} aria-label="Hoàn tác" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-stone-500 shadow-sm transition-transform active:scale-90 hover:scale-105 disabled:opacity-30 dark:bg-slate-800 dark:text-stone-300">
          <Undo2 size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={redo} disabled={redoStack.length === 0} aria-label="Làm lại" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-stone-500 shadow-sm transition-transform active:scale-90 hover:scale-105 disabled:opacity-30 dark:bg-slate-800 dark:text-stone-300">
          <Redo2 size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => setConfirmClear(true)} aria-label="Xóa hết" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-rose-400 shadow-sm transition-transform active:scale-90 hover:scale-105 dark:bg-slate-800">
          <Trash2 size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 px-2">
        {(simple ? EXTENDED_PALETTE.slice(0, 6) : EXTENDED_PALETTE).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              play('tap');
              setColor(c);
              setTool((t) => (t === 'eraser' ? 'pencil' : t));
            }}
            aria-label={`Màu ${c}`}
            aria-pressed={color === c}
            className={cn('h-8 w-8 rounded-full border-2 shadow-sm transition-transform active:scale-90 hover:scale-105', color === c ? 'border-stone-500' : 'border-white dark:border-slate-700')}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>

      <div className="aspect-square w-full max-w-sm touch-none select-none overflow-hidden rounded-3xl bg-white shadow-sm dark:bg-slate-800">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
          className="h-full w-full touch-none"
          onPointerDown={handleRootPointerDown}
          onPointerMove={handleRootPointerMove}
          onPointerUp={handleRootPointerUp}
          onPointerLeave={handleRootPointerUp}
        >
          {strokes.map((s) => (
            <polyline key={s.id} points={s.points.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={s.color} strokeWidth={s.width} strokeOpacity={TOOL_OPACITY[s.tool]} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {liveStroke.length > 1 && (
            <polyline
              points={liveStroke.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke={tool === 'eraser' ? BG : color}
              strokeWidth={brushWidth * TOOL_WIDTH_MULTIPLIER[tool]}
              strokeOpacity={TOOL_OPACITY[tool]}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {stickers.map((s) => (
            <g key={s.id} transform={`translate(${s.x} ${s.y}) scale(${s.scale})`} onPointerDown={(e) => handleStickerPointerDown(e, s)} className="cursor-grab">
              {selectedStickerId === s.id && <circle r={26} fill="none" stroke="#FBBF24" strokeWidth={2} strokeDasharray="4 4" />}
              <text textAnchor="middle" dominantBaseline="central" fontSize={36}>
                {s.emoji}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {selectedStickerId && (
        <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 shadow-sm dark:bg-slate-800">
          <button type="button" onClick={() => resizeSelected(-0.2)} aria-label="Nhỏ hơn" className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 font-bold text-stone-600 dark:bg-slate-700 dark:text-stone-200">
            −
          </button>
          <button type="button" onClick={() => resizeSelected(0.2)} aria-label="To hơn" className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 font-bold text-stone-600 dark:bg-slate-700 dark:text-stone-200">
            +
          </button>
          <button type="button" onClick={deleteSelected} aria-label="Xóa hình dán" className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 text-rose-500 dark:bg-slate-700">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {!simple && stickerEmojis && stickerEmojis.length > 0 && (
        <div className="flex flex-col items-center gap-2">
          {placementMode === 'tap' && (
            <p className="text-xs font-bold text-amber-500">{pendingStamp ? 'Giờ chạm vào tranh để đóng dấu! 🎯' : 'Chọn con dấu, rồi chạm vào tranh'}</p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {stickerEmojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => (placementMode === 'tap' ? setPendingStamp((p) => (p === emoji ? null : emoji)) : addSticker(emoji))}
                aria-pressed={pendingStamp === emoji}
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-2xl text-2xl shadow-sm transition-transform active:scale-90 hover:scale-105',
                  pendingStamp === emoji ? 'bg-amber-400' : 'bg-white dark:bg-slate-800'
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button type="button" onClick={onClose} className="rounded-full bg-white px-5 py-2.5 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
          Đóng
        </button>
        {onSave && (
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-amber-400 to-orange-400 px-6 py-2.5 font-heading font-bold text-white shadow-md transition-transform active:scale-95 hover:scale-105"
          >
            <Sparkles size={18} aria-hidden="true" />
            Lưu tranh
          </button>
        )}
      </div>

      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title="Xóa hết bức tranh?">
        <p className="mb-4 text-sm text-stone-500 dark:text-stone-300">Xóa rồi thì không lấy lại được.</p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setConfirmClear(false)} className="rounded-full px-4 py-2 font-heading font-bold text-stone-500 dark:text-stone-300">
            Vẽ tiếp
          </button>
          <button type="button" onClick={handleClear} className="rounded-full bg-rose-400 px-5 py-2 font-heading font-bold text-white">
            Xóa
          </button>
        </div>
      </Modal>
    </div>
  );
}
