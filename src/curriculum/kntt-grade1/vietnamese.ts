import type { Lesson, PicWord, ToneId } from '../types';

/**
 * Tiếng Việt 1 — sequence of the "Kết nối tri thức với cuộc sống" textbook (Tập 1, phần âm chữ):
 *   Bài 1 A a · Bài 2 B b, dấu huyền · Bài 3 C c, dấu sắc · Bài 4 E e Ê ê · Bài 5 Ôn tập ·
 *   Bài 6 O o, dấu hỏi · Bài 7 Ô ô, dấu nặng · Bài 8 D d Đ đ · Bài 9 Ơ ơ, dấu ngã · Bài 10 Ôn tập ·
 *   Bài 11 I i K k · Bài 12 H h L l · Bài 13 U u Ư ư · Bài 14 Ch ch Kh kh.
 *
 * Only the ORDER follows the textbook. Every syllable, word and picture below was written for
 * this app (not copied from the book). Rule enforced by curriculum.test.ts: a lesson only uses
 * letters and tone marks taught in that lesson or earlier — the same rule the textbook follows.
 */

const w = (text: string, emoji: string): PicWord => ({ text, emoji });

function letters(code: string, title: string, objectives: string[], opts: {
  newLetters: string[];
  tone?: ToneId;
  pool: string[];
  syllables: string[];
  words: PicWord[];
}): Omit<Lesson, 'id'> {
  return {
    subject: 'vietnamese',
    code,
    title,
    objectives,
    activities: [
      { type: 'vi-letters', letters: opts.newLetters, tone: opts.tone },
      { type: 'vi-pick-letter', targets: opts.newLetters, pool: opts.pool },
      ...(opts.syllables.length >= 2 ? [{ type: 'vi-pick-syllable' as const, syllables: opts.syllables }] : []),
      ...(opts.words.length > 0 ? [{ type: 'vi-words' as const, words: opts.words }] : []),
      ...(opts.words.length >= 2 ? [{ type: 'vi-word-picture' as const, words: opts.words }] : []),
    ],
  };
}

const STD = (letter: string, extra?: string) => [
  `Nhận biết và đọc đúng âm ${letter}${extra ? `, ${extra}` : ''}.`,
  `Đọc đúng các tiếng, từ có ${letter}${extra ? ` và ${extra}` : ''}.`,
  'Nhìn tranh, nói đúng tên sự vật.',
];

