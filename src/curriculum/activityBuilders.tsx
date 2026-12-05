import type { ReactNode } from 'react';
import type { FlashCardItem } from '../components/activities/FlashCardActivity';
import type { FindItOption, FindItRound } from '../components/activities/FindItActivity';
import type { TraceItem } from '../types';
import { PRE_WRITING_STROKES, TRACE_NUMBERS } from '../data/tracingContent';
import { stripToneMarks } from '../data/vietnameseContent';
import { pickRandom, shuffle } from '../utils';
import type { ActivitySpec, PicWord, ToneId } from './types';

/**
 * Turns a curriculum ActivitySpec into input for one of the EXISTING engines. This is the only
 * place that knows about both the curriculum data and the engines.
 */
export type Runnable =
  | { kind: 'flash'; items: FlashCardItem[] }
  | { kind: 'findit'; rounds: FindItRound[] }
  | { kind: 'trace'; items: TraceItem[] };

const VI = 'vi-VN';
const EN = 'en-US';
const ROUNDS = 4;

// ─── Vietnamese helpers ──────────────────────────────────────────────────────────────────

/** How each letter is read aloud in Grade 1 class. */
export const VI_SOUND: Record<string, string> = {
  a: 'a', ă: 'á', â: 'ớ', b: 'bờ', c: 'cờ', d: 'dờ', đ: 'đờ', e: 'e', ê: 'ê', g: 'gờ', h: 'hờ', i: 'i', k: 'ca',
  l: 'lờ', m: 'mờ', n: 'nờ', o: 'o', ô: 'ô', ơ: 'ơ', p: 'pờ', q: 'quờ', r: 'rờ', s: 'sờ', t: 'tờ', u: 'u', ư: 'ư',
  v: 'vờ', x: 'xờ', y: 'i dài', ch: 'chờ', kh: 'khờ', gi: 'di', gh: 'gờ kép', nh: 'nhờ', ng: 'ngờ', ngh: 'ngờ kép',
  th: 'thờ', tr: 'trờ', ph: 'phờ', qu: 'quờ',
};

export const TONES: Record<ToneId, { name: string; mark: string; example: string }> = {
  huyen: { name: 'dấu huyền', mark: '̀', example: 'bà' },
  sac: { name: 'dấu sắc', mark: '́', example: 'cá' },
  hoi: { name: 'dấu hỏi', mark: '̉', example: 'cỏ' },
  nang: { name: 'dấu nặng', mark: '̣', example: 'bộ' },
  nga: { name: 'dấu ngã', mark: '̃', example: 'đỡ' },
};

const ALL_VI_LETTERS = Object.keys(VI_SOUND).filter((k) => k.length === 1);

function bigText(text: string, className = 'text-7xl'): ReactNode {
  return <span className={`font-heading font-bold text-stone-700 dark:text-stone-100 ${className}`}>{text}</span>;
}

/** Spreads `count` rounds over the targets (each target at least once when possible). */
function cycle<T>(targets: T[], count = ROUNDS): T[] {
  const order = shuffle(targets);
  return Array.from({ length: count }, (_, i) => order[i % order.length]);
}

function distinctOptions<T>(target: T, pool: T[], max = 4): T[] {
  return shuffle([target, ...pickRandom(pool.filter((p) => p !== target), max - 1)]);
}

function picWordRounds(words: PicWord[], lang: string, prompt: (w: PicWord) => string, speech: (w: PicWord) => string, showWord: boolean): FindItRound[] {
  return cycle(words).map((target, i) => ({
    id: `pw-${i}-${target.text}`,
    promptText: prompt(target),
    speechText: speech(target),
    speechLang: lang,
    options: distinctOptions(target, words).map((w, k) => ({ id: w.text, content: w.emoji, label: showWord ? w.text : `lựa chọn ${k + 1}` })),
    correctOptionId: target.text,
  }));
}

// ─── Maths helpers ───────────────────────────────────────────────────────────────────────

export const VI_NUMBER_WORDS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
const OBJECTS = [
  { emoji: '🍎', noun: 'quả táo' },
  { emoji: '🐟', noun: 'con cá' },
  { emoji: '🌸', noun: 'bông hoa' },
  { emoji: '🐥', noun: 'con gà con' },
  { emoji: '⭐', noun: 'ngôi sao' },
  { emoji: '🎈', noun: 'quả bóng bay' },
];

