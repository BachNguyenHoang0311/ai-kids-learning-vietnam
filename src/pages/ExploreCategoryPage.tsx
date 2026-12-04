import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BackButton } from '../components/ui/Button';
import { ActivityCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import Mascot from '../components/mascot/Mascot';
import FlashCardActivity, { type FlashCardItem } from '../components/activities/FlashCardActivity';
import { useProgress } from '../context/ProgressContext';
import { useSound } from '../context/SoundContext';
import { EXPLORE_CATEGORIES } from '../data/exploreContent';
import { FEATURES } from '../config/features';

export default function ExploreCategoryPage({ categoryId }: { categoryId: string }) {
  const category = EXPLORE_CATEGORIES.find((c) => c.id === categoryId);
  const onlyGroup = category && category.groups.length === 1 ? category.groups[0] : null;
  const [activeGroupId, setActiveGroupId] = useState<string | null>(onlyGroup?.id ?? null);
  const { recordActivityComplete } = useProgress();
  const { playCreatureSound } = useSound();

  if (!category) return null;

  const activeGroup = category.groups.find((g) => g.id === activeGroupId);
  const close = () => setActiveGroupId(onlyGroup?.id ?? null);

  if (activeGroup) {
    const items: FlashCardItem[] = activeGroup.items.map((it) => ({
      id: it.id,
      content: it.emoji,
      caption: it.nameVi,
      subCaption: [it.factVi, `🇬🇧 ${it.nameEn}`, FEATURES.legacyHindi ? it.nameHi : undefined].filter(Boolean).join(' · '),
      speechText: `${it.nameVi}. ${it.factVi}.`,
      speechLang: 'vi-VN',
    }));

    return (
      <div>
        <div className="mb-4">
          {onlyGroup ? (
            <BackButton to="/explore" />
          ) : (
            <button type="button" onClick={close} className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-600 shadow-sm dark:bg-slate-800 dark:text-stone-200">
              ✕ Thoát
            </button>
          )}
        </div>
        <FlashCardActivity
          items={items}
          onClose={close}
          onComplete={() => recordActivityComplete('explore', `${category.title}: ${activeGroup.label}`)}
          onCardChange={(item) => {
            const found = activeGroup.items.find((it) => it.id === item.id);
            if (found?.soundKind) window.setTimeout(() => playCreatureSound(found.soundKind!), 900);
          }}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <BackButton to="/explore" />
      </div>
      <SectionHeader title={category.title} subtitle={category.subtitle} />

      <div className="mb-5 flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm dark:bg-slate-800">
        <Mascot mood="wave" size={64} />
        <p className="font-heading font-bold text-stone-600 dark:text-stone-200">Cùng khám phá điều mới nào! 🌍</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {category.groups.map((group) => (
          <ActivityCard key={group.id} emoji={group.emoji} label={group.label} description={`${group.items.length} điều thú vị`} onClick={() => setActiveGroupId(group.id)} />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
        <Link to="/play/games" className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-500 shadow-sm dark:bg-slate-800 dark:text-stone-300">
          🎮 Chơi trò chơi
        </Link>
        <Link to="/create/drawing" className="rounded-full bg-white px-4 py-2 font-heading font-bold text-stone-500 shadow-sm dark:bg-slate-800 dark:text-stone-300">
          🎨 Vẽ lại điều em thấy
        </Link>
      </div>
    </div>
  );
}
