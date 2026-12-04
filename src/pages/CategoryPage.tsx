import { useEffect, useState } from 'react';
import { BackButton } from '../components/ui/Button';
import { ComingSoonCard, LiveModuleCard } from '../components/ui/Card';
import { SectionHeader } from '../components/ui/Indicators';
import { ConfettiBurst } from '../components/effects/Effects';
import Mascot from '../components/mascot/Mascot';
import { useRewards } from '../context/RewardsContext';
import { useSound } from '../context/SoundContext';
import { AREAS, MODULES_BY_AREA } from '../data/constants';
import type { AreaId } from '../types';

export default function CategoryPage({ areaId }: { areaId: AreaId }) {
  const area = AREAS.find((a) => a.id === areaId)!;
  const modules = MODULES_BY_AREA[areaId];
  const { visitArea } = useRewards();
  const { play } = useSound();
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    const awarded = visitArea(areaId);
    if (awarded) {
      play('success');
      setCelebrating(true);
      const t = window.setTimeout(() => setCelebrating(false), 1600);
      return () => window.clearTimeout(t);
    }
    // Intentionally runs once per areaId mount — visitArea itself guards against double-awarding.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [areaId]);

  return (
    <div>
      <ConfettiBurst active={celebrating} />

      <div className="mb-4 flex items-center justify-between">
        <BackButton to="/world" />
        {celebrating && (
          <span className="animate-pop-in rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-emerald-600 dark:bg-slate-700 dark:text-emerald-300">
            🎉 +1 sao vì đã khám phá!
          </span>
        )}
      </div>

      <SectionHeader title={area.label} subtitle={area.tagline} icon={area.Icon} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {modules.map((module) =>
          module.path ? <LiveModuleCard key={module.id} module={module} /> : <ComingSoonCard key={module.id} module={module} />
        )}
      </div>

      <div className="mt-8 flex justify-center">
        <Mascot mood="idle" size={80} message={celebrating ? undefined : 'Có thật nhiều điều để học ở đây! ✨'} />
      </div>
    </div>
  );
}
