import { Star } from 'lucide-react';
import { BackButton } from '../components/ui/Button';
import { SectionHeader } from '../components/ui/Indicators';
import Garden from '../components/garden/Garden';
import { useRewards } from '../context/RewardsContext';
import { useAchievements } from '../context/AchievementsContext';
import { ACHIEVEMENT_DEFS } from '../data/achievementsContent';
import { GARDEN_STAGES } from '../data/constants';
import { getNextGardenStage } from '../utils';

export default function Rewards() {
  const { stars, gardenStage } = useRewards();
  const { achievements } = useAchievements();
  const stageInfo = GARDEN_STAGES.find((s) => s.stage === gardenStage)!;
  const next = getNextGardenStage(stars);

  return (
    <div>
      <div className="mb-4">
        <BackButton to="/world" />
      </div>

      <SectionHeader title="Phần thưởng của bé" subtitle="Mỗi ngôi sao giúp khu vườn lớn lên" icon={Star} />

      <div className="flex flex-col items-center rounded-3xl bg-white p-6 text-center shadow-sm dark:bg-slate-800">
        <div className="flex items-center gap-2 rounded-full bg-amber-100 px-5 py-2 font-heading text-2xl font-extrabold text-amber-600 dark:bg-slate-700 dark:text-amber-300">
          <Star size={26} fill="currentColor" aria-hidden="true" />
          {stars} ngôi sao
        </div>

        <div className="mt-4">
          <Garden stage={gardenStage} size={180} />
        </div>

        <p className="mt-2 font-heading text-lg font-bold text-stone-700 dark:text-stone-100">
          {stageInfo.emoji} {stageInfo.label}
        </p>
        <p className="text-sm text-stone-500 dark:text-stone-300">
          {next
            ? `Còn ${next.minStars - stars} ngôi sao nữa để đến ${next.label} ${next.emoji}`
            : 'Bé đã trồng được cả khu vườn! 🎉'}
        </p>
      </div>

      <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-800">
        <h3 className="mb-3 text-center font-heading text-lg font-bold text-stone-700 dark:text-stone-100">
          🏆 Huy hiệu của em
        </h3>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {ACHIEVEMENT_DEFS.map((def) => {
            const unlocked = achievements[def.id]?.unlocked ?? false;
            return (
              <div
                key={def.id}
                className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-center transition-transform ${
                  unlocked ? 'scale-100 bg-amber-50 dark:bg-slate-700' : 'scale-95 bg-stone-50 opacity-50 dark:bg-slate-900'
                }`}
              >
                <span className="text-3xl" aria-hidden="true">
                  {unlocked ? def.emoji : '❓'}
                </span>
                <p className="font-heading text-xs font-bold text-stone-600 dark:text-stone-200">{def.title}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
