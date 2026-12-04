import { useState } from 'react';
import { BackButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import FlashCardActivity, { type FlashCardItem } from '../components/activities/FlashCardActivity';
import FindItActivity, { type FindItRound } from '../components/activities/FindItActivity';
import { useProgress } from '../context/ProgressContext';
import { HINDI_SWAR, HINDI_VYANJAN, HINDI_VOCAB } from '../data/languageContent';
import { pickRandom, shuffle } from '../utils';

type ActivityId = 'swar' | 'vyanjan' | 'findLetter' | 'letterPicture' | 'vocab';

const ALL_HINDI_LETTERS = [...HINDI_SWAR, ...HINDI_VYANJAN];

export function buildFindSwarRounds(): FindItRound[] {
  const targets = pickRandom(HINDI_SWAR, 4);
  return targets.map((target) => {
    const distractors = pickRandom(
      HINDI_SWAR.filter((l) => l.id !== target.id),
      3
    );
    const options = shuffle([target, ...distractors]).map((l) => ({
      id: l.id,
      content: <span className="font-heading font-bold">{l.character}</span>,
      label: l.character,
    }));
    return {
      id: `find-${target.id}`,
      promptText: `${target.character} कहाँ है?`,
      speechText: `${target.character} कहाँ है?`,
      speechLang: 'hi-IN',
      options,
      correctOptionId: target.id,
    };
  });
}

function buildLetterPictureRounds(): FindItRound[] {
  const targets = pickRandom(ALL_HINDI_LETTERS, 4);
  return targets.map((target) => {
    const distractors = pickRandom(
      ALL_HINDI_LETTERS.filter((l) => l.id !== target.id),
      3
    );
    const options = shuffle([target, ...distractors]).map((l) => ({
      id: l.id,
      content: l.emoji,
      label: l.word,
    }));
    return {
      id: `pic-${target.id}`,
      promptText: `${target.character} की तस्वीर खोजो`,
      speechText: `${target.character} की तस्वीर खोजो`,
      speechLang: 'hi-IN',
      options,
      correctOptionId: target.id,
    };
  });
}

export default function HindiHub() {
  const [activeActivity, setActiveActivity] = useState<ActivityId | null>(null);
  const [rounds, setRounds] = useState<FindItRound[]>([]);
  const [vocabCategoryId, setVocabCategoryId] = useState<string | null>(null);
  const { recordAttempt, recordActivityComplete } = useProgress();

  const swarCards: FlashCardItem[] = HINDI_SWAR.map((l) => ({
    id: l.id,
    content: l.emoji,
    caption: l.character,
    subCaption: `${l.word} (${l.transliteration})`,
    speechText: l.speechText,
    speechLang: l.speechLang,
  }));

  const vyanjanCards: FlashCardItem[] = HINDI_VYANJAN.map((l) => ({
    id: l.id,
    content: l.emoji,
    caption: l.character,
    subCaption: `${l.word} (${l.transliteration})`,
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
    onAttempt: (correct: boolean) => recordAttempt('hindi', correct),
    onFinish: () => recordActivityComplete('hindi'),
  };

  const exitButton = (
    <div className="mb-4">
      <button
        type="button"
        onClick={close}
        className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200"
      >
        ✕ Exit
      </button>
    </div>
  );

  if (activeActivity === 'vocab') {
    const category = HINDI_VOCAB.find((c) => c.id === vocabCategoryId);
    if (!category) {
      return (
        <div>
          {exitButton}
          <SectionHeader title="शब्द" subtitle="एक श्रेणी चुनें" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {HINDI_VOCAB.map((c) => (
              <ActivityCard key={c.id} emoji={c.emoji} label={c.label} description={`${c.words.length} शब्द`} onClick={() => setVocabCategoryId(c.id)} />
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
            ✕ Exit
          </button>
        </div>
        <FlashCardActivity items={items} onClose={() => setVocabCategoryId(null)} onComplete={() => recordActivityComplete('hindi')} />
      </div>
    );
  }

  if (activeActivity === 'swar') {
    return (
      <div>
        {exitButton}
        <FlashCardActivity items={swarCards} onClose={close} onComplete={() => recordActivityComplete('hindi')} />
      </div>
    );
  }

  if (activeActivity === 'vyanjan') {
    return (
      <div>
        {exitButton}
        <FlashCardActivity items={vyanjanCards} onClose={close} onComplete={() => recordActivityComplete('hindi')} />
      </div>
    );
  }

  if (activeActivity === 'findLetter' || activeActivity === 'letterPicture') {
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
      <SectionHeader title="🇮🇳 Hindi World" subtitle="स्वर, व्यंजन और शब्द सीखें" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ActivityCard emoji="अ" label="स्वर (Swar)" description="Every vowel with sound and picture" onClick={() => start('swar')} />
        <ActivityCard emoji="क" label="व्यंजन (Vyanjan)" description="Every consonant with sound and picture" onClick={() => start('vyanjan')} />
        <ActivityCard emoji="🔍" label="अक्षर खोजो" description="Listen and tap the right letter" onClick={() => start('findLetter', buildFindSwarRounds)} />
        <ActivityCard emoji="🖼️" label="चित्र मिलाओ" description="Find the picture for the letter" onClick={() => start('letterPicture', buildLetterPictureRounds)} />
        <ActivityCard emoji="📚" label="शब्द (Vocabulary)" description="फल, जानवर और प्रकृति" onClick={() => start('vocab')} />
      </div>
    </div>
  );
}
