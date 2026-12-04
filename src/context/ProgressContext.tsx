import { createContext, useContext, type ReactNode } from 'react';
import type { ProgressState, Subject } from '../types';
import { DEFAULT_PROGRESS, STORAGE_KEYS } from '../data/constants';
import { useLocalStorage } from '../hooks';
import { useActivityLog } from './ActivityLogContext';
import { normalizeProgress } from '../utils/migrations';

export const SUBJECT_LABELS: Record<Subject, string> = {
  vietnamese: 'Tiếng Việt',
  english: 'Tiếng Anh',
  hindi: 'Tiếng Hindi',
  maths: 'Toán',
  logic: 'Tư duy',
  writing: 'Luyện viết',
  art: 'Vẽ',
  music: 'Âm nhạc',
  games: 'Trò chơi',
  explore: 'Khám phá',
};

interface ProgressContextValue {
  progress: ProgressState;
  /** Call on every quiz-style tap (correct or incorrect) so future phases can adapt difficulty. */
  recordAttempt: (subject: Subject, correct: boolean) => void;
  /** Call once when a whole activity session finishes. `label`, when given, is shown in Parent
   * Mode's Activity History (e.g. "Counting", "Animal Explorer") instead of just the subject name. */
  recordActivityComplete: (subject: Subject, label?: string) => void;
  /** Used only by Parent Mode's "Reset Progress" (item 19). */
  resetProgress: () => void;
  /** Used only by Parent Mode's "Import Backup" (item 18). */
  importProgress: (data: ProgressState) => void;
}

const ProgressReactContext = createContext<ProgressContextValue | undefined>(undefined);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progressRaw, setProgressRaw] = useLocalStorage<ProgressState>(STORAGE_KEYS.progress, DEFAULT_PROGRESS);
  // Always read and update through normalizeProgress so saves from older versions (missing a
  // subject such as 'vietnamese') can never crash an activity.
  const progress = normalizeProgress(progressRaw);
  const setProgress = (update: (p: ProgressState) => ProgressState) =>
    setProgressRaw((p) => update(normalizeProgress(p)));
  const { log } = useActivityLog();

  const recordAttempt = (subject: Subject, correct: boolean) => {
    setProgress((p) => ({
      ...p,
      [subject]: {
        ...p[subject],
        attempts: p[subject].attempts + 1,
        correctAnswers: p[subject].correctAnswers + (correct ? 1 : 0),
        lastPlayed: new Date().toISOString(),
      },
    }));
  };

  const recordActivityComplete = (subject: Subject, label?: string) => {
    setProgress((p) => ({
      ...p,
      [subject]: {
        ...p[subject],
        activitiesCompleted: p[subject].activitiesCompleted + 1,
        lastPlayed: new Date().toISOString(),
      },
    }));
    log({ kind: subject === 'explore' ? 'discovery' : 'completed', label: label ?? SUBJECT_LABELS[subject], subject });
  };

  const resetProgress = () => setProgressRaw(DEFAULT_PROGRESS);
  const importProgress = (data: ProgressState) => setProgressRaw(normalizeProgress(data));

  return (
    <ProgressReactContext.Provider value={{ progress, recordAttempt, recordActivityComplete, resetProgress, importProgress }}>
      {children}
    </ProgressReactContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressReactContext);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
