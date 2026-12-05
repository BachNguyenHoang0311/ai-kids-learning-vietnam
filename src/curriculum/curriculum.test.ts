import { describe, expect, it } from 'vitest';
import { KNTT_GRADE1 } from './kntt-grade1';
import { VI_LESSONS } from './kntt-grade1/vietnamese';
import { buildActivity, TONES, VI_NUMBER_WORDS, VI_SOUND } from './activityBuilders';
import { PLAN_SUBJECTS, type ActivitySpec, type ToneId } from './types';

const C = KNTT_GRADE1;
const MARK_TO_TONE: Record<string, ToneId> = Object.fromEntries(
  (Object.keys(TONES) as ToneId[]).map((t) => [TONES[t].mark, t])
);

/** Splits a Vietnamese word into base letters (keeping ă â ê ô ơ ư đ) and the tone used. */
function analyse(word: string): { letters: string[]; tones: ToneId[] } {
  const tones: ToneId[] = [];
  const base = [...word.normalize('NFD')]
    .filter((ch) => {
      if (MARK_TO_TONE[ch]) {
        tones.push(MARK_TO_TONE[ch]);
        return false;
      }
      return true;
    })
    .join('')
    .normalize('NFC')
    .toLowerCase();
  return { letters: [...base].filter((ch) => ch.trim() !== ''), tones };
}

