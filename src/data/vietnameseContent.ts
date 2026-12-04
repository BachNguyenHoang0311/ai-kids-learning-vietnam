import type { LetterCard, VocabCategory } from '../types';

/**
 * Vietnamese alphabet (29 letters) for Grade 1. The letter set itself is universal; the
 * example words are original, everyday words chosen for 6–7 year olds — not copied from any
 * textbook. Book-specific lesson order (Kết nối tri thức, etc.) belongs to the curriculum
 * layer added in Phase 2, not here.
 *
 * `sound` is how the letter is read aloud in class ("bờ", "cờ"...), which is also what the
 * text-to-speech voice says.
 */
function vi(character: string, sound: string, word: string, emoji: string): LetterCard {
  return {
    id: `vi-${character}`,
    character: character.toUpperCase(),
    secondary: character,
    word,
    emoji,
    sound,
    speechText: `${sound}. ${word}.`,
    speechLang: 'vi-VN',
  };
}

export const VIETNAMESE_ALPHABET: LetterCard[] = [
  vi('a', 'a', 'áo', '👕'),
  vi('ă', 'á', 'ăn', '🍚'),
  vi('â', 'ớ', 'ấm', '🫖'),
  vi('b', 'bờ', 'bò', '🐄'),
  vi('c', 'cờ', 'cá', '🐟'),
  vi('d', 'dờ', 'dê', '🐐'),
  vi('đ', 'đờ', 'đèn', '💡'),
  vi('e', 'e', 'em bé', '👶'),
  vi('ê', 'ê', 'ếch', '🐸'),
  vi('g', 'gờ', 'gà', '🐔'),
  vi('h', 'hờ', 'hoa', '🌸'),
  vi('i', 'i', 'bi', '🔵'),
  vi('k', 'ca', 'kẹo', '🍬'),
  vi('l', 'lờ', 'lá', '🍃'),
  vi('m', 'mờ', 'mèo', '🐱'),
  vi('n', 'nờ', 'nho', '🍇'),
  vi('o', 'o', 'ong', '🐝'),
  vi('ô', 'ô', 'ô', '☂️'),
  vi('ơ', 'ơ', 'ớt', '🌶️'),
  vi('p', 'pờ', 'pin', '🔋'),
  vi('q', 'quờ', 'quà', '🎁'),
  vi('r', 'rờ', 'rùa', '🐢'),
  vi('s', 'sờ', 'sao', '⭐'),
  vi('t', 'tờ', 'táo', '🍎'),
  vi('u', 'u', 'ủng', '👢'),
  vi('ư', 'ư', 'sư tử', '🦁'),
  vi('v', 'vờ', 'voi', '🐘'),
  vi('x', 'xờ', 'xe', '🚗'),
  vi('y', 'i dài', 'y tá', '🧑‍⚕️'),
];

/** Removes tone marks only (keeps ă/â/ê/ô/ơ/ư/đ), so "áo" → "ao", "ấm" → "âm", "ủng" → "ung". */
export function stripToneMarks(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̣̀́̃̉]/g, '')
    .normalize('NFC');
}

/** True when the example word begins with the letter (ignoring tone marks) — only those
 * letters are fair for the "find the picture for this letter" game. "bi" for i does not. */
export function wordStartsWithLetter(card: LetterCard): boolean {
  const letter = (card.secondary ?? card.character).toLowerCase();
  return stripToneMarks(card.word.toLowerCase()).startsWith(letter);
}

function w(id: string, word: string, emoji: string) {
  return { id, word, emoji, speechLang: 'vi-VN' };
}

export const VIETNAMESE_VOCAB: VocabCategory[] = [
  {
    id: 'animals',
    label: 'Con vật',
    emoji: '🐶',
    words: [
      w('vi-animal-cho', 'con chó', '🐶'),
      w('vi-animal-meo', 'con mèo', '🐱'),
      w('vi-animal-ga', 'con gà', '🐔'),
      w('vi-animal-vit', 'con vịt', '🦆'),
      w('vi-animal-trau', 'con trâu', '🐃'),
      w('vi-animal-voi', 'con voi', '🐘'),
    ],
  },
  {
    id: 'fruits',
    label: 'Hoa quả',
    emoji: '🍉',
    words: [
      w('vi-fruit-chuoi', 'quả chuối', '🍌'),
      w('vi-fruit-dua-hau', 'quả dưa hấu', '🍉'),
      w('vi-fruit-xoai', 'quả xoài', '🥭'),
      w('vi-fruit-cam', 'quả cam', '🍊'),
      w('vi-fruit-dua', 'quả dứa', '🍍'),
      w('vi-fruit-nho', 'chùm nho', '🍇'),
    ],
  },
  {
    id: 'family',
    label: 'Gia đình',
    emoji: '👨‍👩‍👧',
    words: [
      w('vi-family-bo', 'bố', '👨'),
      w('vi-family-me', 'mẹ', '👩'),
      w('vi-family-ong', 'ông', '👴'),
      w('vi-family-ba', 'bà', '👵'),
      w('vi-family-em-be', 'em bé', '👶'),
    ],
  },
  {
    id: 'school',
    label: 'Đồ dùng học tập',
    emoji: '🎒',
    words: [
      w('vi-school-cap', 'cặp sách', '🎒'),
      w('vi-school-but', 'bút chì', '✏️'),
      w('vi-school-sach', 'quyển sách', '📕'),
      w('vi-school-thuoc', 'thước kẻ', '📏'),
      w('vi-school-keo', 'cái kéo', '✂️'),
    ],
  },
  {
    id: 'nature',
    label: 'Thiên nhiên',
    emoji: '🌳',
    words: [
      w('vi-nature-cay', 'cái cây', '🌳'),
      w('vi-nature-mat-troi', 'mặt trời', '☀️'),
      w('vi-nature-mat-trang', 'mặt trăng', '🌙'),
      w('vi-nature-mua', 'trời mưa', '🌧️'),
      w('vi-nature-bien', 'biển', '🌊'),
    ],
  },
];
