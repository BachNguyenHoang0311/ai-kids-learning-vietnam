import type { TraceItem } from '../types';

// All paths share a 0-0-200-200 viewBox. Letters/numbers are simplified,
// blocky stroke approximations (straight lines + a few forgiving quadratic
// curves) rather than true font outlines — see TracingActivity's
// `referenceGlyph` watermark, which always shows the real character behind
// the guide so correctness never depends on how close the guide path is to
// "real" typography.

export const PRE_WRITING_STROKES: TraceItem[] = [
  { id: 'pw-horizontal', pathD: 'M40,100 L160,100', caption: 'Nét thẳng ngang', speechText: 'Tô nét thẳng ngang', speechLang: 'vi-VN' },
  { id: 'pw-vertical', pathD: 'M100,40 L100,160', caption: 'Nét sổ thẳng', speechText: 'Tô nét sổ thẳng', speechLang: 'vi-VN' },
  { id: 'pw-diagonal', pathD: 'M50,160 L150,40', caption: 'Nét xiên', speechText: 'Tô nét xiên', speechLang: 'vi-VN' },
  { id: 'pw-curve', pathD: 'M50,140 Q100,40 150,140', caption: 'Nét cong', speechText: 'Tô nét cong', speechLang: 'vi-VN' },
  { id: 'pw-wave', pathD: 'M25,100 Q52,60 80,100 Q108,140 135,100 Q163,60 180,90', caption: 'Nét lượn sóng', speechText: 'Tô nét lượn sóng', speechLang: 'vi-VN' },
  { id: 'pw-zigzag', pathD: 'M40,60 L80,140 L120,60 L160,140', caption: 'Nét gấp khúc', speechText: 'Tô nét gấp khúc', speechLang: 'vi-VN' },
  {
    id: 'pw-loop',
    pathD: 'M50,120 Q50,70 100,70 Q150,70 150,110 Q150,140 110,130 Q75,120 90,90 Q100,75 130,90',
    caption: 'Nét khuyết',
    speechText: 'Tô nét khuyết',
    speechLang: 'vi-VN',
  },
];

export const TRACE_SHAPES: TraceItem[] = [
  { id: 'shape-circle', pathD: 'M100,40 Q160,40 160,100 Q160,160 100,160 Q40,160 40,100 Q40,40 100,40', caption: 'Hình tròn', speechText: 'Tô hình tròn', speechLang: 'vi-VN' },
  { id: 'shape-square', pathD: 'M50,50 L150,50 L150,150 L50,150 Z', caption: 'Hình vuông', speechText: 'Tô hình vuông', speechLang: 'vi-VN' },
  { id: 'shape-triangle', pathD: 'M100,40 L160,150 L40,150 Z', caption: 'Hình tam giác', speechText: 'Tô hình tam giác', speechLang: 'vi-VN' },
  { id: 'shape-rectangle', pathD: 'M35,65 L165,65 L165,135 L35,135 Z', caption: 'Hình chữ nhật', speechText: 'Tô hình chữ nhật', speechLang: 'vi-VN' },
  { id: 'shape-oval', pathD: 'M100,55 Q155,55 155,100 Q155,145 100,145 Q45,145 45,100 Q45,55 100,55', caption: 'Hình bầu dục', speechText: 'Tô hình bầu dục', speechLang: 'vi-VN' },
];

const NUMBER_WORDS = ['Số không', 'Số một', 'Số hai', 'Số ba', 'Số bốn', 'Số năm', 'Số sáu', 'Số bảy', 'Số tám', 'Số chín'];
const NUMBER_PATHS: Record<number, string> = {
  0: 'M100,40 Q145,40 145,100 Q145,160 100,160 Q55,160 55,100 Q55,40 100,40',
  1: 'M80,55 L100,40 L100,160',
  2: 'M60,65 Q60,35 100,35 Q140,35 140,65 Q140,90 100,120 L60,160 L140,160',
  3: 'M65,50 Q135,35 135,75 Q135,100 100,100 Q135,100 135,125 Q135,165 65,150',
  4: 'M120,40 L60,120 L145,120 M120,80 L120,160',
  5: 'M135,40 L65,40 L60,90 Q100,80 130,100 Q150,120 130,145 Q110,165 65,150',
  6: 'M125,45 Q70,50 60,105 Q52,160 100,160 Q145,160 140,125 Q135,95 100,98 Q75,100 65,120',
  7: 'M58,40 L145,40 L85,160',
  8: 'M100,38 Q135,38 135,68 Q135,98 100,98 Q65,98 65,68 Q65,38 100,38 M100,98 Q140,98 140,130 Q140,163 100,163 Q60,163 60,130 Q60,98 100,98',
  9: 'M100,100 Q140,100 140,68 Q140,38 100,38 Q60,38 60,68 Q60,100 100,100 Q95,100 90,130 Q85,160 60,163',
};

