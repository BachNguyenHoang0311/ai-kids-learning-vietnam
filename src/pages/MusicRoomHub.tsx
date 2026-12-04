import { useEffect, useState } from 'react';
import { BackButton, HomeButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import Mascot from '../components/mascot/Mascot';
import { useSound } from '../context/SoundContext';
import { useRewards } from '../context/RewardsContext';
import { useProgress } from '../context/ProgressContext';
import { MASCOT_PHRASES } from '../data/constants';
import { cn, randomPhrase } from '../utils';

type Timbre = 'piano' | 'bell' | 'pluck';
type DrumKind = 'kick' | 'snare' | 'bell';
type ActivityId = 'piano' | 'guitar' | 'bell' | 'xylophone' | 'drums' | 'rhythm';

const NOTES: { id: string; freq: number; color: string }[] = [
  { id: 'c', freq: 261.63, color: 'bg-red-300' },
  { id: 'd', freq: 293.66, color: 'bg-orange-300' },
  { id: 'e', freq: 329.63, color: 'bg-yellow-300' },
  { id: 'g', freq: 392.0, color: 'bg-emerald-300' },
  { id: 'a', freq: 440.0, color: 'bg-sky-300' },
  { id: 'c2', freq: 523.25, color: 'bg-violet-300' },
];

const PADS: { id: DrumKind; label: string; emoji: string; color: string }[] = [
  { id: 'kick', label: 'Trống lớn', emoji: '🥁', color: 'bg-orange-300' },
  { id: 'snare', label: 'Trống nhỏ', emoji: '🥁', color: 'bg-sky-300' },
  { id: 'bell', label: 'Chuông', emoji: '🔔', color: 'bg-amber-300' },
];

const INSTRUMENT_INFO: Record<'piano' | 'guitar' | 'bell' | 'xylophone', { title: string; timbre: Timbre }> = {
  piano: { title: '🎹 Đàn piano', timbre: 'piano' },
  guitar: { title: '🎸 Đàn ghi-ta', timbre: 'pluck' },
  bell: { title: '🔔 Chuông', timbre: 'bell' },
  xylophone: { title: '🎼 Đàn gỗ', timbre: 'bell' },
};

function Keyboard({ timbre, title, onClose }: { timbre: Timbre; title: string; onClose: () => void }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { playNote } = useSound();

  const press = (id: string, freq: number) => {
    playNote(freq, timbre);
    setActiveId(id);
    window.setTimeout(() => setActiveId((a) => (a === id ? null : a)), 200);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="mb-2">
        <button type="button" onClick={onClose} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
          ✕ Thoát
        </button>
      </div>
      <p className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">{title}</p>
      <div className="flex flex-wrap items-end justify-center gap-2">
        {NOTES.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => press(n.id, n.freq)}
            className={cn('h-28 w-14 rounded-2xl shadow-sm transition-transform active:scale-95', n.color, activeId === n.id && 'scale-95 shadow-inner')}
            aria-label="Chơi nốt nhạc"
          />
        ))}
      </div>
      <Mascot mood="idle" size={64} />
    </div>
  );
}

function DrumPads({ onClose }: { onClose: () => void }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { playDrum } = useSound();

  const hit = (kind: DrumKind) => {
    playDrum(kind);
    setActiveId(kind);
    window.setTimeout(() => setActiveId((a) => (a === kind ? null : a)), 200);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="mb-2">
        <button type="button" onClick={onClose} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
          ✕ Thoát
        </button>
      </div>
      <p className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">🥁 Trống và bộ gõ</p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {PADS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => hit(p.id)}
            className={cn('flex h-24 w-24 items-center justify-center rounded-full text-4xl shadow-sm transition-transform active:scale-90', p.color, activeId === p.id && 'scale-90 shadow-inner')}
            aria-label={p.label}
          >
            {p.emoji}
          </button>
        ))}
      </div>
      <Mascot mood="idle" size={64} />
    </div>
  );
}

