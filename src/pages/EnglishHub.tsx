import { useState } from 'react';
import { BackButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import FlashCardActivity, { type FlashCardItem } from '../components/activities/FlashCardActivity';
import FindItActivity, { type FindItRound } from '../components/activities/FindItActivity';
import { useProgress } from '../context/ProgressContext';
import VoiceNotice from '../components/ui/VoiceNotice';
import { ENGLISH_ALPHABET, ENGLISH_VOCAB } from '../data/languageContent';
import { pickRandom, shuffle } from '../utils';

type ActivityId = 'alphabet' | 'findLetter' | 'caseMatch' | 'letterPicture' | 'vocab';

export function buildFindLetterRounds(): FindItRound[] {
  const targets = pickRandom(ENGLISH_ALPHABET, 4);
  return targets.map((target) => {
    const distractors = pickRandom(
      ENGLISH_ALPHABET.filter((l) => l.id !== target.id),
      3
    );
    const options = shuffle([target, ...distractors]).map((l) => ({
      id: l.id,
      content: <span className="font-heading font-bold">{l.character}</span>,
      label: l.character,
    }));
    return {
      id: `find-${target.id}`,
      promptText: `Find the letter ${target.character} · Tìm chữ ${target.character}`,
      speechText: `Find the letter ${target.character}`,
      speechLang: 'en-US',
      options,
      correctOptionId: target.id,
    };
  });
}

function buildCaseMatchRounds(): FindItRound[] {
  const targets = pickRandom(ENGLISH_ALPHABET, 4);
  return targets.map((target) => {
    const distractors = pickRandom(
      ENGLISH_ALPHABET.filter((l) => l.id !== target.id),
      3
    );
    const options = shuffle([target, ...distractors]).map((l) => ({
      id: l.id,
      content: <span className="font-heading font-bold">{l.secondary}</span>,
      label: l.secondary ?? l.character,
    }));
    return {
      id: `case-${target.id}`,
      promptText: `Find lowercase for ${target.character} · Tìm chữ thường của ${target.character}`,
      speechText: `Find the small letter for ${target.character}`,
      speechLang: 'en-US',
      options,
      correctOptionId: target.id,
    };
  });
}

function buildLetterPictureRounds(): FindItRound[] {
  const targets = pickRandom(ENGLISH_ALPHABET, 4);
  return targets.map((target) => {
    const distractors = pickRandom(
      ENGLISH_ALPHABET.filter((l) => l.id !== target.id),
      3
    );
    const options = shuffle([target, ...distractors]).map((l) => ({
      id: l.id,
      content: l.emoji,
      label: l.word,
    }));
    return {
      id: `pic-${target.id}`,
      promptText: `Find the picture for ${target.character} · Tìm hình bắt đầu bằng ${target.character}`,
      speechText: `Find the picture that starts with ${target.character}`,
      speechLang: 'en-US',
      options,
      correctOptionId: target.id,
    };
  });
}

export default function EnglishHub() {
  const [activeActivity, setActiveActivity] = useState<ActivityId | null>(null);
  const [rounds, setRounds] = useState<FindItRound[]>([]);
  const [vocabCategoryId, setVocabCategoryId] = useState<string | null>(null);
  const { recordAttempt, recordActivityComplete } = useProgress();

  const alphabetCards: FlashCardItem[] = ENGLISH_ALPHABET.map((l) => ({
    id: l.id,
    content: l.emoji,
    caption: `${l.character} ${l.secondary}`,
    subCaption: l.word,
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

  const attemptProps = {
    onAttempt: (correct: boolean) => recordAttempt('english', correct),
    onFinish: () => recordActivityComplete('english'),
  };

  if (activeActivity === 'vocab') {
    const category = ENGLISH_VOCAB.find((c) => c.id === vocabCategoryId);
    if (!category) {
      return (
        <div>
          <div className="mb-4">
            <button
              type="button"
              onClick={close}
              className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200"
            >
              ✕ Thoát
            </button>
          </div>
          <SectionHeader title="Vocabulary · Từ vựng" subtitle="Chọn một chủ đề" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {ENGLISH_VOCAB.map((c) => (
              <ActivityCard key={c.id} emoji={c.emoji} label={c.label} description={`${c.words.length} từ`} onClick={() => setVocabCategoryId(c.id)} />
            ))}
          </div>
        </div>
      );
    }
    const items: FlashCardItem[] = category.words.map((w) => ({
      id: w.id,
      content: w.emoji,
      caption: w.word,
      speechText: w.word,
      speechLang: w.speechLang,
    }));
    return (
      <div>
        <div className="mb-4">
          <button
            type="button"
            onClick={() => setVocabCategoryId(null)}
            className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200"
          >
            ✕ Thoát
          </button>
        </div>
        <FlashCardActivity items={items} onClose={() => setVocabCategoryId(null)} onComplete={() => recordActivityComplete('english')} />
      </div>
    );
  }

  if (activeActivity === 'alphabet') {
    return (
      <div>
        <div className="mb-4">
          <button type="button" onClick={close} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
            ✕ Thoát
          </button>
        </div>
        <FlashCardActivity items={alphabetCards} onClose={close} onComplete={() => recordActivityComplete('english')} />
      </div>
    );
  }

  if (activeActivity === 'findLetter' || activeActivity === 'caseMatch' || activeActivity === 'letterPicture') {
    return (
      <div>
        <div className="mb-4">
          <button type="button" onClick={close} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
            ✕ Thoát
          </button>
        </div>
        <FindItActivity rounds={rounds} onClose={close} {...attemptProps} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <BackButton to="/learn" />
      </div>
      <SectionHeader title="🔤 Tiếng Anh" subtitle="Chữ cái, từ vựng và phát âm" />
      <VoiceNotice lang="en-US" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActivityCard emoji="🔤" label="Bảng chữ cái A–Z" description="Nghe từng chữ cái và xem hình" onClick={() => start('alphabet')} />
        <ActivityCard emoji="🔍" label="Tìm chữ cái" description="Nghe và chạm đúng chữ" onClick={() => start('findLetter', buildFindLetterRounds)} />
        <ActivityCard emoji="Aa" label="Chữ hoa – chữ thường" description="Nối chữ hoa với chữ thường" onClick={() => start('caseMatch', buildCaseMatchRounds)} />
        <ActivityCard emoji="🖼️" label="Chữ và hình" description="Tìm hình bắt đầu bằng chữ cái" onClick={() => start('letterPicture', buildLetterPictureRounds)} />
        <ActivityCard emoji="📚" label="Từ vựng" description="Đồ ăn, con vật, xe cộ, màu sắc, con người" onClick={() => start('vocab')} />
      </div>
    </div>
  );
}
