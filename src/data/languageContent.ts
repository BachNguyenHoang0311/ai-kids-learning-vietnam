import type { LetterCard, VocabCategory } from '../types';

// ---------------------------------------------------------------------------
// English alphabet (A–Z)
// ---------------------------------------------------------------------------

function en(character: string, secondary: string, word: string, emoji: string): LetterCard {
  return {
    id: `en-${character}`,
    character,
    secondary,
    word,
    emoji,
    speechText: `${character}. ${word}.`,
    speechLang: 'en-US',
  };
}

export const ENGLISH_ALPHABET: LetterCard[] = [
  en('A', 'a', 'Apple', '🍎'),
  en('B', 'b', 'Ball', '⚽'),
  en('C', 'c', 'Cat', '🐱'),
  en('D', 'd', 'Dog', '🐶'),
  en('E', 'e', 'Elephant', '🐘'),
  en('F', 'f', 'Fish', '🐟'),
  en('G', 'g', 'Grapes', '🍇'),
  en('H', 'h', 'Hat', '🎩'),
  en('I', 'i', 'Ice Cream', '🍦'),
  en('J', 'j', 'Juice', '🧃'),
  en('K', 'k', 'Kite', '🪁'),
  en('L', 'l', 'Lion', '🦁'),
  en('M', 'm', 'Moon', '🌙'),
  en('N', 'n', 'Nose', '👃'),
  en('O', 'o', 'Orange', '🍊'),
  en('P', 'p', 'Pig', '🐷'),
  en('Q', 'q', 'Queen', '👸'),
  en('R', 'r', 'Rabbit', '🐰'),
  en('S', 's', 'Sun', '☀️'),
  en('T', 't', 'Tiger', '🐯'),
  en('U', 'u', 'Umbrella', '☂️'),
  en('V', 'v', 'Violin', '🎻'),
  en('W', 'w', 'Watermelon', '🍉'),
  en('X', 'x', 'X-ray', '🩻'),
  en('Y', 'y', 'Yo-yo', '🪀'),
  en('Z', 'z', 'Zebra', '🦓'),
];

