import { useState } from 'react';
import { BackButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import VoiceNotice from '../components/ui/VoiceNotice';
import FlashCardActivity, { type FlashCardItem } from '../components/activities/FlashCardActivity';
import FindItActivity, { type FindItRound } from '../components/activities/FindItActivity';
import { useProgress } from '../context/ProgressContext';
import { VIETNAMESE_ALPHABET, VIETNAMESE_VOCAB, wordStartsWithLetter } from '../data/vietnameseContent';
import { pickRandom, shuffle } from '../utils';

type ActivityId = 'alphabet' | 'findLetter' | 'letterPicture' | 'vocab';

/** Listen to a letter's sound, tap the matching letter. Exported for reuse (Game Center, daily plan). */
export function buildFindVietnameseLetterRounds(count = 4): FindItRound[] {
  return pickRandom(VIETNAMESE_ALPHABET, count).map((target) => {
    const distractors = pickRandom(
      VIETNAMESE_ALPHABET.filter((l) => l.id !== target.id),
      3
    );
    return {
      id: `vi-find-${target.id}`,
      promptText: `Chữ ${target.secondary} (${target.sound}) ở đâu?`,
      speechText: `Chữ ${target.sound} ở đâu?`,
      speechLang: 'vi-VN',
      options: shuffle([target, ...distractors]).map((l) => ({
        id: l.id,
        content: <span className="font-heading font-bold">{l.secondary}</span>,
        label: l.secondary ?? l.character,
      })),
      correctOptionId: target.id,
    };
  });
}

/** See a letter, find the picture whose word starts with it. Only fair letters are used. */
export function buildVietnameseLetterPictureRounds(count = 4): FindItRound[] {
  const pool = VIETNAMESE_ALPHABET.filter(wordStartsWithLetter);
  return pickRandom(pool, count).map((target) => {
    const distractors = pickRandom(
      pool.filter((l) => l.id !== target.id),
      3
    );
    return {
      id: `vi-pic-${target.id}`,
      promptText: `Hình nào bắt đầu bằng chữ ${target.secondary}?`,
      speechText: `Hình nào bắt đầu bằng chữ ${target.sound}?`,
      speechLang: 'vi-VN',
      options: shuffle([target, ...distractors]).map((l) => ({ id: l.id, content: l.emoji, label: l.word })),
      correctOptionId: target.id,
    };
  });
}

const exitButtonClass =
  'rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200';

export default function VietnameseHub() {
  const [activeActivity, setActiveActivity] = useState<ActivityId | null>(null);
  const [rounds, setRounds] = useState<FindItRound[]>([]);
  const [vocabCategoryId, setVocabCategoryId] = useState<string | null>(null);
  const { recordAttempt, recordActivityComplete } = useProgress();

  const alphabetCards: FlashCardItem[] = VIETNAMESE_ALPHABET.map((l) => ({
    id: l.id,
    content: l.emoji,
    caption: `${l.character} ${l.secondary}`,
    subCaption: `${l.sound} — ${l.word}`,
    speechText: l.speechText,
    speechLang: l.speechLang,
  }));

  const start = (id: ActivityId, builder?: () => FindItRound[]) => {
    if (builder) setRounds(builder());
    setActiveActivity(id);
  };

  const close = () => {
    setActiveActivity(null);
    setVocabCategoryId(null);
  };

  const exitButton = (onClick: () => void) => (
    <div className="mb-4">
      <button type="button" onClick={onClick} className={exitButtonClass}>
        ✕ Thoát
      </button>
    </div>
  );

  if (activeActivity === 'vocab') {
    const category = VIETNAMESE_VOCAB.find((c) => c.id === vocabCategoryId);
    if (!category) {
      return (
        <div>
          {exitButton(close)}
          <SectionHeader title="Từ vựng" subtitle="Chọn một chủ đề" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {VIETNAMESE_VOCAB.map((c) => (
              <ActivityCard key={c.id} emoji={c.emoji} label={c.label} description={`${c.words.length} từ`} onClick={() => setVocabCategoryId(c.id)} />
            ))}
          </div>
        </div>
      );
    }
    const items: FlashCardItem[] = category.words.map((word) => ({
      id: word.id,
      content: word.emoji,
      caption: word.word,
      speechText: word.word,
      speechLang: word.speechLang,
    }));
    return (
      <div>
        {exitButton(() => setVocabCategoryId(null))}
        <VoiceNotice lang="vi-VN" />
        <FlashCardActivity
          items={items}
          onClose={() => setVocabCategoryId(null)}
          onComplete={() => recordActivityComplete('vietnamese', `Từ vựng: ${category.label}`)}
        />
      </div>
    );
  }

  if (activeActivity === 'alphabet') {
    return (
      <div>
        {exitButton(close)}
        <VoiceNotice lang="vi-VN" />
        <FlashCardActivity items={alphabetCards} onClose={close} onComplete={() => recordActivityComplete('vietnamese', 'Bảng chữ cái')} />
      </div>
    );
  }

  if (activeActivity === 'findLetter' || activeActivity === 'letterPicture') {
    return (
      <div>
        {exitButton(close)}
        <VoiceNotice lang="vi-VN" />
        <FindItActivity
          rounds={rounds}
          onClose={close}
          onAttempt={(correct) => recordAttempt('vietnamese', correct)}
          onFinish={() => recordActivityComplete('vietnamese', activeActivity === 'findLetter' ? 'Tìm chữ cái' : 'Chữ và hình')}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <BackButton to="/learn" />
      </div>
      <SectionHeader title="📖 Tiếng Việt" subtitle="Chữ cái, âm và từ ngữ" />
      <VoiceNotice lang="vi-VN" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActivityCard emoji="Aa" label="Bảng chữ cái" description="29 chữ cái, nghe âm và xem hình" onClick={() => start('alphabet')} />
        <ActivityCard emoji="🔍" label="Tìm chữ cái" description="Nghe âm và chạm đúng chữ" onClick={() => start('findLetter', buildFindVietnameseLetterRounds)} />
        <ActivityCard emoji="🖼️" label="Chữ và hình" description="Tìm hình bắt đầu bằng chữ cái" onClick={() => start('letterPicture', buildVietnameseLetterPictureRounds)} />
        <ActivityCard emoji="📚" label="Từ vựng" description="Con vật, hoa quả, gia đình…" onClick={() => start('vocab')} />
      </div>
    </div>
  );
}
