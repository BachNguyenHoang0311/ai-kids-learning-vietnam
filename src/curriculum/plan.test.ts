import { describe, expect, it } from 'vitest';
import { KNTT_GRADE1 } from './kntt-grade1';
import {
  advanceIfNewDay,
  initialPlanState,
  isDayDone,
  markActivityDone,
  normalizePlanState,
  unlockNextDay,
  type PlanState,
} from './plan';
import { PLAN_SUBJECTS } from './types';

const C = KNTT_GRADE1;

function finishDay(state: PlanState, day: number, date: string): PlanState {
  let s = state;
  for (const subject of PLAN_SUBJECTS)
    C.days[day - 1][subject].activities.forEach((_, i) => (s = markActivityDone(s, C, day, subject, i, date)));
  return s;
}

describe('daily plan rules', () => {
  it('a day is done only when all three lessons are done, and is stamped with the date', () => {
    let s = initialPlanState(C.id);
    s = markActivityDone(s, C, 1, 'vietnamese', 0, '2026-12-05');
    expect(isDayDone(s, C, 1)).toBe(false);
    expect(s.dayDoneOn[1]).toBeUndefined();
    s = finishDay(s, 1, '2026-12-05');
    expect(isDayDone(s, C, 1)).toBe(true);
    expect(s.dayDoneOn[1]).toBe('2026-12-05');
  });

  it('opens the next day on a later calendar date, not the same day', () => {
    const s = finishDay(initialPlanState(C.id), 1, '2026-12-05');
    expect(advanceIfNewDay(s, C, '2026-12-05').day).toBe(1);
    expect(advanceIfNewDay(s, C, '2026-12-06').day).toBe(2);
    expect(advanceIfNewDay(s, C, '2026-12-20').day).toBe(2); // skipped days are not lost
  });

  it('does not advance an unfinished day', () => {
    expect(advanceIfNewDay(initialPlanState(C.id), C, '2027-01-01').day).toBe(1);
  });

  it('never goes past the last day', () => {
    const last: PlanState = { ...initialPlanState(C.id), day: 14 };
    const done = finishDay(last, 14, '2026-12-05');
    expect(advanceIfNewDay(done, C, '2026-12-30').day).toBe(14);
    expect(unlockNextDay(last, C).day).toBe(14);
  });

  it('lets a parent open the next day early', () => {
    expect(unlockNextDay(initialPlanState(C.id), C).day).toBe(2);
  });

  it('recovers from garbage or another curriculum', () => {
    expect(normalizePlanState(null, C)).toEqual(initialPlanState(C.id));
    expect(normalizePlanState({ curriculumId: 'other', day: 5 }, C).day).toBe(1);
    expect(normalizePlanState({ curriculumId: C.id, day: 99 }, C).day).toBe(14);
    expect(normalizePlanState({ curriculumId: C.id, day: 3, done: 'x' }, C).done).toEqual({});
  });
});
