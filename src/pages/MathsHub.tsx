import { useState } from 'react';
import { BackButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import { ShapeIcon } from '../components/ui/ShapeIcon';
import Mascot from '../components/mascot/Mascot';
import FlashCardActivity, { type FlashCardItem } from '../components/activities/FlashCardActivity';
import FindItActivity, { type FindItRound } from '../components/activities/FindItActivity';
import SortingActivity, { type SortBasket, type SortItem } from '../components/activities/SortingActivity';
import { useSound } from '../context/SoundContext';
import { useRewards } from '../context/RewardsContext';
import { useProgress } from '../context/ProgressContext';
import {
  ADDITION_ROUNDS,
  BIG_SMALL_ROUNDS,
  COLORS,
  COUNTING_OBJECTS,
  MORE_LESS_ROUNDS,
  NUMBERS,
  PATTERN_QUESTIONS,
  SHAPES,
  SORT_BY_COLOR_BASKETS,
  SORT_BY_COLOR_ITEMS,
  SORT_BY_SHAPE_BASKETS,
  SORT_BY_SHAPE_ITEMS,
  SORT_BY_SIZE_BASKETS,
  SORT_BY_SIZE_ITEMS,
  SUBTRACTION_ROUNDS,
} from '../data/mathsContent';
import { cn, pickRandom, shuffle } from '../utils';

type ActivityId =
  | 'numbers'
  | 'counting'
  | 'numberMatch'
  | 'moreLess'
  | 'bigSmall'
  | 'shapes'
  | 'findShape'
  | 'colors'
  | 'findColor'
  | 'patterns'
  | 'sortColor'
  | 'sortShape'
  | 'sortSize'
  | 'addition'
  | 'subtraction';

export function renderColorDot(colorId: string, size = 40) {
  const color = COLORS.find((c) => c.id === colorId);
  if (!color) return null;
  return <span className={cn('inline-block rounded-full', color.swatchClass)} style={{ width: size, height: size }} />;
}

export function renderShapeDot(shapeId: string, size = 40) {
  const shape = SHAPES.find((s) => s.id === shapeId);
  if (!shape) return null;
  return <ShapeIcon kind={shape.kind} colorClass={shape.colorClass} size={size} />;
}

export function buildNumberMatchRounds(): FindItRound[] {
  const targets = pickRandom(NUMBERS, 4);
  return targets.map((target) => {
    const distractors = pickRandom(
      NUMBERS.filter((n) => n.value !== target.value),
      3
    );
    const options = shuffle([target, ...distractors]).map((n) => ({
      id: n.id,
      content: (
        <span className="flex flex-wrap items-center justify-center gap-0.5 text-base leading-none">
          {Array.from({ length: n.value }).map((_, i) => (
            <span key={i}>{n.emoji}</span>
          ))}
        </span>
      ),
      label: `${n.value}`,
    }));
    return {
      id: `nm-${target.id}`,
      promptText: `Nhóm nào có ${target.value}?`,
      speechText: `Nhóm nào có ${target.word.toLowerCase()}?`,
      speechLang: 'vi-VN',
      options,
      correctOptionId: target.id,
    };
  });
}

export function buildMoreLessRounds(): FindItRound[] {
  return MORE_LESS_ROUNDS.map((r) => ({
    id: r.id,
    promptText: 'Bên nào nhiều hơn?',
    speechText: 'Bên nào nhiều hơn?',
    speechLang: 'vi-VN',
    options: shuffle([
      { id: 'left', content: <span className="flex flex-wrap items-center justify-center gap-0.5 text-lg leading-none">{r.emoji.repeat(r.leftCount)}</span>, label: `${r.leftCount}` },
      { id: 'right', content: <span className="flex flex-wrap items-center justify-center gap-0.5 text-lg leading-none">{r.emoji.repeat(r.rightCount)}</span>, label: `${r.rightCount}` },
    ]),
    correctOptionId: r.leftCount > r.rightCount ? 'left' : 'right',
  }));
}

export function buildBigSmallRounds(): FindItRound[] {
  return BIG_SMALL_ROUNDS.map((r) => ({
    id: r.id,
    promptText: 'Cái nào to hơn?',
    speechText: 'Cái nào to hơn?',
    speechLang: 'vi-VN',
    options: shuffle([
      { id: 'big', content: <span className="text-6xl">{r.bigEmoji}</span>, label: 'cái to' },
      { id: 'small', content: <span className="text-2xl">{r.smallEmoji}</span>, label: 'cái nhỏ' },
    ]),
    correctOptionId: 'big',
  }));
}

export function buildFindShapeRounds(): FindItRound[] {
  const targets = pickRandom(SHAPES, Math.min(4, SHAPES.length));
  return targets.map((target) => {
    const distractors = pickRandom(
      SHAPES.filter((s) => s.id !== target.id),
      3
    );
    const options = shuffle([target, ...distractors]).map((s) => ({
      id: s.id,
      content: <ShapeIcon kind={s.kind} colorClass={s.colorClass} size={44} />,
      label: s.name,
    }));
    return { id: `shape-${target.id}`, promptText: `Tìm ${target.name.toLowerCase()}`, speechText: `Tìm ${target.name.toLowerCase()}`, speechLang: 'vi-VN', options, correctOptionId: target.id };
  });
}

export function buildFindColorRounds(): FindItRound[] {
  const targets = pickRandom(COLORS, 4);
  return targets.map((target) => {
    const distractors = pickRandom(
      COLORS.filter((c) => c.id !== target.id),
      3
    );
    const options = shuffle([target, ...distractors]).map((c) => ({
      id: c.id,
      content: renderColorDot(c.id, 40),
      label: c.name,
    }));
    return { id: `color-${target.id}`, promptText: `Tìm ${target.name.toLowerCase()}`, speechText: `Tìm ${target.name.toLowerCase()}`, speechLang: 'vi-VN', options, correctOptionId: target.id };
  });
}

function buildPatternRounds(): FindItRound[] {
  return PATTERN_QUESTIONS.map((q) => {
    const render = (id: string, size: number) => (q.kind === 'color' ? renderColorDot(id, size) : renderShapeDot(id, size));
    return {
      id: q.id,
      promptText: 'Tiếp theo là gì?',
      speechText: 'Tiếp theo là gì?',
      speechLang: 'vi-VN',
      promptVisual: (
        <div className="flex items-center gap-2">
          {q.sequenceIds.map((id, i) => (
            <span key={i}>{render(id, 36)}</span>
          ))}
          <span className="text-2xl font-bold text-stone-400">?</span>
        </div>
      ),
      options: q.optionIds.map((id) => ({ id, content: render(id, 44), label: id })),
      correctOptionId: q.correctId,
    };
  });
}

function buildAdditionRounds(): FindItRound[] {
  return ADDITION_ROUNDS.map((r) => ({
    id: r.id,
    promptText: 'Bây giờ có tất cả bao nhiêu?',
    speechText: 'Bây giờ có tất cả bao nhiêu?',
    speechLang: 'vi-VN',
    promptVisual: (
      <div className="flex items-center gap-2 text-3xl">
        <span>{r.emoji.repeat(r.a)}</span>
        <span className="text-stone-400">+</span>
        <span>{r.emoji.repeat(r.b)}</span>
      </div>
    ),
    options: shuffle(r.options).map((n) => ({ id: `${n}`, content: <span className="font-heading text-3xl font-bold">{n}</span>, label: `${n}` })),
    correctOptionId: `${r.a + r.b}`,
  }));
}

function buildSubtractionRounds(): FindItRound[] {
  return SUBTRACTION_ROUNDS.map((r) => ({
    id: r.id,
    promptText: 'Còn lại bao nhiêu?',
    speechText: 'Còn lại bao nhiêu?',
    speechLang: 'vi-VN',
    promptVisual: (
      <div className="flex items-center gap-2 text-3xl">
        <span>{r.emoji.repeat(r.a - r.b)}</span>
        <span className="text-stone-300 opacity-50 line-through dark:text-slate-600">{r.emoji.repeat(r.b)}</span>
      </div>
    ),
    options: shuffle(r.options).map((n) => ({ id: `${n}`, content: <span className="font-heading text-3xl font-bold">{n}</span>, label: `${n}` })),
    correctOptionId: `${r.a - r.b}`,
  }));
}

interface SortConfig {
  items: SortItem[];
  baskets: SortBasket[];
  promptText: string;
}

function CountingGame({ onFinish, onClose }: { onFinish: () => void; onClose: () => void }) {
  const [round] = useState(() => ({
    emoji: COUNTING_OBJECTS[Math.floor(Math.random() * COUNTING_OBJECTS.length)],
    target: 3 + Math.floor(Math.random() * 4), // 3–6
  }));
  const [counted, setCounted] = useState(0);
  const [done, setDone] = useState(false);
  const { play, speak } = useSound();
  const { addStars } = useRewards();
  const words = ['Một', 'Hai', 'Ba', 'Bốn', 'Năm', 'Sáu'];

  const tapObject = (i: number) => {
    if (done || i !== counted) return; // count in order, left to right
    const next = counted + 1;
    setCounted(next);
    speak(words[next - 1] ?? `${next}`, 'vi-VN');
    if (next === round.target) {
      window.setTimeout(() => {
        play('success');
        addStars(2, 'Hoàn thành bài đếm số', 'maths');
        setDone(true);
        onFinish();
      }, 400);
    } else {
      play('tap');
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Mascot mood="happy" size={110} message={`${words[round.target - 1]}! 🎉`} />
        <h2 className="font-heading text-2xl font-bold text-stone-700 dark:text-stone-100">🏆 Đếm giỏi quá!</h2>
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
    <div className="flex flex-col items-center gap-6">
      <p className="text-center font-heading text-xl font-bold text-stone-700 dark:text-stone-100">Chạm vào từng cái và đếm nhé!</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {Array.from({ length: round.target }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tapObject(i)}
            className={cn('flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm transition-transform dark:bg-slate-800', i < counted ? 'scale-90 opacity-50' : i === counted && 'active:scale-90 hover:scale-105')}
          >
            {round.emoji}
          </button>
        ))}
      </div>
      <span className="font-heading text-3xl font-extrabold text-amber-500">{counted}</span>
      <Mascot mood="idle" size={64} />
    </div>
  );
}

