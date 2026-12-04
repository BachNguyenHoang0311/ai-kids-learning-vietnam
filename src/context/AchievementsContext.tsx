import { createContext, useContext, useEffect, type ReactNode } from 'react';
import type { AchievementId, AchievementsState } from '../types';
import { ACHIEVEMENT_DEFS, DEFAULT_ACHIEVEMENTS, getAchievementDef } from '../data/achievementsContent';
import { STORAGE_KEYS } from '../data/constants';
import { useLocalStorage } from '../hooks';
import { useProgress } from './ProgressContext';
import { useRewards } from './RewardsContext';
import { useGallery } from './GalleryContext';

/**
 * Centralized achievement rule engine (Phase 9, item 13). Every requirement lives in one
 * place — `RULES` below — rather than being scattered as ad-hoc checks inside unrelated
 * components. Each rule reads only data that already exists (progress/rewards/gallery);
 * nothing here invents fake data.
 */
function evaluateRules(deps: {
  stars: number;
  progress: ReturnType<typeof useProgress>['progress'];
  galleryCount: number;
}): Record<AchievementId, boolean> {
  const { stars, progress, galleryCount } = deps;
  return {
    'first-star': stars >= 1,
    'abc-explorer':
      progress.vietnamese.activitiesCompleted >= 1 ||
      progress.english.activitiesCompleted >= 1 ||
      progress.hindi.activitiesCompleted >= 1,
    'number-explorer': progress.maths.activitiesCompleted >= 1,
    'little-artist': galleryCount >= 1,
    'first-tracing': progress.writing.activitiesCompleted >= 1,
    explorer: progress.explore.activitiesCompleted >= 1,
    'game-explorer': progress.games.activitiesCompleted >= 3,
    'music-explorer': progress.music.activitiesCompleted >= 3,
  };
}

interface AchievementsContextValue {
  achievements: AchievementsState;
  /** Used only by Parent Mode's "Reset Progress" (item 19). */
  resetAchievements: () => void;
  /** Used only by Parent Mode's "Import Backup" (item 18). */
  importAchievements: (data: AchievementsState) => void;
}

const AchievementsReactContext = createContext<AchievementsContextValue | undefined>(undefined);

export function AchievementsProvider({ children }: { children: ReactNode }) {
  const [achievements, setAchievements] = useLocalStorage<AchievementsState>(
    STORAGE_KEYS.achievements,
    DEFAULT_ACHIEVEMENTS
  );
  const { progress } = useProgress();
  const { stars, addStars } = useRewards();
  const { entries } = useGallery();

  useEffect(() => {
    const met = evaluateRules({ stars, progress, galleryCount: entries.length });
    const newlyUnlockedIds = ACHIEVEMENT_DEFS.filter((def) => met[def.id] && !achievements[def.id]?.unlocked).map(
      (def) => def.id
    );
    if (newlyUnlockedIds.length === 0) return;

    setAchievements((prev) => {
      const next = { ...prev };
      for (const id of newlyUnlockedIds) {
        next[id] = { unlocked: true, unlockedAt: new Date().toISOString() };
      }
      return next;
    });

    for (const id of newlyUnlockedIds) {
      const def = getAchievementDef(id);
      if (def.rewardStars > 0) addStars(def.rewardStars, `Mở khóa huy hiệu "${def.title}"`);
    }
    // Deliberately excludes addStars/setAchievements from deps — they're stable-enough setters,
    // and including them would re-run this on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stars, progress, entries.length, achievements]);

  return (
    <AchievementsReactContext.Provider
      value={{
        achievements,
        resetAchievements: () => setAchievements(DEFAULT_ACHIEVEMENTS),
        importAchievements: (data) => setAchievements(data),
      }}
    >
      {children}
    </AchievementsReactContext.Provider>
  );
}

export function useAchievements() {
  const ctx = useContext(AchievementsReactContext);
  if (!ctx) throw new Error('useAchievements must be used within AchievementsProvider');
  return ctx;
}