export const TRACE_NUMBERS: TraceItem[] = Array.from({ length: 10 }, (_, n) => ({
  id: `num-trace-${n}`,
  pathD: NUMBER_PATHS[n],
  referenceGlyph: `${n}`,
  caption: NUMBER_WORDS[n],
  speechText: NUMBER_WORDS[n],
  speechLang: 'vi-VN',
}));

const ENGLISH_LETTER_PATHS: Record<string, string> = {
  A: 'M60,160 L100,40 L140,160 M72,115 L128,115',
  B: 'M60,40 L60,160 M60,40 Q120,40 120,70 Q120,100 60,100 M60,100 Q125,100 125,130 Q125,160 60,160',
  C: 'M145,65 Q145,35 100,35 Q55,35 55,100 Q55,165 100,165 Q145,165 145,135',
  D: 'M60,40 L60,160 M60,40 Q135,40 135,100 Q135,160 60,160',
  E: 'M60,40 L60,160 M60,40 L135,40 M60,100 L120,100 M60,160 L135,160',
  F: 'M60,40 L60,160 M60,40 L135,40 M60,100 L120,100',
  G: 'M145,65 Q145,35 100,35 Q55,35 55,100 Q55,165 100,165 Q140,165 140,120 L100,120',
  H: 'M60,40 L60,160 M140,40 L140,160 M60,100 L140,100',
  I: 'M100,40 L100,160 M70,40 L130,40 M70,160 L130,160',
  J: 'M130,40 L130,130 Q130,160 100,160 Q70,160 70,135',
  K: 'M60,40 L60,160 M60,105 L135,40 M60,105 L135,160',
  L: 'M60,40 L60,160 L135,160',
  M: 'M55,160 L55,40 L100,110 L145,40 L145,160',
  N: 'M60,160 L60,40 L140,160 L140,40',
  O: 'M100,35 Q160,35 160,100 Q160,165 100,165 Q40,165 40,100 Q40,35 100,35',
  P: 'M60,160 L60,40 M60,40 Q130,40 130,72 Q130,105 60,105',
  Q: 'M100,35 Q160,35 160,100 Q160,165 100,165 Q40,165 40,100 Q40,35 100,35 M120,140 L155,175',
  R: 'M60,160 L60,40 M60,40 Q130,40 130,72 Q130,105 60,105 M95,105 L140,160',
  S: 'M135,60 Q135,35 100,35 Q60,35 60,65 Q60,95 100,100 Q140,105 140,135 Q140,165 100,165 Q65,165 65,140',
  T: 'M100,40 L100,160 M55,40 L145,40',
  U: 'M60,40 L60,120 Q60,165 100,165 Q140,165 140,120 L140,40',
  V: 'M55,40 L100,160 L145,40',
  W: 'M50,40 L75,160 L100,90 L125,160 L150,40',
  X: 'M55,40 L145,160 M145,40 L55,160',
  Y: 'M55,40 L100,100 L145,40 M100,100 L100,160',
  Z: 'M55,40 L145,40 L55,160 L145,160',
};

const ENGLISH_LETTER_WORDS: Record<string, string> = {
  A: 'Apple',
  B: 'Ball',
  C: 'Cat',
  D: 'Dog',
  E: 'Elephant',
  F: 'Fish',
  G: 'Grapes',
  H: 'Hat',
  I: 'Ice Cream',
  J: 'Juice',
  K: 'Kite',
  L: 'Lion',
  M: 'Moon',
  N: 'Nose',
  O: 'Orange',
  P: 'Pig',
  Q: 'Queen',
  R: 'Rabbit',
  S: 'Sun',
  T: 'Tiger',
  U: 'Umbrella',
  V: 'Violin',
  W: 'Watermelon',
  X: 'X-ray',
  Y: 'Yo-yo',
  Z: 'Zebra',
};

/** Uppercase only for now — see PROJECT_STATE.md for why lowercase is a documented future extension. */
export const ENGLISH_TRACE_LETTERS: TraceItem[] = Object.keys(ENGLISH_LETTER_PATHS).map((letter) => ({
  id: `en-trace-${letter}`,
  pathD: ENGLISH_LETTER_PATHS[letter],
  referenceGlyph: letter,
  caption: `${letter} — ${ENGLISH_LETTER_WORDS[letter]}`,
  speechText: `${letter}. ${ENGLISH_LETTER_WORDS[letter]}.`,
  speechLang: 'en-US',
}));

