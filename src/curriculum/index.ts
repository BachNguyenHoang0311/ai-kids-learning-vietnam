import type { Curriculum } from './types';
import { KNTT_GRADE1 } from './kntt-grade1';

/**
 * Registry of available curricula. To add another textbook series (Cánh diều, Chân trời sáng
 * tạo…): add a data folder like `kntt-grade1/`, register it here, and build with
 * `VITE_CURRICULUM=<id>`. The engines and screens need no change.
 */
export const CURRICULA: Record<string, Curriculum> = {
  [KNTT_GRADE1.id]: KNTT_GRADE1,
};

export const DEFAULT_CURRICULUM_ID = KNTT_GRADE1.id;

export function getActiveCurriculum(): Curriculum {
  const id = import.meta.env.VITE_CURRICULUM as string | undefined;
  return (id && CURRICULA[id]) || CURRICULA[DEFAULT_CURRICULUM_ID];
}

export * from './types';
