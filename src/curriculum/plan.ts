import type { Curriculum, DayPlan, Lesson, PlanSubject } from './types';
import { PLAN_SUBJECTS } from './types';

/**
 * Daily-plan progress, stored in localStorage. Pure functions only (unit-tested); the React
 * hook in DailyPlanContext just persists the result.
 *
 * Rules (rule-based, no AI):
 *  - The child works through one plan day at a time, in order (day 1, 2, 3 …).
 *  - A day is done when every activity of its three lessons is done.
 *  - The next day opens automatically on a LATER calendar date, so the default is one plan
 *    day (~30 min) per real day. A parent can open the next day early in Parent Zone.
 *  - Days the child skipped on the calendar are not lost: the plan simply continues.
 */
export interface PlanState {
  curriculumId: string;
  /** The plan day currently shown as "today". */
  day: number;
  /** Completed activities: key = `${day}:${subject}:${index}`. */
  done: Record<string, true>;
  /** Local date (yyyy-mm-dd) each day was finished. */
  dayDoneOn: Record<number, string>;
}

export function initialPlanState(curriculumId: string): PlanState {
  return { curriculumId, day: 1, done: {}, dayDoneOn: {} };
}

export function activityKey(day: number, subject: PlanSubject, index: number): string {
  return `${day}:${subject}:${index}`;
}

export function localDate(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function getDay(curriculum: Curriculum, day: number): DayPlan {
  return curriculum.days[Math.min(Math.max(day, 1), curriculum.days.length) - 1];
}

export function lessonDoneCount(state: PlanState, day: number, lesson: Lesson): number {
  return lesson.activities.filter((_, i) => state.done[activityKey(day, lesson.subject, i)]).length;
}

export function isLessonDone(state: PlanState, day: number, lesson: Lesson): boolean {
  return lessonDoneCount(state, day, lesson) === lesson.activities.length;
}

export function isDayDone(state: PlanState, curriculum: Curriculum, day: number): boolean {
  const plan = getDay(curriculum, day);
  return PLAN_SUBJECTS.every((s) => isLessonDone(state, day, plan[s]));
}

/** Marks one activity done, and stamps the day as finished when it was the last one. */
export function markActivityDone(
  state: PlanState,
  curriculum: Curriculum,
  day: number,
  subject: PlanSubject,
  index: number,
  today: string = localDate()
): PlanState {
  const next: PlanState = { ...state, done: { ...state.done, [activityKey(day, subject, index)]: true } };
  if (!next.dayDoneOn[day] && isDayDone(next, curriculum, day)) {
    next.dayDoneOn = { ...next.dayDoneOn, [day]: today };
  }
  return next;
}

/** Opens the next plan day if the current one was finished on an earlier calendar date. */
export function advanceIfNewDay(state: PlanState, curriculum: Curriculum, today: string = localDate()): PlanState {
  const finishedOn = state.dayDoneOn[state.day];
  if (finishedOn && finishedOn < today && state.day < curriculum.days.length) {
    return { ...state, day: state.day + 1 };
  }
  return state;
}

/** Parent action: open the next day now (even if today's is unfinished). */
export function unlockNextDay(state: PlanState, curriculum: Curriculum): PlanState {
  return state.day < curriculum.days.length ? { ...state, day: state.day + 1 } : state;
}

/** Defensive read of whatever localStorage held (old/garbled saves, another curriculum). */
export function normalizePlanState(raw: unknown, curriculum: Curriculum): PlanState {
  const s = raw as Partial<PlanState> | null;
  if (!s || typeof s !== 'object' || s.curriculumId !== curriculum.id) return initialPlanState(curriculum.id);
  const day = typeof s.day === 'number' && s.day >= 1 ? Math.min(Math.floor(s.day), curriculum.days.length) : 1;
  return {
    curriculumId: curriculum.id,
    day,
    done: s.done && typeof s.done === 'object' ? s.done : {},
    dayDoneOn: s.dayDoneOn && typeof s.dayDoneOn === 'object' ? s.dayDoneOn : {},
  };
}