const BASE_LESSONS: Lesson[] = [
  {
    id: 'vi-b01',
    ...letters('Bài 1', 'A a', ['Nhận biết và đọc đúng âm a.', 'Tô các nét cơ bản (chuẩn bị viết chữ).'], {
      newLetters: ['a'],
      pool: ['a', 'o', 'e', 'u'],
      syllables: [],
      words: [],
    }),
  },
  {
    id: 'vi-b02',
    ...letters('Bài 2', 'B b, dấu huyền', STD('b', 'thanh huyền'), {
      newLetters: ['b'],
      tone: 'huyen',
      pool: ['a', 'b', 'd', 'h'],
      syllables: ['ba', 'bà'],
      words: [w('bà', '👵'), w('ba', '👨')],
    }),
  },
  {
    id: 'vi-b03',
    ...letters('Bài 3', 'C c, dấu sắc', STD('c', 'thanh sắc'), {
      newLetters: ['c'],
      tone: 'sac',
      pool: ['a', 'b', 'c', 'e'],
      syllables: ['ca', 'cà', 'cá', 'bá'],
      words: [w('cá', '🐟'), w('cà', '🍆'), w('bà', '👵')],
    }),
  },
  {
    id: 'vi-b04',
    ...letters('Bài 4', 'E e Ê ê', STD('e, ê'), {
      newLetters: ['e', 'ê'],
      pool: ['a', 'b', 'c', 'e', 'ê'],
      syllables: ['be', 'bè', 'bé', 'bê', 'bế', 'cà'],
      words: [w('bé', '👶'), w('bê', '🐮'), w('cá', '🐟')],
    }),
  },
  {
    id: 'vi-b05',
    subject: 'vietnamese',
    code: 'Bài 5',
    title: 'Ôn tập',
    objectives: ['Ôn các âm a, b, c, e, ê và thanh huyền, thanh sắc.', 'Đọc đúng các tiếng, từ đã học.'],
    activities: [
      { type: 'vi-pick-letter', targets: ['a', 'b', 'c', 'e', 'ê'], pool: ['a', 'b', 'c', 'e', 'ê'] },
      { type: 'vi-pick-syllable', syllables: ['ba', 'bà', 'bá', 'ca', 'cà', 'cá', 'bé', 'bê'] },
      { type: 'vi-word-picture', words: [w('bà', '👵'), w('cá', '🐟'), w('bé', '👶'), w('bê', '🐮'), w('cà', '🍆')] },
    ],
  },
  {
    id: 'vi-b06',
    ...letters('Bài 6', 'O o, dấu hỏi', STD('o', 'thanh hỏi'), {
      newLetters: ['o'],
      tone: 'hoi',
      pool: ['a', 'o', 'e', 'c'],
      syllables: ['bo', 'bò', 'bó', 'bỏ', 'co', 'có', 'cỏ'],
      words: [w('bò', '🐄'), w('cỏ', '🌿'), w('cá', '🐟')],
    }),
  },
  {
    id: 'vi-b07',
    ...letters('Bài 7', 'Ô ô, dấu nặng', STD('ô', 'thanh nặng'), {
      newLetters: ['ô'],
      tone: 'nang',
      pool: ['o', 'ô', 'e', 'ê'],
      syllables: ['cô', 'cổ', 'bố', 'bộ', 'cọ', 'bọ'],
      words: [w('cô', '👩‍🏫'), w('bố', '👨'), w('bò', '🐄')],
    }),
  },
  {
    id: 'vi-b08',
    ...letters('Bài 8', 'D d Đ đ', STD('d, đ'), {
      newLetters: ['d', 'đ'],
      pool: ['b', 'd', 'đ', 'c'],
      syllables: ['da', 'dê', 'dế', 'đá', 'đò', 'đỏ', 'đổ'],
      words: [w('dê', '🐐'), w('đá', '🪨'), w('đỏ', '🔴'), w('đò', '🛶'), w('dế', '🦗')],
    }),
  },
  {
    id: 'vi-b09',
    ...letters('Bài 9', 'Ơ ơ, dấu ngã', STD('ơ', 'thanh ngã'), {
      newLetters: ['ơ'],
      tone: 'nga',
      pool: ['o', 'ô', 'ơ', 'a'],
      syllables: ['bơ', 'bờ', 'cờ', 'cỡ', 'đỡ', 'dỡ'],
      words: [w('cờ', '🚩'), w('bơ', '🥑'), w('đỏ', '🔴')],
    }),
  },
  {
    id: 'vi-b10',
    subject: 'vietnamese',
    code: 'Bài 10',
    title: 'Ôn tập',
    objectives: ['Ôn các âm o, ô, ơ, d, đ và đủ 5 thanh: huyền, sắc, hỏi, nặng, ngã.', 'Đọc đúng các tiếng, từ đã học.'],
    activities: [
      { type: 'vi-pick-letter', targets: ['o', 'ô', 'ơ', 'd', 'đ'], pool: ['o', 'ô', 'ơ', 'd', 'đ', 'b', 'c'] },
      { type: 'vi-pick-syllable', syllables: ['bo', 'bò', 'bó', 'bỏ', 'bọ', 'bổ', 'cô', 'cờ', 'đỏ', 'dê'] },
      {
        type: 'vi-word-picture',
        words: [w('bò', '🐄'), w('cỏ', '🌿'), w('cô', '👩‍🏫'), w('dê', '🐐'), w('cờ', '🚩'), w('bơ', '🥑')],
      },
    ],
  },
  {
    id: 'vi-b11',
    ...letters('Bài 11', 'I i K k', STD('i, k'), {
      newLetters: ['i', 'k'],
      pool: ['i', 'k', 'h', 'l'],
      syllables: ['bi', 'bí', 'đi', 'kê', 'kế', 'kẻ', 'kì', 'dì'],
      words: [w('bi', '🔵'), w('bí', '🎃'), w('đi', '🚶')],
    }),
  },
  {
    id: 'vi-b12',
    ...letters('Bài 12', 'H h L l', STD('h, l'), {
      newLetters: ['h', 'l'],
      pool: ['h', 'l', 'k', 'b'],
      syllables: ['hè', 'hồ', 'hổ', 'lá', 'lê', 'lọ', 'le', 'ho'],
      words: [w('lá', '🍃'), w('lê', '🍐'), w('hổ', '🐯'), w('hồ', '🏞️'), w('lọ', '🏺')],
    }),
  },
  {
    id: 'vi-b13',
    ...letters('Bài 13', 'U u Ư ư', STD('u, ư'), {
      newLetters: ['u', 'ư'],
      pool: ['u', 'ư', 'o', 'ơ'],
      syllables: ['cú', 'củ', 'dù', 'đu', 'cư', 'cừ', 'dữ', 'hư'],
      words: [w('cú', '🦉'), w('dù', '☂️'), w('củ', '🥕')],
    }),
  },
  {
    id: 'vi-b14',
    ...letters('Bài 14', 'Ch ch Kh kh', STD('ch, kh'), {
      newLetters: ['ch', 'kh'],
      pool: ['ch', 'kh', 'c', 'k'],
      syllables: ['chó', 'chè', 'chợ', 'cha', 'khỉ', 'khế', 'kho', 'khô'],
      words: [w('chó', '🐶'), w('khỉ', '🐒'), w('chợ', '🏪'), w('chè', '🍧'), w('cha', '👨')],
    }),
  },
];

/** Basic strokes traced in the first lessons (the textbook starts with nét cơ bản). */
const STROKES: Record<string, string[]> = {
  'vi-b01': ['pw-horizontal', 'pw-vertical', 'pw-curve'],
  'vi-b02': ['pw-diagonal', 'pw-loop'],
  'vi-b03': ['pw-curve', 'pw-wave'],
};

export const VI_LESSONS: Lesson[] = BASE_LESSONS.map((l) =>
  STROKES[l.id] ? { ...l, activities: [...l.activities, { type: 'trace', set: 'strokes', ids: STROKES[l.id] }] } : l
);

/** Letters in the order the textbook introduces them (used by the "only taught letters" check). */
export const VI_LETTER_ORDER: { lessonId: string; letters: string[]; tone?: ToneId }[] = VI_LESSONS.map((l) => {
  const first = l.activities[0];
  return first.type === 'vi-letters'
    ? { lessonId: l.id, letters: first.letters, tone: first.tone }
    : { lessonId: l.id, letters: [] };
});
