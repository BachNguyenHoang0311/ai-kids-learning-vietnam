export interface SameDifferentRound {
  id: string;
  items: string[];
  /** Index of the item that doesn't belong. */
  oddIndex: number;
}

export const SAME_DIFFERENT_ROUNDS: SameDifferentRound[] = [
  { id: 'sd-1', items: ['🐶', '🐶', '🐱'], oddIndex: 2 },
  { id: 'sd-2', items: ['🍎', '🍌', '🍎'], oddIndex: 1 },
  { id: 'sd-3', items: ['⭐', '⭐', '⭐', '🌙'], oddIndex: 3 },
  { id: 'sd-4', items: ['🚗', '🚗', '🚌'], oddIndex: 2 },
];

export interface SequenceRound {
  id: string;
  sequence: string[];
  correctNext: string;
  /** Candidate answers, including correctNext. */
  optionPool: string[];
}

export const SEQUENCE_ROUNDS: SequenceRound[] = [
  { id: 'sq-1', sequence: ['🍎', '🍌', '🍎', '🍌'], correctNext: '🍎', optionPool: ['🍎', '🍌', '🍇'] },
  { id: 'sq-2', sequence: ['⭐', '⭐', '🌙', '⭐', '⭐'], correctNext: '🌙', optionPool: ['🌙', '⭐', '☀️'] },
  { id: 'sq-3', sequence: ['🔴', '🔵', '🔴', '🔵'], correctNext: '🔴', optionPool: ['🔴', '🔵', '🟢'] },
];

/** Pool for "find the identical object" rounds — one target shown, its twin hidden among distractors. */
export const OBJECT_MATCH_POOL: string[] = ['🐶', '🍎', '🚗', '⭐', '🐱', '🎈', '🌸', '🐟'];

export interface VisualSequenceRound {
  id: string;
  sequence: string[];
  correctNext: string;
  optionPool: string[];
}

/** First → Next → Last growth-style sequences. */
export const VISUAL_SEQUENCES: VisualSequenceRound[] = [
  { id: 'vs-1', sequence: ['🌱', '🌿'], correctNext: '🌸', optionPool: ['🌸', '🌳', '🚗'] },
  { id: 'vs-2', sequence: ['🥚', '🐣'], correctNext: '🐥', optionPool: ['🐥', '🐘', '⭐'] },
];

/** Pool for the memory pairs game — the activity picks a few and duplicates each into a pair. */
export const MEMORY_POOL: string[] = ['🐶', '🐱', '🐰', '🦁', '🐸', '🐘'];
