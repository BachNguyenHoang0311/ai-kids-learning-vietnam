import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { AIInsight, LearningSnapshot, Subject } from '../types';
import { useSettings } from './SettingsContext';
import { useProgress } from './ProgressContext';
import { useRewards } from './RewardsContext';
import { useSession } from './SessionContext';
import type { AIProvider } from '../services/ai/AIProvider';
import { OfflineProvider } from '../services/ai/OfflineProvider';
import { CloudAIProvider } from '../services/ai/CloudAIProvider';
import { FEATURES } from '../config/features';

const offlineProvider = new OfflineProvider();
const cloudProvider = new CloudAIProvider();

/** Cloud AI runs only if the build enables it AND a parent switched it on. Otherwise every
 * call is answered offline — no network request, no API key, no cost. */
export function isCloudAIActive(aiEnabledSetting: boolean): boolean {
  return FEATURES.cloudAI && aiEnabledSetting;
}

interface AIContextValue {
  /** True only when cloud AI is both built-in (FEATURES.cloudAI) and enabled by a parent. */
  aiEnabled: boolean;
  snapshot: LearningSnapshot;
  generateParentInsight: () => Promise<AIInsight>;
  suggestActivity: () => Promise<AIInsight>;
  answerParentQuestion: (question: string) => Promise<AIInsight>;
}

const AIReactContext = createContext<AIContextValue | undefined>(undefined);

export function AIContextProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const { progress } = useProgress();
  const { history } = useRewards();
  const { daily } = useSession();

  const snapshot = useMemo<LearningSnapshot>(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 6);

    const starsThisWeek = history
      .filter((h) => new Date(h.timestamp) >= cutoff)
      .reduce((sum, h) => sum + h.amount, 0);

    const activeDays = Object.entries(daily).filter(([day, minutes]) => new Date(day) >= cutoff && minutes > 0).length;

    const subjects = Object.keys(progress) as Subject[];
    const bySubject: Partial<Record<Subject, number>> = {};
    let favoriteSubject: Subject | null = null;
    let max = 0;
    for (const s of subjects) {
      const count = progress[s].activitiesCompleted;
      bySubject[s] = count;
      if (count > max) {
        max = count;
        favoriteSubject = s;
      }
    }

    return { activeDays, starsThisWeek, favoriteSubject, bySubject };
  }, [progress, history, daily]);

  // AI is off by default (item 26) — everything below only ever runs when a parent has
  // explicitly enabled it, and even then falls straight back to the local, offline
  // provider on any error (item 27: internet unavailable, AI unavailable, rate limit, etc).
  const cloudActive = isCloudAIActive(settings.aiEnabled);
  const withFallback = async (fn: (p: AIProvider) => Promise<AIInsight>) => {
    if (!cloudActive) return fn(offlineProvider);
    try {
      return await fn(cloudProvider);
    } catch {
      return fn(offlineProvider);
    }
  };

  const value: AIContextValue = {
    aiEnabled: cloudActive,
    snapshot,
    generateParentInsight: () => withFallback((p) => p.generateParentInsight(snapshot)),
    suggestActivity: () => withFallback((p) => p.suggestActivity(snapshot)),
    answerParentQuestion: (question) => withFallback((p) => p.answerParentQuestion(question, snapshot)),
  };

  return <AIReactContext.Provider value={value}>{children}</AIReactContext.Provider>;
}

export function useAI() {
  const ctx = useContext(AIReactContext);
  if (!ctx) throw new Error('useAI must be used within AIContextProvider');
  return ctx;
}