const HINDI_SWAR_PATHS: Record<string, string> = {
  अ: 'M90,50 L90,150 M90,90 L140,60 M90,110 L140,140',
  आ: 'M70,50 L70,150 M70,90 L120,60 M70,110 L120,140 M150,50 L150,150',
  इ: 'M60,60 Q100,40 140,70 Q160,100 130,130 Q100,150 70,140',
  ई: 'M50,60 Q90,40 130,70 Q150,100 120,130 Q90,150 60,140 M150,50 L150,90',
  उ: 'M70,60 L70,120 Q70,150 100,150 Q120,150 115,120',
  ऊ: 'M70,60 L70,120 Q70,150 100,150 Q120,150 115,120 M110,150 L100,175',
  ऋ: 'M80,50 L80,140 Q80,160 100,155 M100,90 Q130,80 130,110',
  ए: 'M60,100 L140,100 M60,70 L60,130 Q60,100 100,100',
  ऐ: 'M50,100 L110,100 M50,70 L50,130 Q50,100 90,100 M140,60 L140,140',
  ओ: 'M70,60 Q40,100 70,140 Q100,160 130,140 M130,60 L130,140',
  औ: 'M60,60 Q35,100 60,140 Q90,160 115,140 M115,60 L115,140 M145,60 L145,140',
  अं: 'M90,50 L90,150 M90,90 L140,60 M90,110 L140,140',
  अः: 'M90,50 L90,150 M90,90 L140,60 M90,110 L140,140',
};

const HINDI_SWAR_WORDS: Record<string, string> = {
  अ: 'अनार',
  आ: 'आम',
  इ: 'इल्ली',
  ई: 'ईंट',
  उ: 'उल्लू',
  ऊ: 'ऊन',
  ऋ: 'ऋषि',
  ए: 'एक',
  ऐ: 'ऐनक',
  ओ: 'ओस',
  औ: 'औज़ार',
  अं: 'अंगूर',
  अः: 'प्रातः',
};

export const HINDI_TRACE_SWAR: TraceItem[] = Object.keys(HINDI_SWAR_PATHS).map((ch) => ({
  id: `hi-trace-${ch}`,
  pathD: HINDI_SWAR_PATHS[ch],
  referenceGlyph: ch,
  caption: `${ch} — ${HINDI_SWAR_WORDS[ch]}`,
  speechText: `${ch}. ${HINDI_SWAR_WORDS[ch]}.`,
  speechLang: 'hi-IN',
}));

const HINDI_VYANJAN_PATHS: Record<string, string> = {
  क: 'M70,50 L70,150 M70,90 Q110,70 130,110 Q110,150 70,130',
  ट: 'M60,80 Q100,50 140,80 Q160,110 130,130 Q100,145 70,130',
  न: 'M70,50 L70,150 Q70,150 110,150 Q140,150 140,110 Q140,80 110,90',
  प: 'M60,60 L60,150 M60,60 Q130,60 130,100 Q130,130 90,120',
  म: 'M60,150 L60,60 Q90,60 90,100 Q90,60 120,60 Q120,100 150,60 L150,150',
  स: 'M140,60 Q80,50 70,80 Q60,110 100,110 Q140,115 130,145 Q110,160 70,145',
  ह: 'M60,50 L60,150 M60,90 Q100,70 130,100 L130,150',
  ब: 'M70,50 L70,150 Q70,150 110,150 Q140,150 135,115 Q130,90 95,95',
};

const HINDI_VYANJAN_WORDS: Record<string, string> = {
  क: 'कबूतर',
  ट: 'टमाटर',
  न: 'नाव',
  प: 'पतंग',
  म: 'मछली',
  स: 'सूरज',
  ह: 'हाथी',
  ब: 'बकरी',
};

export const HINDI_TRACE_VYANJAN: TraceItem[] = Object.keys(HINDI_VYANJAN_PATHS).map((ch) => ({
  id: `hi-trace-${ch}`,
  pathD: HINDI_VYANJAN_PATHS[ch],
  referenceGlyph: ch,
  caption: `${ch} — ${HINDI_VYANJAN_WORDS[ch]}`,
  speechText: `${ch}. ${HINDI_VYANJAN_WORDS[ch]}.`,
  speechLang: 'hi-IN',
}));
