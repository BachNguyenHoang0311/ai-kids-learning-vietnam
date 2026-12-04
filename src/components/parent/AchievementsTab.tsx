import { Card } from '../ui/Card';
import { useAchievements } from '../../context/AchievementsContext';
import { ACHIEVEMENT_DEFS } from '../../data/achievementsContent';

export default function AchievementsTab() {
  const { achievements } = useAchievements();
  const unlockedCount = ACHIEVEMENT_DEFS.filter((d) => achievements[d.id]?.unlocked).length;

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-heading text-lg font-bold text-stone-700 dark:text-stone-100">🏅 Huy hiệu</h3>
        <span className="text-sm font-semibold text-stone-400 dark:text-stone-500">
          {unlockedCount} / {ACHIEVEMENT_DEFS.length}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ACHIEVEMENT_DEFS.map((def) => {
          const record = achievements[def.id];
          const unlocked = record?.unlocked ?? false;
          return (
            <div
              key={def.id}
              className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-center ${
                unlocked ? 'bg-amber-50 dark:bg-slate-700' : 'bg-stone-50 opacity-60 dark:bg-slate-800'
              }`}
            >
              <span className="text-3xl" aria-hidden="true">
                {def.emoji}
              </span>
              <p className="font-heading text-sm font-bold text-stone-700 dark:text-stone-100">{def.title}</p>
              <p className="text-xs text-stone-500 dark:text-stone-300">{def.description}</p>
              {unlocked && record?.unlockedAt && (
                <p className="text-[10px] text-stone-400 dark:text-stone-500">
                  {new Date(record.unlockedAt).toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' })}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