export default function MathsHub() {
  const [activeActivity, setActiveActivity] = useState<ActivityId | null>(null);
  const [rounds, setRounds] = useState<FindItRound[]>([]);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const { recordAttempt, recordActivityComplete } = useProgress();

  const numberCards: FlashCardItem[] = NUMBERS.map((n) => ({
    id: n.id,
    content: <span className="flex flex-wrap items-center justify-center gap-1 text-4xl">{n.emoji.repeat(n.value)}</span>,
    caption: `${n.value}`,
    subCaption: n.word,
    speechText: `${n.value}. ${n.word}.`,
    speechLang: 'vi-VN',
  }));

  const shapeCards: FlashCardItem[] = SHAPES.map((s) => ({
    id: s.id,
    content: <ShapeIcon kind={s.kind} colorClass={s.colorClass} size={72} />,
    caption: s.name,
    speechText: s.name,
    speechLang: 'vi-VN',
  }));

  const colorCards: FlashCardItem[] = COLORS.map((c) => ({
    id: c.id,
    content: renderColorDot(c.id, 64),
    caption: c.name,
    speechText: c.name,
    speechLang: 'vi-VN',
  }));

  const start = (id: ActivityId, builder?: () => FindItRound[]) => {
    if (builder) setRounds(builder());
    setActiveActivity(id);
  };

  const startSort = (id: ActivityId, config: SortConfig) => {
    setSortConfig(config);
    setActiveActivity(id);
  };

  const close = () => {
    setActiveActivity(null);
    setSortConfig(null);
  };

  const attemptProps = {
    onAttempt: (correct: boolean) => recordAttempt('maths', correct),
    onFinish: () => recordActivityComplete('maths'),
  };

  const exitButton = (
    <div className="mb-4">
      <button type="button" onClick={close} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
        ✕ Thoát
      </button>
    </div>
  );

  if (activeActivity === 'numbers') {
    return (
      <div>
        {exitButton}
        <FlashCardActivity items={numberCards} onClose={close} onComplete={() => recordActivityComplete('maths')} />
      </div>
    );
  }
  if (activeActivity === 'shapes') {
    return (
      <div>
        {exitButton}
        <FlashCardActivity items={shapeCards} onClose={close} onComplete={() => recordActivityComplete('maths')} />
      </div>
    );
  }
  if (activeActivity === 'colors') {
    return (
      <div>
        {exitButton}
        <FlashCardActivity items={colorCards} onClose={close} onComplete={() => recordActivityComplete('maths')} />
      </div>
    );
  }
  if (activeActivity === 'counting') {
    return (
      <div>
        {exitButton}
        <CountingGame onFinish={() => recordActivityComplete('maths')} onClose={close} />
      </div>
    );
  }
  if (sortConfig && (activeActivity === 'sortColor' || activeActivity === 'sortShape' || activeActivity === 'sortSize')) {
    return (
      <div>
        {exitButton}
        <SortingActivity items={sortConfig.items} baskets={sortConfig.baskets} promptText={sortConfig.promptText} onClose={close} {...attemptProps} />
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
        <BackButton to="/learn" />
      </div>
      <SectionHeader title="🔢 Toán" subtitle="Số đếm, so sánh, hình học và cộng trừ" />

      <h3 className="mb-3 mt-2 font-heading text-sm font-bold uppercase tracking-wide text-stone-400">Số đếm</h3>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ActivityCard emoji="🔢" label="Các số 1–10" description="Xem và nghe từng số" onClick={() => start('numbers')} />
        <ActivityCard emoji="👆" label="Đếm số" description="Chạm và đếm to" onClick={() => start('counting')} />
        <ActivityCard emoji="🎯" label="Nối số" description="Nhóm nào có số lượng này?" onClick={() => start('numberMatch', buildNumberMatchRounds)} />
      </div>

      <h3 className="mb-3 font-heading text-sm font-bold uppercase tracking-wide text-stone-400">So sánh</h3>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActivityCard emoji="⚖️" label="Nhiều hơn – ít hơn" description="Nhóm nào nhiều hơn?" onClick={() => start('moreLess', buildMoreLessRounds)} />
        <ActivityCard emoji="🐘" label="To hay nhỏ" description="Cái nào to hơn?" onClick={() => start('bigSmall', buildBigSmallRounds)} />
      </div>

      <h3 className="mb-3 font-heading text-sm font-bold uppercase tracking-wide text-stone-400">Hình và màu sắc</h3>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActivityCard emoji="⭐" label="Các hình" description="Hình tròn, vuông, tam giác…" onClick={() => start('shapes')} />
        <ActivityCard emoji="🔍" label="Tìm hình" description="Nghe và chạm đúng hình" onClick={() => start('findShape', buildFindShapeRounds)} />
        <ActivityCard emoji="🎨" label="Màu sắc" description="Học tên các màu" onClick={() => start('colors')} />
        <ActivityCard emoji="🖍️" label="Tìm màu" description="Nghe và chạm đúng màu" onClick={() => start('findColor', buildFindColorRounds)} />
      </div>

      <h3 className="mb-3 font-heading text-sm font-bold uppercase tracking-wide text-stone-400">Quy luật và phân loại</h3>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActivityCard emoji="🔴🔵" label="Quy luật" description="Tiếp theo là gì?" onClick={() => start('patterns', buildPatternRounds)} />
        <ActivityCard
          emoji="🧺"
          label="Phân loại theo màu"
          description="Bỏ mỗi thứ vào đúng giỏ"
          onClick={() =>
            startSort('sortColor', {
              promptText: 'Phân loại theo màu!',
              items: SORT_BY_COLOR_ITEMS.map((it) => ({ id: it.id, basketId: it.basketId, content: renderColorDot(it.basketId, 40) })),
              baskets: SORT_BY_COLOR_BASKETS.map((b) => ({ id: b.id, label: b.label, content: renderColorDot(b.id, 28) })),
            })
          }
        />
        <ActivityCard
          emoji="🧺"
          label="Phân loại theo hình"
          description="Bỏ mỗi thứ vào đúng giỏ"
          onClick={() =>
            startSort('sortShape', {
              promptText: 'Phân loại theo hình!',
              items: SORT_BY_SHAPE_ITEMS.map((it) => ({ id: it.id, basketId: it.basketId, content: renderShapeDot(it.basketId, 40) })),
              baskets: SORT_BY_SHAPE_BASKETS.map((b) => ({ id: b.id, label: b.label, content: renderShapeDot(b.id, 28) })),
            })
          }
        />
        <ActivityCard
          emoji="🧺"
          label="Phân loại to – nhỏ"
          description="Đồ vật to và đồ vật nhỏ"
          onClick={() =>
            startSort('sortSize', {
              promptText: 'Phân loại theo kích thước!',
              items: SORT_BY_SIZE_ITEMS.map((it) => ({ id: it.id, basketId: it.basketId, content: <span className="text-3xl">{it.emoji}</span> })),
              baskets: SORT_BY_SIZE_BASKETS.map((b) => ({ id: b.id, label: b.label, content: b.id === 'big' ? '🐘' : '🐭' })),
            })
          }
        />
      </div>

      <h3 className="mb-3 font-heading text-sm font-bold uppercase tracking-wide text-stone-400">Phép cộng và phép trừ</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActivityCard emoji="➕" label="Phép cộng" description="Gộp lại rồi đếm" onClick={() => start('addition', buildAdditionRounds)} />
        <ActivityCard emoji="➖" label="Phép trừ" description="Bớt đi rồi đếm" onClick={() => start('subtraction', buildSubtractionRounds)} />
      </div>
    </div>
  );
}
