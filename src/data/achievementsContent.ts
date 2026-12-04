import type { AchievementDef, AchievementId, AchievementsState } from '../types';

/**
 * Phase 9 achievement rule engine — a single, centralized catalog.
 * Unlock rules live in `AchievementsContext.tsx` (they need live progress/rewards/gallery
 * data to evaluate), but every achievement's *definition* — title, description, icon,
 * reward — lives here, so nothing is hardcoded inside unrelated components.
 */
export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  {
    id: 'first-star',
    title: 'Ngôi sao đầu tiên',
    description: 'Nhận được ngôi sao đầu tiên.',
    emoji: '🌟',
    rewardStars: 0,
  },
  {
    id: 'abc-explorer',
    title: 'Nhà thám hiểm chữ cái',
    description: 'Học xong một bài chữ cái tiếng Việt hoặc tiếng Anh.',
    emoji: '🔤',
    rewardStars: 2,
  },
  {
    id: 'number-explorer',
    title: 'Nhà thám hiểm con số',
    description: 'Hoàn thành một bài về số hoặc đếm.',
    emoji: '🔢',
    rewardStars: 2,
  },
  {
    id: 'little-artist',
    title: 'Họa sĩ nhí',
    description: 'Lưu bức tranh đầu tiên.',
    emoji: '🎨',
    rewardStars: 2,
  },
  {
    id: 'first-tracing',
    title: 'Nét chữ đầu tiên',
    description: 'Hoàn thành bài tô chữ đầu tiên.',
    emoji: '✍️',
    rewardStars: 2,
  },
  {
    id: 'explorer',
    title: 'Nhà khám phá',
    description: 'Khám phá xong một nhóm trong Thế giới khám phá.',
    emoji: '🌍',
    rewardStars: 2,
  },
  {
    id: 'game-explorer',
    title: 'Vua trò chơi',
    description: 'Chơi xong 3 trò chơi.',
    emoji: '🎮',
    rewardStars: 3,
  },
  {
    id: 'music-explorer',
    title: 'Nhạc sĩ nhí',
    description: 'Chơi nhạc cụ 3 lần.',
    emoji: '🎵',
    rewardStars: 3,
  },
];

export const DEFAULT_ACHIEVEMENTS: AchievementsState = ACHIEVEMENT_DEFS.reduce((acc, def) => {
  acc[def.id] = { unlocked: false, unlockedAt: null };
  return acc;
}, {} as AchievementsState);

export function getAchievementDef(id: AchievementId): AchievementDef {
  return ACHIEVEMENT_DEFS.find((d) => d.id === id)!;
}