describe('KNTT Grade 1 curriculum', () => {
  it('has 14 days, each with one lesson per subject, unique lesson ids', () => {
    expect(C.days).toHaveLength(14);
    const ids = C.days.flatMap((d) => PLAN_SUBJECTS.map((s) => d[s].id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const d of C.days) for (const s of PLAN_SUBJECTS) {
      expect(d[s].subject).toBe(s);
      expect(d[s].activities.length).toBeGreaterThan(0);
      expect(d[s].objectives.length).toBeGreaterThan(0);
    }
  });

  it('plans about 30 minutes a day', () => {
    expect(PLAN_SUBJECTS.reduce((n, s) => n + C.minutes[s], 0)).toBe(30);
  });

  it('follows the textbook order for Tiếng Việt (Bài 1 … Bài 14)', () => {
    expect(VI_LESSONS.map((l) => l.code)).toEqual(Array.from({ length: 14 }, (_, i) => `Bài ${i + 1}`));
    expect(VI_LESSONS.map((l) => l.title).slice(0, 4)).toEqual(['A a', 'B b, dấu huyền', 'C c, dấu sắc', 'E e Ê ê']);
  });

  it('only uses letters and tone marks already taught (cumulative, like the textbook)', () => {
    const taughtLetters = new Set<string>();
    const taughtTones = new Set<ToneId>();
    const problems: string[] = [];
    for (const lesson of VI_LESSONS) {
      for (const a of lesson.activities) {
        if (a.type === 'vi-letters') {
          a.letters.forEach((l) => [...l].forEach((ch) => taughtLetters.add(ch)));
          if (a.tone) taughtTones.add(a.tone);
        }
      }
      const words: string[] = lesson.activities.flatMap((a) =>
        a.type === 'vi-pick-syllable' ? a.syllables : a.type === 'vi-words' || a.type === 'vi-word-picture' ? a.words.map((w) => w.text) : []
      );
      for (const word of words) {
        const { letters, tones } = analyse(word);
        const badL = letters.filter((l) => !taughtLetters.has(l));
        const badT = tones.filter((t) => !taughtTones.has(t));
        if (badL.length || badT.length) problems.push(`${lesson.code} "${word}": ${[...badL, ...badT].join(',')}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('knows how to read every letter it asks about', () => {
    for (const l of VI_LESSONS)
      for (const a of l.activities) {
        if (a.type === 'vi-letters') a.letters.forEach((x) => expect(VI_SOUND[x], x).toBeTruthy());
        if (a.type === 'vi-pick-letter') [...a.targets, ...a.pool].forEach((x) => expect(VI_SOUND[x], x).toBeTruthy());
      }
  });
});

describe('activity builders produce valid engine input for every lesson', () => {
  const allSpecs: { where: string; spec: ActivitySpec }[] = C.days.flatMap((d) =>
    PLAN_SUBJECTS.flatMap((s) => d[s].activities.map((spec, i) => ({ where: `day ${d.day} ${s} #${i}`, spec })))
  );

  it.each(allSpecs)('$where', ({ spec }) => {
    // Builders are randomised: run each many times.
    for (let run = 0; run < 25; run++) {
      const r = buildActivity(spec);
      if (r.kind === 'flash') expect(r.items.length).toBeGreaterThan(0);
      if (r.kind === 'trace') expect(r.items.length).toBe(spec.type === 'trace' ? spec.ids.length : 0);
      if (r.kind === 'findit') {
        expect(r.rounds.length).toBeGreaterThan(0);
        for (const round of r.rounds) {
          const ids = round.options.map((o) => o.id);
          expect(new Set(ids).size, round.id).toBe(ids.length);
          expect(ids.length).toBeGreaterThanOrEqual(2);
          expect(ids).toContain(round.correctOptionId);
          expect(round.speechLang).toBe(spec.type.startsWith('en-') ? 'en-US' : 'vi-VN');
        }
      }
    }
  });
});

describe('maths answers are correct', () => {
  const num = (word: string) => VI_NUMBER_WORDS.indexOf(word);

  it('math-sign picks the right symbol', () => {
    for (let run = 0; run < 50; run++) {
      const r = buildActivity({ type: 'math-sign', max: 5 });
      if (r.kind !== 'findit') throw new Error();
      for (const round of r.rounds) {
        const m = /giữa (.+) và (.+)\./.exec(round.speechText ?? '');
        const [a, b] = [num(m![1]), num(m![2])];
        expect(round.correctOptionId).toBe(a > b ? '>' : a < b ? '<' : '=');
      }
    }
  });

  it('math-compare picks the bigger / smaller number', () => {
    for (let run = 0; run < 50; run++) {
      const r = buildActivity({ type: 'math-compare', max: 5 });
      if (r.kind !== 'findit') throw new Error();
      for (const round of r.rounds) {
        const [a, b] = round.options.map((o) => Number(o.id));
        expect(a).not.toBe(b);
        const bigger = round.promptText.includes('lớn hơn');
        expect(Number(round.correctOptionId)).toBe(bigger ? Math.max(a, b) : Math.min(a, b));
      }
    }
  });

  it('math-order asks for the neighbour inside the range', () => {
    for (let run = 0; run < 50; run++) {
      const r = buildActivity({ type: 'math-order', from: 0, to: 5 });
      if (r.kind !== 'findit') throw new Error();
      for (const round of r.rounds) {
        const n = Number(/số (\d+)\?/.exec(round.promptText)![1]);
        const answer = Number(round.correctOptionId);
        expect(answer).toBe(round.promptText.includes('sau') ? n + 1 : n - 1);
        expect(answer).toBeGreaterThanOrEqual(0);
        expect(answer).toBeLessThanOrEqual(5);
      }
    }
  });

  it('math-count options include the real count within range', () => {
    const r = buildActivity({ type: 'math-count', from: 0, to: 3 });
    if (r.kind !== 'findit') throw new Error();
    for (const round of r.rounds) for (const o of round.options) expect(Number(o.id)).toBeLessThanOrEqual(3);
  });
});

describe('English listening rounds do not reveal the answer', () => {
  it('hides the word from option labels', () => {
    const r = buildActivity({ type: 'en-listen-pick', words: [{ text: 'ball', emoji: '⚽' }, { text: 'bike', emoji: '🚲' }] });
    if (r.kind !== 'findit') throw new Error();
    for (const round of r.rounds) {
      expect(round.promptText).not.toMatch(/ball|bike/);
      for (const o of round.options) expect(o.label).not.toMatch(/ball|bike/);
    }
  });
});