/** A group of n objects; n = 0 shows an empty dashed box (Grade 1 meaning of "0"). */
function group(n: number, emoji: string): ReactNode {
  return (
    <span className="inline-flex min-h-12 min-w-16 max-w-[9.5rem] flex-wrap items-center justify-center gap-0.5 rounded-xl border-2 border-dashed border-stone-300 p-1 text-2xl leading-none">
      {n === 0 ? <span className="sr-only">trống</span> : Array.from({ length: n }, (_, i) => <span key={i}>{emoji}</span>)}
    </span>
  );
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

function numberOptions(target: number, from: number, to: number): FindItOption[] {
  return distinctOptions(target, range(from, to)).map((n) => ({ id: String(n), content: bigText(String(n), 'text-5xl'), label: String(n) }));
}

// ─── Builder ─────────────────────────────────────────────────────────────────────────────

export function buildActivity(spec: ActivitySpec): Runnable {
  switch (spec.type) {
    case 'vi-letters': {
      const items: FlashCardItem[] = spec.letters.map((l) => ({
        id: `vi-letter-${l}`,
        content: bigText(`${l.charAt(0).toUpperCase()}${l.slice(1)} ${l}`),
        caption: `Chữ ${l}`,
        subCaption: `đọc là: ${VI_SOUND[l]}`,
        speechText: `${VI_SOUND[l]}.`,
        speechLang: VI,
      }));
      if (spec.tone) {
        const t = TONES[spec.tone];
        items.push({
          id: `vi-tone-${spec.tone}`,
          content: bigText(`◌${t.mark}`),
          caption: t.name.charAt(0).toUpperCase() + t.name.slice(1),
          subCaption: `ví dụ: ${t.example}`,
          speechText: `${t.name}. ${t.example}.`,
          speechLang: VI,
        });
      }
      return { kind: 'flash', items };
    }
    case 'vi-pick-letter': {
      const pool = spec.pool.length >= 4 ? spec.pool : [...spec.pool, ...ALL_VI_LETTERS];
      return {
        kind: 'findit',
        rounds: cycle(spec.targets).map((target, i) => ({
          id: `vi-pl-${i}-${target}`,
          promptText: `Chữ nào đọc là “${VI_SOUND[target]}”?`,
          speechText: `Chữ ${VI_SOUND[target]} ở đâu?`,
          speechLang: VI,
          options: distinctOptions(target, [...new Set(pool)]).map((l) => ({ id: l, content: bigText(l, 'text-5xl'), label: l })),
          correctOptionId: target,
        })),
      };
    }
    case 'vi-pick-syllable': {
      return {
        kind: 'findit',
        rounds: cycle(spec.syllables).map((target, i) => {
          // Prefer distractors with the same letters but another tone — that's the skill.
          const base = stripToneMarks(target);
          const sameBase = spec.syllables.filter((s) => s !== target && stripToneMarks(s) === base);
          const others = spec.syllables.filter((s) => s !== target && stripToneMarks(s) !== base);
          const distractors = [...shuffle(sameBase), ...shuffle(others)].slice(0, 3);
          return {
            id: `vi-ps-${i}-${target}`,
            promptText: 'Nghe và chọn tiếng đúng 👂',
            speechText: `${target}.`,
            speechLang: VI,
            options: shuffle([target, ...distractors]).map((s) => ({ id: s, content: bigText(s, 'text-4xl'), label: `tiếng ${s}` })),
            correctOptionId: target,
          };
        }),
      };
    }
    case 'vi-words':
      return {
        kind: 'flash',
        items: spec.words.map((w) => ({ id: `vi-w-${w.text}`, content: w.emoji, caption: w.text, speechText: w.text, speechLang: VI })),
      };
    case 'vi-word-picture':
      return { kind: 'findit', rounds: picWordRounds(spec.words, VI, (w) => `Đọc và tìm hình: “${w.text}”`, (w) => w.text, true) };

    case 'math-numbers': {
      const obj = OBJECTS[0];
      return {
        kind: 'flash',
        items: range(spec.from, spec.to).map((n) => ({
          id: `ma-n-${n}`,
          content: (
            <span className="flex flex-col items-center gap-2">
              {bigText(String(n), 'text-7xl')}
              {group(n, obj.emoji)}
            </span>
          ),
          caption: `Số ${n}`,
          subCaption: `đọc là: ${VI_NUMBER_WORDS[n]}`,
          speechText: `Số ${VI_NUMBER_WORDS[n]}.`,
          speechLang: VI,
        })),
      };
    }
    case 'math-count':
      return {
        kind: 'findit',
        rounds: cycle(range(spec.from, spec.to)).map((n, i) => {
          const obj = OBJECTS[i % OBJECTS.length];
          return {
            id: `ma-c-${i}-${n}`,
            promptText: `Có mấy ${obj.noun}?`,
            speechText: `Có mấy ${obj.noun}?`,
            speechLang: VI,
            promptVisual: group(n, obj.emoji),
            options: numberOptions(n, spec.from, spec.to),
            correctOptionId: String(n),
          };
        }),
      };
    case 'math-find-group':
      return {
        kind: 'findit',
        rounds: cycle(range(spec.from, spec.to)).map((n, i) => {
          const obj = OBJECTS[(i + 2) % OBJECTS.length];
          return {
            id: `ma-g-${i}-${n}`,
            promptText: `Nhóm nào có ${n} ${obj.noun}?`,
            speechText: `Nhóm nào có ${VI_NUMBER_WORDS[n]} ${obj.noun}?`,
            speechLang: VI,
            options: distinctOptions(n, range(spec.from, spec.to), 3).map((k) => ({ id: String(k), content: group(k, obj.emoji), label: `nhóm ${k}` })),
            correctOptionId: String(n),
          };
        }),
      };
    case 'math-order':
      return {
        kind: 'findit',
        rounds: Array.from({ length: ROUNDS }, (_, i) => {
          const after = i % 2 === 0;
          const n = after
            ? spec.from + Math.floor(Math.random() * (spec.to - spec.from))
            : spec.from + 1 + Math.floor(Math.random() * (spec.to - spec.from));
          const answer = after ? n + 1 : n - 1;
          const text = `Số nào đứng ngay ${after ? 'sau' : 'trước'} số ${n}?`;
          return {
            id: `ma-o-${i}-${n}`,
            promptText: text,
            speechText: text.replace(String(n), VI_NUMBER_WORDS[n]),
            speechLang: VI,
            options: numberOptions(answer, spec.from, spec.to),
            correctOptionId: String(answer),
          };
        }),
      };
    case 'math-more-less':
      return {
        kind: 'findit',
        rounds: Array.from({ length: ROUNDS }, (_, i) => {
          const obj = OBJECTS[(i + 1) % OBJECTS.length];
          if (spec.withEqual && i % 2 === 1) {
            const equal = Math.random() < 0.5;
            const a = 1 + Math.floor(Math.random() * spec.max);
            let b = a;
            if (!equal) b = a === spec.max ? a - 1 : a + 1;
            return {
              id: `ma-eq-${i}`,
              promptText: 'Hai nhóm có bằng nhau không?',
              speechText: 'Hai nhóm có bằng nhau không?',
              speechLang: VI,
              promptVisual: (
                <span className="flex items-center gap-3">
                  {group(a, obj.emoji)}
                  {group(b, obj.emoji)}
                </span>
              ),
              options: [
                { id: 'equal', content: bigText('=', 'text-4xl'), label: 'Bằng nhau' },
                { id: 'notEqual', content: bigText('≠', 'text-4xl'), label: 'Không bằng nhau' },
              ],
              correctOptionId: a === b ? 'equal' : 'notEqual',
            };
          }
          const a = 1 + Math.floor(Math.random() * (spec.max - 1));
          const b = a + 1 + Math.floor(Math.random() * (spec.max - a));
          const more = Math.random() < 0.5;
          const [left, right] = shuffle([a, b]);
          const text = `Nhóm nào ${more ? 'nhiều hơn' : 'ít hơn'}?`;
          return {
            id: `ma-ml-${i}`,
            promptText: text,
            speechText: text,
            speechLang: VI,
            options: [
              { id: 'L', content: group(left, obj.emoji), label: `nhóm ${left}` },
              { id: 'R', content: group(right, obj.emoji), label: `nhóm ${right}` },
            ],
            correctOptionId: (more ? left > right : left < right) ? 'L' : 'R',
          };
        }),
      };
    case 'math-compare':
      return {
        kind: 'findit',
        rounds: Array.from({ length: ROUNDS }, (_, i) => {
          const [a, b] = pickRandom(range(0, spec.max), 2);
          const bigger = i % 2 === 0;
          const answer = bigger ? Math.max(a, b) : Math.min(a, b);
          const text = `Số nào ${bigger ? 'lớn hơn' : 'bé hơn'}?`;
          return {
            id: `ma-cp-${i}`,
            promptText: text,
            speechText: `${text} ${VI_NUMBER_WORDS[a]} hay ${VI_NUMBER_WORDS[b]}?`,
            speechLang: VI,
            options: [a, b].map((n) => ({ id: String(n), content: bigText(String(n), 'text-5xl'), label: String(n) })),
            correctOptionId: String(answer),
          };
        }),
      };
    case 'math-sign':
      return {
        kind: 'findit',
        rounds: Array.from({ length: ROUNDS }, (_, i) => {
          const a = Math.floor(Math.random() * (spec.max + 1));
          const b = i === 3 ? a : Math.floor(Math.random() * (spec.max + 1));
          const sign = a > b ? '>' : a < b ? '<' : '=';
          return {
            id: `ma-sg-${i}`,
            promptText: 'Chọn dấu đúng: >, < hay =',
            speechText: `Chọn dấu đúng giữa ${VI_NUMBER_WORDS[a]} và ${VI_NUMBER_WORDS[b]}.`,
            speechLang: VI,
            promptVisual: bigText(`${a} ▢ ${b}`, 'text-5xl'),
            options: ['>', '<', '='].map((s) => ({
              id: s,
              content: bigText(s, 'text-5xl'),
              label: s === '>' ? 'lớn hơn' : s === '<' ? 'bé hơn' : 'bằng',
            })),
            correctOptionId: sign,
          };
        }),
      };

    case 'trace': {
      const source = spec.set === 'strokes' ? PRE_WRITING_STROKES : TRACE_NUMBERS;
      return { kind: 'trace', items: spec.ids.map((id) => source.find((t) => t.id === id)).filter((t): t is TraceItem => !!t) };
    }

    case 'en-words':
      return {
        kind: 'flash',
        items: spec.words.map((w) => ({ id: `en-w-${w.text}`, content: w.emoji, caption: w.text, subCaption: w.vi, speechText: w.text, speechLang: EN })),
      };
    case 'en-listen-pick':
      // Listening: the word is spoken only, never shown, until the child answers.
      return { kind: 'findit', rounds: picWordRounds(spec.words, EN, () => 'Listen and choose · Nghe và chọn 👂', (w) => w.text, false) };
    case 'en-letter':
      return {
        kind: 'flash',
        items: [
          {
            id: `en-l-${spec.letter}`,
            content: bigText(`${spec.letter} ${spec.letter.toLowerCase()}`),
            caption: `Letter ${spec.letter}`,
            subCaption: `Chữ ${spec.letter}: ${spec.words.map((w) => w.text).join(', ')}`,
            speechText: `${spec.letter}. ${spec.words.map((w) => w.text).join('. ')}.`,
            speechLang: EN,
          },
          ...spec.words.map((w) => ({
            id: `en-lw-${w.text}`,
            content: w.emoji,
            caption: w.text,
            subCaption: w.vi,
            speechText: `${spec.letter}. ${w.text}.`,
            speechLang: EN,
          })),
        ],
      };
    case 'en-phrases':
      return {
        kind: 'flash',
        items: spec.phrases.map((p, i) => ({ id: `en-p-${i}`, content: p.emoji, caption: p.text, subCaption: p.vi, speechText: p.text, speechLang: EN })),
      };
  }
}

/** Child-facing name of an activity step. */
export function activityLabel(spec: ActivitySpec): string {
  switch (spec.type) {
    case 'vi-letters':
      return spec.tone ? 'Làm quen chữ và dấu thanh' : 'Làm quen chữ mới';
    case 'vi-pick-letter':
      return 'Nghe âm, tìm chữ';
    case 'vi-pick-syllable':
      return 'Nghe và chọn tiếng';
    case 'vi-words':
      return 'Đọc từ có hình';
    case 'vi-word-picture':
      return 'Đọc và tìm hình';
    case 'math-numbers':
      return 'Làm quen các số';
    case 'math-count':
      return 'Đếm và chọn số';
    case 'math-find-group':
      return 'Tìm nhóm đúng';
    case 'math-order':
      return 'Số đứng trước, đứng sau';
    case 'math-more-less':
      return spec.withEqual ? 'Nhiều hơn, ít hơn, bằng nhau' : 'Nhiều hơn, ít hơn';
    case 'math-compare':
      return 'Số lớn hơn, bé hơn';
    case 'math-sign':
      return 'Chọn dấu >, <, =';
    case 'trace':
      return spec.set === 'strokes' ? 'Tô các nét cơ bản' : 'Tô chữ số';
    case 'en-words':
      return 'Words · Từ mới';
    case 'en-listen-pick':
      return 'Listen and choose · Nghe và chọn';
    case 'en-letter':
      return 'Letter · Chữ cái';
    case 'en-phrases':
      return "Let's talk · Cùng nói";
  }
}
