import { useState } from 'react';
import { BackButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import FindItActivity, { type FindItRound } from '../components/activities/FindItActivity';
import MemoryGameActivity, { type MemoryPieceDef } from '../components/activities/MemoryGameActivity';
import { useProgress } from '../context/ProgressContext';
import { MEMORY_POOL, OBJECT_MATCH_POOL, SAME_DIFFERENT_ROUNDS, SEQUENCE_ROUNDS, VISUAL_SEQUENCES } from '../data/logicContent';
import { pickRandom, shuffle } from '../utils';

type ActivityId = 'sameDifferent' | 'sequence' | 'objectMatch' | 'memory' | 'visualSequence';

export function buildSameDifferentRounds(): FindItRound[] {
  return SAME_DIFFERENT_ROUNDS.map((r) => ({
    id: r.id,
    promptText: 'Cái nào khác các cái còn lại?',
    speechText: 'Cái nào khác các cái còn lại?',
    speechLang: 'vi-VN',
    options: r.items.map((emoji, i) => ({ id: `${r.id}-${i}`, content: <span className="text-4xl">{emoji}</span>, label: emoji })),
    correctOptionId: `${r.id}-${r.oddIndex}`,
  }));
}

function buildSequenceRounds(): FindItRound[] {
  return SEQUENCE_ROUNDS.map((r) => ({
    id: r.id,
    promptText: 'Tiếp theo là gì?',
    speechText: 'Tiếp theo là gì?',
    speechLang: 'vi-VN',
    promptVisual: (
      <div className="flex items-center gap-2 text-3xl">
        {r.sequence.map((e, i) => (
          <span key={i}>{e}</span>
        ))}
        <span className="text-2xl font-bold text-stone-400">?</span>
      </div>
    ),
    options: r.optionPool.map((e, i) => ({ id: `${r.id}-${i}`, content: <span className="text-4xl">{e}</span>, label: e })),
    correctOptionId: `${r.id}-${r.optionPool.indexOf(r.correctNext)}`,
  }));
}

export function buildObjectMatchRounds(pool: string[] = OBJECT_MATCH_POOL): FindItRound[] {
  const targets = pickRandom(pool, 4);
  return targets.map((target, idx) => {
    const distractors = pickRandom(
      pool.filter((e) => e !== target),
      2
    );
    const optionsRaw = shuffle([target, ...distractors]);
    return {
      id: `om-${idx}-${target}`,
      promptText: 'Tìm cái giống hệt!',
      speechText: 'Tìm cái giống hệt nhé!',
      speechLang: 'vi-VN',
      promptVisual: <span className="text-5xl">{target}</span>,
      options: optionsRaw.map((e, i) => ({ id: `${idx}-${i}`, content: <span className="text-4xl">{e}</span>, label: e })),
      correctOptionId: `${idx}-${optionsRaw.indexOf(target)}`,
    };
  });
}

function buildVisualSequenceRounds(): FindItRound[] {
  return VISUAL_SEQUENCES.map((r) => ({
    id: r.id,
    promptText: 'Tiếp theo là gì?',
    speechText: 'Tiếp theo là gì?',
    speechLang: 'vi-VN',
    promptVisual: (
      <div className="flex items-center gap-2 text-3xl">
        {r.sequence.map((e, i) => (
          <span key={i}>{e}</span>
        ))}
        <span className="text-2xl font-bold text-stone-400">?</span>
      </div>
    ),
    options: r.optionPool.map((e, i) => ({ id: `${r.id}-${i}`, content: <span className="text-4xl">{e}</span>, label: e })),
    correctOptionId: `${r.id}-${r.optionPool.indexOf(r.correctNext)}`,
  }));
}

function buildMemoryPieces(): MemoryPieceDef[] {
  const chosen = pickRandom(MEMORY_POOL, 4);
  return chosen.flatMap((emoji, i) => [
    { id: `m-${i}-a`, pairId: `pair-${i}`, content: <span className="text-4xl">{emoji}</span>, label: emoji },
    { id: `m-${i}-b`, pairId: `pair-${i}`, content: <span className="text-4xl">{emoji}</span>, label: emoji },
  ]);
}

export default function LogicHub() {
  const [activeActivity, setActiveActivity] = useState<ActivityId | null>(null);
  const [rounds, setRounds] = useState<FindItRound[]>([]);
  const [memoryPieces, setMemoryPieces] = useState<MemoryPieceDef[]>([]);
  const { recordAttempt, recordActivityComplete } = useProgress();

  const start = (id: ActivityId, builder: () => FindItRound[]) => {
    setRounds(builder());
    setActiveActivity(id);
  };

  const startMemory = () => {
    setMemoryPieces(buildMemoryPieces());
    setActiveActivity('memory');
  };

  const close = () => setActiveActivity(null);

  const attemptProps = {
    onAttempt: (correct: boolean) => recordAttempt('logic', correct),
    onFinish: () => recordActivityComplete('logic'),
  };

  const exitButton = (
    <div className="mb-4">
      <button type="button" onClick={close} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
        ✕ Thoát
      </button>
    </div>
  );

  if (activeActivity === 'memory') {
    return (
      <div>
        {exitButton}
        <MemoryGameActivity pieces={memoryPieces} onClose={close} onFinish={() => recordActivityComplete('logic')} />
      </div>
    );
  }

  if (activeActivity) {
    return (
      <div>
        {exitButton}
        <FindItActivity rounds={rounds} onClose={close} {...attemptProps} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <BackButton to="/play" />
      </div>
      <SectionHeader title="🧠 Trò chơi tư duy" subtitle="Ghép, phân loại, sắp xếp và ghi nhớ" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActivityCard emoji="🔍" label="Giống hay khác" description="Tìm cái không cùng nhóm" onClick={() => start('sameDifferent', buildSameDifferentRounds)} />
        <ActivityCard emoji="🔗" label="Hoàn thành dãy" description="Tiếp theo là gì?" onClick={() => start('sequence', buildSequenceRounds)} />
        <ActivityCard emoji="🎯" label="Ghép đồ vật" description="Tìm cái giống hệt" onClick={() => start('objectMatch', buildObjectMatchRounds)} />
        <ActivityCard emoji="🃏" label="Lật thẻ trí nhớ" description="Lật hai thẻ và tìm cặp giống nhau" onClick={startMemory} />
        <ActivityCard emoji="🌱" label="Cái gì đến sau" description="Trước, sau và cuối cùng" onClick={() => start('visualSequence', buildVisualSequenceRounds)} />
      </div>
    </div>
  );
}
