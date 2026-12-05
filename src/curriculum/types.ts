/**
 * Curriculum layer — independent of the game engines.
 *
 * A curriculum (one textbook series for one grade) is pure data: days → lessons → activity
 * specs. `activityBuilders.ts` turns each spec into input for an existing engine
 * (FlashCard / FindIt / Tracing). Adding another textbook series = adding another data folder
 * and registering it in `curriculum/index.ts`; no engine or UI change.
 */

export type PlanSubject = 'vietnamese' | 'maths' | 'english';

/** Vietnamese tone marks in the order Grade 1 introduces them. */
export type ToneId = 'huyen' | 'sac' | 'hoi' | 'nang' | 'nga';

/** A picture word. `text` is what is shown and spoken. */
export interface PicWord {
  text: string;
  emoji: string;
  /** Vietnamese meaning — only for English words. */
  vi?: string;
}

export type ActivitySpec =
  // ── Tiếng Việt ──
  | { type: 'vi-letters'; letters: string[]; tone?: ToneId } // meet new letters / tone (flashcards)
  | { type: 'vi-pick-letter'; targets: string[]; pool: string[] } // hear a letter sound → tap it
  | { type: 'vi-pick-syllable'; syllables: string[] } // hear a syllable (tiếng) → tap it
  | { type: 'vi-words'; words: PicWord[] } // read words with pictures (flashcards)
  | { type: 'vi-word-picture'; words: PicWord[] } // hear a word → tap its picture
  // ── Toán ──
  | { type: 'math-numbers'; from: number; to: number } // meet numbers (flashcards with dots)
  | { type: 'math-count'; from: number; to: number } // count objects → tap the number
  | { type: 'math-find-group'; from: number; to: number } // hear a number → tap the group
  | { type: 'math-order'; from: number; to: number } // number just before / after
  | { type: 'math-more-less'; max: number; withEqual?: boolean } // more / fewer / equal
  | { type: 'math-compare'; max: number } // which number is bigger / smaller
  | { type: 'math-sign'; max: number } // choose >, <, =
  // ── Shared ──
  | { type: 'trace'; set: 'strokes' | 'numbers'; ids: string[] }
  // ── Tiếng Anh ──
  | { type: 'en-words'; words: PicWord[] } // vocabulary (flashcards)
  | { type: 'en-listen-pick'; words: PicWord[] } // hear a word → tap its picture
  | { type: 'en-letter'; letter: string; words: PicWord[] } // letter + sound + words
  | { type: 'en-phrases'; phrases: { text: string; vi: string; emoji: string }[] };

export interface Lesson {
  id: string;
  subject: PlanSubject;
  /** Position in the textbook, e.g. "Bài 3" or "Unit 1". */
  code: string;
  title: string;
  /** Learning outcomes (yêu cầu cần đạt), paraphrased — shown to parents. */
  objectives: string[];
  activities: ActivitySpec[];
}

export interface DayPlan {
  day: number;
  vietnamese: Lesson;
  maths: Lesson;
  english: Lesson;
}

export interface Curriculum {
  id: string;
  name: string;
  grade: number;
  /** Which textbooks / programme the sequence follows, shown to parents. */
  sources: { subject: PlanSubject; text: string }[];
  /**
   * 'draft' = written with AI assistance and not yet checked by a teacher. Shown in Parent Zone
   * until a qualified reviewer approves the content (project rule: AI content must be reviewed).
   */
  reviewStatus: 'draft' | 'reviewed';
  /** Target minutes per subject in the daily 30-minute plan. */
  minutes: Record<PlanSubject, number>;
  days: DayPlan[];
}

export const PLAN_SUBJECTS: PlanSubject[] = ['vietnamese', 'maths', 'english'];