export const ENGLISH_VOCAB: VocabCategory[] = [
  {
    id: 'food',
    label: 'Food · Đồ ăn',
    emoji: '🍎',
    words: [
      { id: 'food-apple', word: 'Apple', emoji: '🍎', speechLang: 'en-US' },
      { id: 'food-banana', word: 'Banana', emoji: '🍌', speechLang: 'en-US' },
      { id: 'food-mango', word: 'Mango', emoji: '🥭', speechLang: 'en-US' },
      { id: 'food-orange', word: 'Orange', emoji: '🍊', speechLang: 'en-US' },
    ],
  },
  {
    id: 'animals',
    label: 'Animals · Con vật',
    emoji: '🐶',
    words: [
      { id: 'animal-cat', word: 'Cat', emoji: '🐱', speechLang: 'en-US' },
      { id: 'animal-dog', word: 'Dog', emoji: '🐶', speechLang: 'en-US' },
      { id: 'animal-cow', word: 'Cow', emoji: '🐄', speechLang: 'en-US' },
      { id: 'animal-lion', word: 'Lion', emoji: '🦁', speechLang: 'en-US' },
    ],
  },
  {
    id: 'vehicles',
    label: 'Vehicles · Xe cộ',
    emoji: '🚗',
    words: [
      { id: 'vehicle-car', word: 'Car', emoji: '🚗', speechLang: 'en-US' },
      { id: 'vehicle-bus', word: 'Bus', emoji: '🚌', speechLang: 'en-US' },
      { id: 'vehicle-train', word: 'Train', emoji: '🚂', speechLang: 'en-US' },
      { id: 'vehicle-plane', word: 'Plane', emoji: '✈️', speechLang: 'en-US' },
    ],
  },
  {
    id: 'colors',
    label: 'Colors · Màu sắc',
    emoji: '🌈',
    words: [
      { id: 'color-red', word: 'Red', emoji: '🔴', speechLang: 'en-US' },
      { id: 'color-blue', word: 'Blue', emoji: '🔵', speechLang: 'en-US' },
      { id: 'color-green', word: 'Green', emoji: '🟢', speechLang: 'en-US' },
      { id: 'color-yellow', word: 'Yellow', emoji: '🟡', speechLang: 'en-US' },
    ],
  },
  {
    id: 'people',
    label: 'People · Con người',
    emoji: '👨‍👩‍👧',
    words: [
      { id: 'people-mother', word: 'Mother', emoji: '👩', speechLang: 'en-US' },
      { id: 'people-father', word: 'Father', emoji: '👨', speechLang: 'en-US' },
      { id: 'people-baby', word: 'Baby', emoji: '👶', speechLang: 'en-US' },
      { id: 'people-teacher', word: 'Teacher', emoji: '👩‍🏫', speechLang: 'en-US' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Hindi: स्वर (vowels) and व्यंजन (consonants)
//
// A few consonants (ङ, ञ, ण) almost never begin a standalone modern word, so —
// as most printed children's charts also do — they're paired with a common
// word that *contains* the sound rather than starts with it (e.g. ङ → गंगा).
// ---------------------------------------------------------------------------

function hi(character: string, transliteration: string, word: string, emoji: string): LetterCard {
  return {
    id: `hi-${character}`,
    character,
    transliteration,
    word,
    emoji,
    speechText: `${character}. ${word}.`,
    speechLang: 'hi-IN',
  };
}

export const HINDI_SWAR: LetterCard[] = [
  hi('अ', 'a', 'अनार', '🍎'),
  hi('आ', 'aa', 'आम', '🥭'),
  hi('इ', 'i', 'इल्ली', '🐛'),
  hi('ई', 'ee', 'ईंट', '🧱'),
  hi('उ', 'u', 'उल्लू', '🦉'),
  hi('ऊ', 'oo', 'ऊन', '🧶'),
  hi('ऋ', 'ri', 'ऋषि', '🧙'),
  hi('ए', 'e', 'एक', '1️⃣'),
  hi('ऐ', 'ai', 'ऐनक', '👓'),
  hi('ओ', 'o', 'ओस', '💧'),
  hi('औ', 'au', 'औज़ार', '🔧'),
  hi('अं', 'an', 'अंगूर', '🍇'),
  hi('अः', 'ah', 'प्रातः', '🌅'),
];

export const HINDI_VYANJAN: LetterCard[] = [
  hi('क', 'ka', 'कबूतर', '🕊️'),
  hi('ख', 'kha', 'खरगोश', '🐰'),
  hi('ग', 'ga', 'गाय', '🐄'),
  hi('घ', 'gha', 'घड़ी', '⏰'),
  hi('ङ', 'nga', 'गंगा', '🌊'),
  hi('च', 'cha', 'चम्मच', '🥄'),
  hi('छ', 'chha', 'छाता', '☂️'),
  hi('ज', 'ja', 'जहाज़', '🚢'),
  hi('झ', 'jha', 'झंडा', '🚩'),
  hi('ञ', 'nya', 'ज्ञान', '📖'),
  hi('ट', 'Ta', 'टमाटर', '🍅'),
  hi('ठ', 'Tha', 'ठेला', '🛒'),
  hi('ड', 'Da', 'डॉक्टर', '🩺'),
  hi('ढ', 'Dha', 'ढोल', '🥁'),
  hi('ण', 'Na', 'बाण', '🏹'),
  hi('त', 'ta', 'तरबूज़', '🍉'),
  hi('थ', 'tha', 'थाली', '🍽️'),
  hi('द', 'da', 'दरवाज़ा', '🚪'),
  hi('ध', 'dha', 'धनुष', '🏹'),
  hi('न', 'na', 'नाव', '⛵'),
  hi('प', 'pa', 'पतंग', '🪁'),
  hi('फ', 'pha', 'फूल', '🌸'),
  hi('ब', 'ba', 'बकरी', '🐐'),
  hi('भ', 'bha', 'भालू', '🐻'),
  hi('म', 'ma', 'मछली', '🐟'),
  hi('य', 'ya', 'यमुना', '🌊'),
  hi('र', 'ra', 'रात', '🌙'),
  hi('ल', 'la', 'लोमड़ी', '🦊'),
  hi('व', 'va', 'वन', '🌳'),
  hi('श', 'sha', 'शेर', '🦁'),
  hi('ष', 'Sha', 'पोषण', '🥗'),
  hi('स', 'sa', 'सूरज', '☀️'),
  hi('ह', 'ha', 'हाथी', '🐘'),
];

export const HINDI_VOCAB: VocabCategory[] = [
  {
    id: 'fal',
    label: 'फल',
    emoji: '🍎',
    words: [
      { id: 'fal-anaar', word: 'अनार', emoji: '🍎', speechLang: 'hi-IN' },
      { id: 'fal-aam', word: 'आम', emoji: '🥭', speechLang: 'hi-IN' },
      { id: 'fal-kela', word: 'केला', emoji: '🍌', speechLang: 'hi-IN' },
    ],
  },
  {
    id: 'janwar',
    label: 'जानवर',
    emoji: '🐘',
    words: [
      { id: 'janwar-kutta', word: 'कुत्ता', emoji: '🐶', speechLang: 'hi-IN' },
      { id: 'janwar-billi', word: 'बिल्ली', emoji: '🐱', speechLang: 'hi-IN' },
      { id: 'janwar-haathi', word: 'हाथी', emoji: '🐘', speechLang: 'hi-IN' },
    ],
  },
  {
    id: 'prakriti',
    label: 'प्रकृति',
    emoji: '🌳',
    words: [
      { id: 'prakriti-sooraj', word: 'सूरज', emoji: '☀️', speechLang: 'hi-IN' },
      { id: 'prakriti-chaand', word: 'चाँद', emoji: '🌙', speechLang: 'hi-IN' },
      { id: 'prakriti-ped', word: 'पेड़', emoji: '🌳', speechLang: 'hi-IN' },
    ],
  },
];
