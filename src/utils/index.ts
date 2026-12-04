import type { GardenStage } from '../types';
import { GARDEN_STAGES } from '../data/constants';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export function getTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function getTimeBasedGreeting(name: string, date: Date = new Date()): { text: string; emoji: string } {
  const timeOfDay = getTimeOfDay(date);
  const byTime: Record<TimeOfDay, { text: string; emoji: string }> = {
    morning: { text: `Chào buổi sáng, ${name}!`, emoji: '☀️' },
    afternoon: { text: `Chào buổi chiều, ${name}!`, emoji: '🌤️' },
    evening: { text: `Chào buổi tối, ${name}!`, emoji: '🌅' },
    night: { text: `Chúc ${name} ngủ ngon!`, emoji: '🌙' },
  };
  return byTime[timeOfDay];
}

/** Formats age in Vietnamese ("6 tuổi"); half-years under age 2. Empty when no birthday is set. */
export function computeAgeLabel(birthdayIso: string, now: Date = new Date()): string {
  if (!birthdayIso) return '';
  const birth = new Date(birthdayIso);
  if (Number.isNaN(birth.getTime())) return '';

  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  months = Math.max(0, months);

  if (months < 24) {
    const years = Math.round((months / 12) * 2) / 2;
    return `${years} tuổi`;
  }
  const years = Math.floor(months / 12);
  return `${years} tuổi`;
}

export function getGardenStage(stars: number): GardenStage {
  let current: GardenStage = 'seed';
  for (const s of GARDEN_STAGES) {
    if (stars >= s.minStars) current = s.stage;
  }
  return current;
}

export function getNextGardenStage(stars: number) {
  return GARDEN_STAGES.find((s) => s.minStars > stars);
}

export function randomPhrase(list: readonly string[]): string {
  if (list.length === 0) return '';
  return list[Math.floor(Math.random() * list.length)];
}

/** Fisher-Yates shuffle — returns a new array, does not mutate the input. */
export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Shuffles then takes the first `count` items (or fewer, if the pool is smaller). */
export function pickRandom<T>(items: readonly T[], count: number): T[] {
  return shuffle(items).slice(0, Math.max(0, Math.min(count, items.length)));
}
