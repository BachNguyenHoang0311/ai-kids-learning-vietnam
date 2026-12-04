import { useState, type ReactNode } from 'react';
import { BackButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import FindItActivity, { type FindItRound } from '../components/activities/FindItActivity';
import MemoryGameActivity, { type MemoryPieceDef } from '../components/activities/MemoryGameActivity';
import SortingActivity from '../components/activities/SortingActivity';
import PuzzleActivity from '../components/activities/PuzzleActivity';
import { useProgress } from '../context/ProgressContext';
import { useSound } from '../context/SoundContext';
import { buildFindLetterRounds } from './EnglishHub';
import { buildFindSwarRounds } from './HindiHub';
import { buildFindVietnameseLetterRounds } from './VietnameseHub';
import { FEATURES } from '../config/features';
import { buildBigSmallRounds, buildFindColorRounds, buildFindShapeRounds, buildMoreLessRounds, buildNumberMatchRounds, renderShapeDot } from './MathsHub';
import { buildObjectMatchRounds, buildSameDifferentRounds } from './LogicHub';
import { MEMORY_POOL } from '../data/logicContent';
import { SORT_BY_SHAPE_BASKETS, SORT_BY_SHAPE_ITEMS } from '../data/mathsContent';
import { CREATURE_SOUNDS, FIND_IT_SCENES, PUZZLE_THEMES } from '../data/gamesContent';
import { ANIMAL_EMOJI_POOL } from '../data/exploreContent';
import { pickRandom, shuffle } from '../utils';

type GameId = 'memory' | 'sameDifferent' | 'findLetterVi' | 'findLetterEn' | 'findSwarHi' | 'countIt' | 'bigSmall' | 'moreLess' | 'findColor' | 'findShape' | 'matchIt' | 'guessSound' | 'findIt' | 'puzzle' | 'sortIt';

function buildGuessSoundRounds(): FindItRound[] {
  const targets = pickRandom(CREATURE_SOUNDS, Math.min(4, CREATURE_SOUNDS.length));
  return targets.map((target) => {
    const distractors = pickRandom(
      CREATURE_SOUNDS.filter((c) => c.id !== target.id),
      2
    );
    const options = shuffle([target, ...distractors]).map((c) => ({ id: c.id, content: <span className="text-4xl">{c.emoji}</span>, label: c.label }));
    return { id: `sound-${target.id}`, promptText: 'Con nào kêu thế nhỉ?', speechText: 'Con nào kêu thế nhỉ?', speechLang: 'vi-VN', options, correctOptionId: target.id };
  });
}

function buildFindItSceneRounds(): FindItRound[] {
  const chosen = pickRandom(FIND_IT_SCENES, Math.min(3, FIND_IT_SCENES.length));
  return chosen.map((scene) => ({
    id: scene.id,
    promptText: `Tìm ${scene.targetLabel}!`,
    speechText: `Tìm ${scene.targetLabel}!`,
    speechLang: 'vi-VN',
    options: scene.items.map((it, i) => ({ id: `${scene.id}-${i}`, content: <span className="text-4xl">{it.emoji}</span>, label: it.emoji, x: it.x, y: it.y })),
    correctOptionId: `${scene.id}-0`,
  }));
}

interface GameEntry {
  id: GameId;
  label: string;
  emoji: string;
  description: string;
}
interface GameCategory {
  id: string;
  label: string;
  emoji: string;
  games: GameEntry[];
}

const ALL_CATEGORIES: GameCategory[] = [
  {
    id: 'brain',
    label: 'Trò chơi trí tuệ',
    emoji: '🧠',
    games: [
      { id: 'memory', label: 'Lật thẻ trí nhớ', emoji: '🃏', description: 'Lật hai thẻ và tìm cặp giống nhau' },
      { id: 'sameDifferent', label: 'Giống hay khác', emoji: '🔍', description: 'Tìm cái không cùng nhóm' },
    ],
  },
  {
    id: 'language',
    label: 'Trò chơi chữ cái',
    emoji: '🔤',
    games: [
      { id: 'findLetterVi', label: 'Tìm chữ tiếng Việt', emoji: '📖', description: 'Nghe âm và chạm đúng chữ' },
      { id: 'findLetterEn', label: 'Find the Letter', emoji: '🔤', description: 'Tìm chữ cái tiếng Anh' },
      { id: 'findSwarHi', label: 'स्वर पहचानो', emoji: '🇮🇳', description: 'Find the Hindi letter you hear' },
    ],
  },
  {
    id: 'maths',
    label: 'Trò chơi Toán',
    emoji: '🔢',
    games: [
      { id: 'countIt', label: 'Đếm nhanh', emoji: '🔢', description: 'Nhóm nào có số lượng này?' },
      { id: 'bigSmall', label: 'To hay nhỏ', emoji: '🐘', description: 'Cái nào to hơn?' },
      { id: 'moreLess', label: 'Nhiều hay ít', emoji: '⚖️', description: 'Nhóm nào nhiều hơn?' },
    ],
  },
  { id: 'color', label: 'Trò chơi màu sắc', emoji: '🎨', games: [{ id: 'findColor', label: 'Tìm màu', emoji: '🎨', description: 'Nghe và chạm đúng màu' }] },
  { id: 'shape', label: 'Trò chơi hình học', emoji: '🔺', games: [{ id: 'findShape', label: 'Tìm hình', emoji: '🔺', description: 'Nghe và chạm đúng hình' }] },
  {
    id: 'animal',
    label: 'Trò chơi con vật',
    emoji: '🐘',
    games: [
      { id: 'matchIt', label: 'Ghép đôi', emoji: '🧩', description: 'Tìm con vật giống hệt' },
      { id: 'guessSound', label: 'Đoán tiếng kêu', emoji: '🔊', description: 'Con nào kêu thế nhỉ?' },
    ],
  },
  {
    id: 'observation',
    label: 'Trò chơi quan sát',
    emoji: '👀',
    games: [
      { id: 'findIt', label: 'Tìm đồ vật', emoji: '👀', description: 'Tìm đồ vật trong tranh' },
      { id: 'sortIt', label: 'Phân loại', emoji: '📦', description: 'Bỏ mỗi hình vào đúng giỏ' },
    ],
  },
  { id: 'puzzle', label: 'Xếp hình', emoji: '🧩', games: [{ id: 'puzzle', label: 'Ghép tranh', emoji: '🧩', description: 'Ghép lại bức tranh' }] },
  { id: 'sound', label: 'Trò chơi âm thanh', emoji: '🎵', games: [{ id: 'guessSound', label: 'Đoán tiếng kêu', emoji: '🔊', description: 'Con nào kêu thế nhỉ?' }] },
];

/** Legacy Hindi game stays in code for reuse but is hidden unless FEATURES.legacyHindi is on. */
const CATEGORIES: GameCategory[] = ALL_CATEGORIES.map((c) => ({
  ...c,
  games: c.games.filter((g) => FEATURES.legacyHindi || g.id !== 'findSwarHi'),
}));

export default function GameCenterHub() {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [rounds, setRounds] = useState<FindItRound[]>([]);
  const [memoryPieces, setMemoryPieces] = useState<MemoryPieceDef[]>([]);
  const [puzzleTheme, setPuzzleTheme] = useState<{ emoji: string; label: string } | null>(null);

  const { recordAttempt, recordActivityComplete } = useProgress();
  const { playCreatureSound } = useSound();

  const close = () => setActiveGame(null);
  const attemptProps = {
    onAttempt: (correct: boolean) => recordAttempt('games', correct),
    onFinish: () => recordActivityComplete('games'),
  };

  const startFindIt = (id: GameId, builder: () => FindItRound[]) => {
    setRounds(builder());
    setActiveGame(id);
  };

  const startMemory = () => {
    const chosen = pickRandom(MEMORY_POOL, 4);
    setMemoryPieces(
      chosen.flatMap((emoji, i) => [
        { id: `gm-${i}-a`, pairId: `pair-${i}`, content: <span className="text-4xl">{emoji}</span> as ReactNode, label: emoji },
        { id: `gm-${i}-b`, pairId: `pair-${i}`, content: <span className="text-4xl">{emoji}</span> as ReactNode, label: emoji },
      ])
    );
    setActiveGame('memory');
  };

  const startPuzzle = () => {
    setPuzzleTheme(PUZZLE_THEMES[Math.floor(Math.random() * PUZZLE_THEMES.length)]);
    setActiveGame('puzzle');
  };

  const launch = (id: GameId) => {
    switch (id) {
      case 'memory':
        return startMemory();
      case 'puzzle':
        return startPuzzle();
      case 'sortIt':
        return setActiveGame('sortIt');
      case 'findIt':
        return startFindIt('findIt', buildFindItSceneRounds);
      case 'guessSound':
        return startFindIt('guessSound', buildGuessSoundRounds);
      case 'sameDifferent':
        return startFindIt('sameDifferent', buildSameDifferentRounds);
      case 'findLetterVi':
        return startFindIt('findLetterVi', () => buildFindVietnameseLetterRounds());
      case 'findLetterEn':
        return startFindIt('findLetterEn', buildFindLetterRounds);
      case 'findSwarHi':
        return startFindIt('findSwarHi', buildFindSwarRounds);
      case 'countIt':
        return startFindIt('countIt', buildNumberMatchRounds);
      case 'bigSmall':
        return startFindIt('bigSmall', buildBigSmallRounds);
      case 'moreLess':
        return startFindIt('moreLess', buildMoreLessRounds);
      case 'findColor':
        return startFindIt('findColor', buildFindColorRounds);
      case 'findShape':
        return startFindIt('findShape', buildFindShapeRounds);
      case 'matchIt':
        return startFindIt('matchIt', () => buildObjectMatchRounds(ANIMAL_EMOJI_POOL));
      default:
        return;
    }
  };

  const exitButton = (
    <div className="mb-4">
      <button type="button" onClick={close} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
        ✕ Thoát
      </button>
    </div>
  );

  if (activeGame === 'memory') {
    return (
      <div>
        {exitButton}
        <MemoryGameActivity pieces={memoryPieces} onClose={close} onFinish={() => recordActivityComplete('games')} />
      </div>
    );
  }

  if (activeGame === 'puzzle' && puzzleTheme) {
    return (
      <div>
        {exitButton}
        <PuzzleActivity emoji={puzzleTheme.emoji} label={puzzleTheme.label} onClose={close} onFinish={() => recordActivityComplete('games')} />
      </div>
    );
  }

  if (activeGame === 'sortIt') {
    return (
      <div>
        {exitButton}
        <SortingActivity
          promptText="Phân loại theo hình!"
          items={SORT_BY_SHAPE_ITEMS.map((it) => ({ id: it.id, basketId: it.basketId, content: renderShapeDot(it.basketId, 40) }))}
          baskets={SORT_BY_SHAPE_BASKETS.map((b) => ({ id: b.id, label: b.label, content: renderShapeDot(b.id, 28) }))}
          onClose={close}
          {...attemptProps}
        />
      </div>
    );
  }

  if (activeGame === 'findIt') {
    return (
      <div>
        {exitButton}
        <FindItActivity rounds={rounds} layout="scene" onClose={close} {...attemptProps} />
      </div>
    );
  }

  if (activeGame === 'guessSound') {
    return (
      <div>
        {exitButton}
        <FindItActivity
          rounds={rounds}
          onClose={close}
          {...attemptProps}
          onRoundStart={(round) => {
            const kind = CREATURE_SOUNDS.find((c) => c.id === round.correctOptionId)?.kind;
            if (kind) window.setTimeout(() => playCreatureSound(kind), 1000);
          }}
        />
      </div>
    );
  }

  if (activeGame) {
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
      <SectionHeader title="🎮 Khu trò chơi" subtitle="Vừa chơi vừa luyện tập!" />
      {CATEGORIES.map((category) => (
        <div key={category.id} className="mb-6">
          <h3 className="mb-3 font-heading text-sm font-bold uppercase tracking-wide text-stone-400">
            {category.emoji} {category.label}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {category.games.map((game) => (
              <ActivityCard key={`${category.id}-${game.id}`} emoji={game.emoji} label={game.label} description={game.description} onClick={() => launch(game.id)} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
