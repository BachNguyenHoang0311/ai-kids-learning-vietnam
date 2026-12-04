import { createContext, useContext, type ReactNode } from 'react';
import type { ActivityLogEntry } from '../types';
import { ACTIVITY_LOG_LIMIT, STORAGE_KEYS } from '../data/constants';
import { useLocalStorage } from '../hooks';

interface ActivityLogState {
  entries: ActivityLogEntry[];
}

const DEFAULT_LOG: ActivityLogState = { entries: [] };

interface ActivityLogContextValue {
  entries: ActivityLogEntry[];
  /** Appends one entry (newest first). Used internally by RewardsContext & ProgressContext — every
   * subject completion, visit, and discovery flows through here so Parent Mode's Activity History
   * and Weekly Summary are built from real events, never faked. */
  log: (entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>) => void;
  clear: () => void;
  /** Used only by Parent Mode's "Import Backup" (item 18). */
  importEntries: (entries: ActivityLogEntry[]) => void;
}

const ActivityLogReactContext = createContext<ActivityLogContextValue | undefined>(undefined);

export function ActivityLogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useLocalStorage<ActivityLogState>(STORAGE_KEYS.activityLog, DEFAULT_LOG);

  const log: ActivityLogContextValue['log'] = (entry) => {
    const newEntry: ActivityLogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.round(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    setState((s) => ({ entries: [newEntry, ...s.entries].slice(0, ACTIVITY_LOG_LIMIT) }));
  };

  const clear = () => setState(DEFAULT_LOG);
  const importEntries = (entries: ActivityLogEntry[]) => setState({ entries: entries.slice(0, ACTIVITY_LOG_LIMIT) });

  return (
    <ActivityLogReactContext.Provider value={{ entries: state.entries, log, clear, importEntries }}>
      {children}
    </ActivityLogReactContext.Provider>
  );
}

export function useActivityLog() {
  const ctx = useContext(ActivityLogReactContext);
  if (!ctx) throw new Error('useActivityLog must be used within ActivityLogProvider');
  return ctx;
}
