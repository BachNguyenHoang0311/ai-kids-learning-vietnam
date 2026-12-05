import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks';
import { STORAGE_KEYS } from '../data/constants';
import { getActiveCurriculum, type Curriculum, type DayPlan, type PlanSubject } from '../curriculum';
import {
  advanceIfNewDay,
  getDay,
  initialPlanState,
  markActivityDone,
  normalizePlanState,
  unlockNextDay,
  type PlanState,
} from '../curriculum/plan';

interface DailyPlanContextValue {
  curriculum: Curriculum;
  state: PlanState;
  today: DayPlan;
  markDone: (day: number, subject: PlanSubject, index: number) => void;
  /** Parent Zone: open the next day early. */
  openNextDay: () => void;
  /** Parent Zone: start the plan again from day 1. */
  resetPlan: () => void;
}

const DailyPlanReactContext = createContext<DailyPlanContextValue | null>(null);

/** Persists the daily-plan progress; all rules live in curriculum/plan.ts (unit-tested). */
export function DailyPlanProvider({ children }: { children: ReactNode }) {
  const curriculum = useMemo(() => getActiveCurriculum(), []);
  const [raw, setRaw] = useLocalStorage<PlanState>(STORAGE_KEYS.plan, initialPlanState(curriculum.id));
  const state = advanceIfNewDay(normalizePlanState(raw, curriculum), curriculum);

  // Persist an automatic "new calendar day" advance so every screen agrees on today's lesson.
  useEffect(() => {
    if (raw?.day !== state.day || raw?.curriculumId !== state.curriculumId) setRaw(state);
  }, [raw, state, setRaw]);

  const update = (fn: (s: PlanState) => PlanState) => setRaw((prev) => fn(advanceIfNewDay(normalizePlanState(prev, curriculum), curriculum)));

  const value: DailyPlanContextValue = {
    curriculum,
    state,
    today: getDay(curriculum, state.day),
    markDone: (day, subject, index) => update((s) => markActivityDone(s, curriculum, day, subject, index)),
    openNextDay: () => update((s) => unlockNextDay(s, curriculum)),
    resetPlan: () => setRaw(initialPlanState(curriculum.id)),
  };

  return <DailyPlanReactContext.Provider value={value}>{children}</DailyPlanReactContext.Provider>;
}

export function useDailyPlan(): DailyPlanContextValue {
  const ctx = useContext(DailyPlanReactContext);
  if (!ctx) throw new Error('useDailyPlan must be used within DailyPlanProvider');
  return ctx;
}
