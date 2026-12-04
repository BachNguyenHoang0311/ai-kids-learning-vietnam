import type { ProgressState, Subject, SubjectProgress } from '../types';
import { DEFAULT_PROGRESS } from '../data/constants';

/**
 * `useLocalStorage` returns whatever JSON was saved, with no merge against defaults. Any save
 * made before a new subject existed (e.g. 'vietnamese') would therefore be missing that key,
 * and `progress[subject].attempts` would throw. Every read of progress goes through this
 * function so old saves and imported backups are always upgraded to the current shape.
 */
export function normalizeProgress(raw: unknown): ProgressState {
  const source = raw && typeof raw === 'object' ? (raw as Partial<Record<Subject, Partial<SubjectProgress>>>) : {};
  const result = {} as ProgressState;
  for (const subject of Object.keys(DEFAULT_PROGRESS) as Subject[]) {
    const saved = source[subject];
    result[subject] = {
      ...DEFAULT_PROGRESS[subject],
      ...(saved && typeof saved === 'object' ? saved : {}),
    };
  }
  return result;
}
