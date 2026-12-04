import { useState } from 'react';
import { Lock, Delete } from 'lucide-react';
import { HomeButton } from '../ui/Button';
import { ProgressRing } from '../ui/Indicators';
import { useSound } from '../../context/SoundContext';
import { useSettings, verifyPin } from '../../context/SettingsContext';
import { useHoldToActivate } from '../../hooks';

const HOLD_DURATION_MS = 3000;

/** Phase 9, item 2 — a lightweight parent gate. Three interchangeable modes, chosen in
 * Parent Mode → Settings: the original 3-second hold (default, no setup needed), a simple
 * math question, or a parent-set PIN (stored only as a local hash, never plaintext). */
export default function ParentGate({ onUnlock }: { onUnlock: () => void }) {
  const { settings } = useSettings();

  if (settings.parentGateMode === 'pin' && settings.parentPinHash) {
    return <PinGate onUnlock={onUnlock} hash={settings.parentPinHash} />;
  }
  if (settings.parentGateMode === 'question') {
    return <QuestionGate onUnlock={onUnlock} />;
  }
  return <HoldGate onUnlock={onUnlock} />;
}

function GateShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-stone-400 shadow-sm dark:bg-slate-800">
        <Lock size={28} aria-hidden="true" />
      </span>
      <h1 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">{title}</h1>
      <p className="max-w-xs text-stone-500 dark:text-stone-300">{subtitle}</p>
      {children}
      <div className="mt-6">
        <HomeButton />
      </div>
    </div>
  );
}

function HoldGate({ onUnlock }: { onUnlock: () => void }) {
  const { play } = useSound();
  const { progress, handlers } = useHoldToActivate(HOLD_DURATION_MS, () => {
    play('success');
    onUnlock();
  });

  return (
    <GateShell title="Góc phụ huynh" subtitle="Nhấn giữ nút bên dưới 3 giây để vào phần dành cho người lớn.">
      <button type="button" {...handlers} className="mt-2 touch-none select-none" aria-label="Nhấn giữ 3 giây để mở Góc phụ huynh">
        <ProgressRing progress={progress} size={96} strokeWidth={8}>
          <span className="font-heading text-sm font-bold text-stone-500 dark:text-stone-300">Giữ</span>
        </ProgressRing>
      </button>
    </GateShell>
  );
}

function QuestionGate({ onUnlock }: { onUnlock: () => void }) {
  const { play } = useSound();
  const [question] = useState(() => {
    const a = 3 + Math.floor(Math.random() * 6);
    const b = 3 + Math.floor(Math.random() * 6);
    return { a, b, answer: a + b };
  });
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = () => {
    if (Number(value) === question.answer) {
      play('success');
      onUnlock();
    } else {
      play('gentle');
      setWrong(true);
      setValue('');
    }
  };

  return (
    <GateShell title="Góc phụ huynh" subtitle="Một câu hỏi nhỏ để chỉ người lớn vào được khu vực này.">
      <div className="flex flex-col items-center gap-3">
        <p className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">
          {question.a} + {question.b} bằng bao nhiêu?
        </p>
        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={(e) => {
            setWrong(false);
            setValue(e.target.value);
          }}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          className="w-28 rounded-xl border border-stone-200 bg-white px-3 py-2 text-center font-heading text-lg font-bold text-stone-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 dark:border-slate-600 dark:bg-slate-900 dark:text-stone-100"
          aria-label="Câu trả lời"
        />
        {wrong && <p className="text-sm font-semibold text-rose-500">Chưa đúng — thử lại nhé!</p>}
        <button
          type="button"
          onClick={submit}
          className="rounded-full bg-gradient-to-b from-amber-400 to-orange-400 px-6 py-2 font-heading font-bold text-white shadow-md transition-transform active:scale-95 hover:scale-105"
        >
          Vào
        </button>
      </div>
    </GateShell>
  );
}

function PinGate({ onUnlock, hash }: { onUnlock: () => void; hash: string }) {
  const { play } = useSound();
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = (candidate: string) => {
    if (verifyPin(candidate, hash)) {
      play('success');
      onUnlock();
    } else {
      play('gentle');
      setWrong(true);
      setPin('');
    }
  };

  const press = (digit: string) => {
    const next = (pin + digit).slice(0, 4);
    setWrong(false);
    setPin(next);
    if (next.length === 4) submit(next);
  };

  return (
    <GateShell title="Góc phụ huynh" subtitle="Nhập mã PIN phụ huynh 4 số.">
      <div className="flex flex-col items-center gap-4">
        <div className="flex gap-3" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full border-2 ${i < pin.length ? 'bg-stone-600 border-stone-600 dark:bg-stone-200 dark:border-stone-200' : 'border-stone-300 dark:border-slate-600'}`}
            />
          ))}
        </div>
        {wrong && <p className="text-sm font-semibold text-rose-500">Sai mã PIN — thử lại nhé.</p>}
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => press(d)}
              className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white font-heading text-xl font-bold text-stone-700 shadow-sm active:scale-95 dark:bg-slate-800 dark:text-stone-100"
            >
              {d}
            </button>
          ))}
          <span />
          <button
            type="button"
            onClick={() => press('0')}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white font-heading text-xl font-bold text-stone-700 shadow-sm active:scale-95 dark:bg-slate-800 dark:text-stone-100"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setPin((p) => p.slice(0, -1))}
            aria-label="Xóa số"
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-stone-500 shadow-sm active:scale-95 dark:bg-slate-800 dark:text-stone-300"
          >
            <Delete size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </GateShell>
  );
}