function RhythmGame({ onClose, onFinish }: { onClose: () => void; onFinish: () => void }) {
  const [sequence] = useState<DrumKind[]>(() => {
    const kinds: DrumKind[] = ['kick', 'snare', 'bell'];
    const len = 2 + Math.floor(Math.random() * 2);
    return Array.from({ length: len }, () => kinds[Math.floor(Math.random() * kinds.length)]);
  });
  const [userInput, setUserInput] = useState<DrumKind[]>([]);
  const [phase, setPhase] = useState<'playing' | 'listening' | 'success' | 'retry'>('playing');
  const [highlightId, setHighlightId] = useState<DrumKind | null>(null);
  const { playDrum, play } = useSound();
  const { addStars } = useRewards();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const kind of sequence) {
        if (cancelled) return;
        setHighlightId(kind);
        playDrum(kind);
        await new Promise((r) => window.setTimeout(r, 650));
        if (cancelled) return;
        setHighlightId(null);
        await new Promise((r) => window.setTimeout(r, 200));
      }
      if (!cancelled) setPhase('listening');
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePadTap = (kind: DrumKind) => {
    if (phase !== 'listening') return;
    playDrum(kind);
    const nextInput = [...userInput, kind];
    setUserInput(nextInput);
    const idx = nextInput.length - 1;

    if (sequence[idx] !== kind) {
      setPhase('retry');
      play('gentle');
      window.setTimeout(() => {
        setUserInput([]);
        setPhase('listening');
      }, 900);
      return;
    }
    if (nextInput.length === sequence.length) {
      setPhase('success');
      play('success');
      addStars(2, 'Hoàn thành trò vỗ theo nhịp', 'music');
      onFinish();
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="mb-2">
        <button type="button" onClick={onClose} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
          ✕ Thoát
        </button>
      </div>
      <p className="font-heading text-xl font-bold text-stone-700 dark:text-stone-100">
        {phase === 'playing' ? 'Nghe kỹ nhé! 👂' : phase === 'success' ? '🎉 Bé làm đúng rồi!' : 'Giờ đến lượt bé!'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {PADS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handlePadTap(p.id)}
            disabled={phase === 'playing' || phase === 'success'}
            className={cn(
              'flex h-24 w-24 items-center justify-center rounded-full text-4xl shadow-sm transition-transform active:scale-90 disabled:opacity-60',
              p.color,
              highlightId === p.id && 'scale-110 ring-4 ring-white'
            )}
            aria-label={p.label}
          >
            {p.emoji}
          </button>
        ))}
      </div>
      <Mascot mood={phase === 'success' ? 'happy' : 'idle'} size={64} message={phase === 'success' ? randomPhrase(MASCOT_PHRASES.success) : phase === 'retry' ? randomPhrase(MASCOT_PHRASES.retry) : undefined} />
      {phase === 'success' && (
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-amber-400 to-orange-400 px-8 py-3 font-heading text-lg font-bold text-white shadow-md transition-transform active:scale-95 hover:scale-105"
        >
          Xong
        </button>
      )}
    </div>
  );
}

export default function MusicRoomHub() {
  const [activeActivity, setActiveActivity] = useState<ActivityId | null>(null);
  const { recordActivityComplete } = useProgress();
  const close = () => setActiveActivity(null);

  if (activeActivity === 'drums') {
    return <DrumPads onClose={close} />;
  }
  if (activeActivity === 'rhythm') {
    return <RhythmGame onClose={close} onFinish={() => recordActivityComplete('music')} />;
  }
  if (activeActivity) {
    const info = INSTRUMENT_INFO[activeActivity];
    return <Keyboard timbre={info.timbre} title={info.title} onClose={close} />;
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <BackButton to="/create" />
        <HomeButton />
      </div>
      <SectionHeader title="🎵 Phòng âm nhạc" subtitle="Chơi đàn, gõ trống và vỗ theo nhịp" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <ActivityCard emoji="🎹" label="Đàn piano" description="Chạm vào phím đàn" onClick={() => setActiveActivity('piano')} />
        <ActivityCard emoji="🎸" label="Đàn ghi-ta" description="Gảy một giai điệu" onClick={() => setActiveActivity('guitar')} />
        <ActivityCard emoji="🔔" label="Chuông" description="Rung chuông leng keng" onClick={() => setActiveActivity('bell')} />
        <ActivityCard emoji="🎼" label="Đàn gỗ" description="Những nốt nhạc vui tươi" onClick={() => setActiveActivity('xylophone')} />
        <ActivityCard emoji="🥁" label="Trống và bộ gõ" description="Gõ trống tự do" onClick={() => setActiveActivity('drums')} />
        <ActivityCard emoji="🔁" label="Vỗ theo nhịp" description="Nghe rồi gõ lại nhịp" onClick={() => setActiveActivity('rhythm')} />
      </div>
    </div>
  );
}
