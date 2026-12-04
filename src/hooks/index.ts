import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { getTimeOfDay, type TimeOfDay } from '../utils';

/** Persists React state to localStorage under `key`. Safe if localStorage is unavailable. */
export function useLocalStorage<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore write failures (e.g. private browsing quota errors) — the app still works in-memory.
    }
  }, [key, value]);

  return [value, setValue];
}

export function usePrefersReducedMotion(): boolean {
  const [prefers, setPrefers] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefers(mql.matches);
    const handler = (e: MediaQueryListEvent) => setPrefers(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  return prefers;
}

/** Re-computes time-of-day every minute so a long-open tab still greets correctly. */
export function useTimeOfDay(): TimeOfDay {
  const [tod, setTod] = useState<TimeOfDay>(() => getTimeOfDay());

  useEffect(() => {
    const id = window.setInterval(() => setTod(getTimeOfDay()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  return tod;
}

/** Press-and-hold gesture (used for the child-resistant Parent Zone gate). */
export function useHoldToActivate(durationMs: number, onComplete: () => void) {
  const [progress, setProgress] = useState(0);
  const frameRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    startRef.current = null;
    setProgress(0);
  }, []);

  const tick = useCallback(
    (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const pct = Math.min(1, elapsed / durationMs);
      setProgress(pct);
      if (pct >= 1) {
        clear();
        onComplete();
        return;
      }
      frameRef.current = requestAnimationFrame(tick);
    },
    [durationMs, onComplete, clear]
  );

  const start = useCallback(() => {
    startRef.current = null;
    frameRef.current = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => clear, [clear]);

  return {
    progress,
    handlers: {
      onPointerDown: start,
      onPointerUp: clear,
      onPointerLeave: clear,
      onPointerCancel: clear,
    },
  };
}
