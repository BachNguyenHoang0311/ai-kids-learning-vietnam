import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import type { DailyMinutesMap, SessionState } from '../types';
import { SESSION_HISTORY_DAYS, STORAGE_KEYS } from '../data/constants';
import { useLocalStorage } from '../hooks';

const DEFAULT_SESSION: SessionState = { daily: {} };

/** How often the heartbeat checks in and (if the tab is active and the child interacted
 * recently) credits a small amount of active time. Deliberately coarse — this is meant
 * to be an approximate, informational figure for parents, never a precise tracker. */
const HEARTBEAT_MS = 20_000;
/** If there's been no tap/interaction in this long, the child is considered away — an
 * open-but-idle tab does not count as learning time. */
const IDLE_THRESHOLD_MS = 90_000;

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function pruneOldDays(daily: DailyMinutesMap): DailyMinutesMap {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - SESSION_HISTORY_DAYS);
  const result: DailyMinutesMap = {};
  for (const [day, minutes] of Object.entries(daily)) {
    if (new Date(day) >= cutoff) result[day] = minutes;
  }
  return result;
}

interface SessionContextValue {
  todayMinutes: number;
  /** Sum of the last 7 days (including today), for the Weekly Summary. */
  last7DaysMinutes: number;
  daily: DailyMinutesMap;
  /** Used only by Parent Mode's "Reset Progress" (item 19). */
  resetSession: () => void;
  /** Used only by Parent Mode's "Import Backup" (item 18). */
  importSession: (data: SessionState) => void;
}

const SessionReactContext = createContext<SessionContextValue | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useLocalStorage<SessionState>(STORAGE_KEYS.session, DEFAULT_SESSION);
  const lastInteractionRef = useRef(Date.now());

  useEffect(() => {
    const markActive = () => {
      lastInteractionRef.current = Date.now();
    };
    window.addEventListener('pointerdown', markActive);
    window.addEventListener('keydown', markActive);
    return () => {
      window.removeEventListener('pointerdown', markActive);
      window.removeEventListener('keydown', markActive);
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      const isVisible = document.visibilityState === 'visible';
      const recentlyActive = Date.now() - lastInteractionRef.current < IDLE_THRESHOLD_MS;
      if (!isVisible || !recentlyActive) return;

      const today = todayKey();
      setSession((s) => {
        const pruned = pruneOldDays(s.daily);
        const addedMinutes = HEARTBEAT_MS / 60_000;
        return { daily: { ...pruned, [today]: (pruned[today] ?? 0) + addedMinutes } };
      });
    }, HEARTBEAT_MS);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const today = todayKey();
  const todayMinutes = Math.round(session.daily[today] ?? 0);
  const last7DaysMinutes = Math.round(
    Object.entries(session.daily)
      .filter(([day]) => {
        const d = new Date(day);
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 6);
        return d >= cutoff;
      })
      .reduce((sum, [, m]) => sum + m, 0)
  );

  return (
    <SessionReactContext.Provider
      value={{
        todayMinutes,
        last7DaysMinutes,
        daily: session.daily,
        resetSession: () => setSession(DEFAULT_SESSION),
        importSession: (data) => setSession(data),
      }}
    >
      {children}
    </SessionReactContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionReactContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
