import { createContext, useContext, useMemo, useRef, type ReactNode } from 'react';
import type { AreaId, GardenStage, RewardLogEntry, RewardsState, Subject } from '../types';
import { DAILY_STAR_CAP, DEFAULT_REWARDS, REWARD_HISTORY_LIMIT, STAR_AWARD_COOLDOWN_MS, STORAGE_KEYS } from '../data/constants';
import { useLocalStorage } from '../hooks';
import { getGardenStage } from '../utils';
import { useActivityLog } from './ActivityLogContext';

const AREA_LABEL: Record<AreaId, string> = { learn: 'Học', play: 'Chơi', create: 'Sáng tạo', explore: 'Khám phá' };

interface RewardsContextValue {
  stars: number;
  visitedAreas: AreaId[];
  history: RewardLogEntry[];
  gardenStage: GardenStage;
  /** Awards stars for a specific, disclosed reason (shown in Parent Mode's Reward History).
   * Guards against reward-farming: a short cooldown between awards, and a generous daily cap. */
  addStars: (amount: number, reason: string, subject?: Subject) => void;
  /** Awards a one-time "curiosity star" the first time an area is visited. Returns true if a star was just awarded. */
  visitArea: (area: AreaId) => boolean;
  resetProgress: () => void;
  /** Used only by Parent Mode's "Import Backup" (item 18). */
  importRewards: (data: Pick<RewardsState, 'stars' | 'visitedAreas' | 'history'>) => void;
}

const RewardsReactContext = createContext<RewardsContextValue | undefined>(undefined);

/** Normalizes state loaded from localStorage — older saves (pre-Phase-9) won't have `history` yet. */
function normalize(state: RewardsState): RewardsState {
  return { ...state, history: state.history ?? [] };
}

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function RewardsProvider({ children }: { children: ReactNode }) {
  const [rewardsRaw, setRewards] = useLocalStorage<RewardsState>(STORAGE_KEYS.rewards, DEFAULT_REWARDS);
  const rewards = normalize(rewardsRaw);
  const { log } = useActivityLog();
  const lastAwardAt = useRef(0);

  const starsEarnedToday = useMemo(() => {
    const today = todayKey();
    return rewards.history.filter((h) => h.timestamp.slice(0, 10) === today).reduce((sum, h) => sum + h.amount, 0);
  }, [rewards.history]);

  const addStars = (amount: number, reason: string, subject?: Subject) => {
    if (amount <= 0) return;

    // Anti-farming guard #1: a short cooldown between any two star awards.
    const now = Date.now();
    if (now - lastAwardAt.current < STAR_AWARD_COOLDOWN_MS) return;
    lastAwardAt.current = now;

    // Anti-farming guard #2: a generous but real daily cap, so repeatedly re-opening the
    // same screen can't generate unlimited rewards.
    const remainingToday = Math.max(0, DAILY_STAR_CAP - starsEarnedToday);
    const grantedAmount = Math.min(amount, remainingToday);
    if (grantedAmount <= 0) return;

    const entry: RewardLogEntry = {
      id: `reward-${now}-${Math.round(Math.random() * 1000)}`,
      amount: grantedAmount,
      reason,
      subject,
      timestamp: new Date().toISOString(),
    };

    setRewards((r) => {
      const normalized = normalize(r);
      return {
        ...normalized,
        stars: normalized.stars + grantedAmount,
        history: [entry, ...normalized.history].slice(0, REWARD_HISTORY_LIMIT),
      };
    });
    log({ kind: 'completed', label: reason, subject, stars: grantedAmount });
  };

  const visitArea = (area: AreaId): boolean => {
    if (rewards.visitedAreas.includes(area)) return false;
    let awarded = false;
    setRewards((r) => {
      const normalized = normalize(r);
      if (normalized.visitedAreas.includes(area)) return normalized;
      awarded = true;
      const entry: RewardLogEntry = {
        id: `reward-${Date.now()}-${Math.round(Math.random() * 1000)}`,
        amount: 1,
        reason: `Khám phá khu ${AREA_LABEL[area]}`,
        timestamp: new Date().toISOString(),
      };
      return {
        ...normalized,
        stars: normalized.stars + 1,
        visitedAreas: [...normalized.visitedAreas, area],
        history: [entry, ...normalized.history].slice(0, REWARD_HISTORY_LIMIT),
      };
    });
    if (awarded) log({ kind: 'visited', label: `Ghé thăm khu ${AREA_LABEL[area]}`, area });
    return awarded;
  };

  const resetProgress = () => setRewards(DEFAULT_REWARDS);

  const importRewards: RewardsContextValue['importRewards'] = (data) => {
    setRewards({ ...data });
  };

  const gardenStage = useMemo(() => getGardenStage(rewards.stars), [rewards.stars]);

  return (
    <RewardsReactContext.Provider
      value={{
        stars: rewards.stars,
        visitedAreas: rewards.visitedAreas,
        history: rewards.history,
        gardenStage,
        addStars,
        visitArea,
        resetProgress,
        importRewards,
      }}
    >
      {children}
    </RewardsReactContext.Provider>
  );
}

export function useRewards() {
  const ctx = useContext(RewardsReactContext);
  if (!ctx) throw new Error('useRewards must be used within RewardsProvider');
  return ctx;
}
