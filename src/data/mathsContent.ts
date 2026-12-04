import type { ColorDef, NumberCard, ShapeDef } from '../types';

export const NUMBERS: NumberCard[] = [
  { id: 'num-1', value: 1, word: 'Một', emoji: '🍎' },
  { id: 'num-2', value: 2, word: 'Hai', emoji: '🍎' },
  { id: 'num-3', value: 3, word: 'Ba', emoji: '🍎' },
  { id: 'num-4', value: 4, word: 'Bốn', emoji: '🍎' },
  { id: 'num-5', value: 5, word: 'Năm', emoji: '🍎' },
  { id: 'num-6', value: 6, word: 'Sáu', emoji: '🍎' },
  { id: 'num-7', value: 7, word: 'Bảy', emoji: '🍎' },
  { id: 'num-8', value: 8, word: 'Tám', emoji: '🍎' },
  { id: 'num-9', value: 9, word: 'Chín', emoji: '🍎' },
  { id: 'num-10', value: 10, word: 'Mười', emoji: '🍎' },
];

/** A little variety for the interactive counting activity, so it's not always apples. */
export const COUNTING_OBJECTS = ['🍎', '⭐', '🎈', '🐟', '🌸'];

export const SHAPES: ShapeDef[] = [
  { id: 'circle', kind: 'circle', name: 'Hình tròn', colorClass: 'text-sky-400' },
  { id: 'square', kind: 'square', name: 'Hình vuông', colorClass: 'text-rose-400' },
  { id: 'triangle', kind: 'triangle', name: 'Hình tam giác', colorClass: 'text-amber-400' },
  { id: 'rectangle', kind: 'rectangle', name: 'Hình chữ nhật', colorClass: 'text-emerald-400' },
  { id: 'star', kind: 'star', name: 'Ngôi sao', colorClass: 'text-violet-400' },
  { id: 'heart', kind: 'heart', name: 'Trái tim', colorClass: 'text-pink-400' },
];

export const COLORS: ColorDef[] = [
  { id: 'red', name: 'Màu đỏ', swatchClass: 'bg-red-500' },
  { id: 'yellow', name: 'Màu vàng', swatchClass: 'bg-yellow-400' },
  { id: 'blue', name: 'Màu xanh dương', swatchClass: 'bg-blue-500' },
  { id: 'green', name: 'Màu xanh lá', swatchClass: 'bg-green-500' },
  { id: 'orange', name: 'Màu cam', swatchClass: 'bg-orange-500' },
  { id: 'purple', name: 'Màu tím', swatchClass: 'bg-purple-500' },
  { id: 'pink', name: 'Màu hồng', swatchClass: 'bg-pink-400' },
  { id: 'brown', name: 'Màu nâu', swatchClass: 'bg-amber-800' },
  { id: 'black', name: 'Màu đen', swatchClass: 'bg-stone-900' },
  { id: 'white', name: 'Màu trắng', swatchClass: 'bg-white border-2 border-stone-300' },
];

export interface PatternQuestion {
  id: string;
  kind: 'shape' | 'color';
  sequenceIds: string[];
  correctId: string;
  optionIds: string[];
}

/** Very simple AB-repeating patterns, per the spec's own guidance to start small. */
export const PATTERN_QUESTIONS: PatternQuestion[] = [
  { id: 'pat-1', kind: 'color', sequenceIds: ['red', 'blue', 'red', 'blue'], correctId: 'red', optionIds: ['red', 'blue', 'green'] },
  {
    id: 'pat-2',
    kind: 'color',
    sequenceIds: ['yellow', 'yellow', 'green', 'yellow', 'yellow'],
    correctId: 'green',
    optionIds: ['green', 'red', 'blue'],
  },
  { id: 'pat-3', kind: 'shape', sequenceIds: ['circle', 'square', 'circle', 'square'], correctId: 'circle', optionIds: ['circle', 'square', 'star'] },
  {
    id: 'pat-4',
    kind: 'shape',
    sequenceIds: ['star', 'star', 'heart', 'star', 'star'],
    correctId: 'heart',
    optionIds: ['heart', 'circle', 'star'],
  },
];

export interface MoreLessRound {
  id: string;
  emoji: string;
  leftCount: number;
  rightCount: number;
}

export const MORE_LESS_ROUNDS: MoreLessRound[] = [
  { id: 'ml-1', emoji: '🍎', leftCount: 2, rightCount: 5 },
  { id: 'ml-2', emoji: '⭐', leftCount: 4, rightCount: 1 },
  { id: 'ml-3', emoji: '🎈', leftCount: 3, rightCount: 6 },
  { id: 'ml-4', emoji: '🐟', leftCount: 5, rightCount: 2 },
];

export interface BigSmallRound {
  id: string;
  bigEmoji: string;
  smallEmoji: string;
}

/** The activity renders bigEmoji noticeably larger than smallEmoji so the size contrast is always clear. */
export const BIG_SMALL_ROUNDS: BigSmallRound[] = [
  { id: 'bs-1', bigEmoji: '🐘', smallEmoji: '🐭' },
  { id: 'bs-2', bigEmoji: '🏠', smallEmoji: '🏡' },
  { id: 'bs-3', bigEmoji: '🍎', smallEmoji: '🍒' },
];

export interface ArithmeticRound {
  id: string;
  emoji: string;
  a: number;
  b: number;
  options: number[];
}

/** Visual addition: shows `a` objects, then `b` more appearing. Correct answer is a + b. */
export const ADDITION_ROUNDS: ArithmeticRound[] = [
  { id: 'add-1', emoji: '🍎', a: 2, b: 1, options: [3, 2, 4] },
  { id: 'add-2', emoji: '⭐', a: 1, b: 2, options: [3, 2, 5] },
  { id: 'add-3', emoji: '🎈', a: 2, b: 2, options: [4, 3, 5] },
];

/** Visual subtraction: shows `a` objects, then `b` of them animate away. Correct answer is a − b. */
export const SUBTRACTION_ROUNDS: ArithmeticRound[] = [
  { id: 'sub-1', emoji: '🍎', a: 3, b: 1, options: [2, 1, 3] },
  { id: 'sub-2', emoji: '⭐', a: 4, b: 2, options: [2, 3, 1] },
  { id: 'sub-3', emoji: '🎈', a: 5, b: 3, options: [2, 4, 1] },
];

export interface SortItemDef {
  id: string;
  basketId: string;
}
export interface SortBasketDef {
  id: string;
  label: string;
}

export const SORT_BY_COLOR_ITEMS: SortItemDef[] = [
  { id: 'sc-1', basketId: 'red' },
  { id: 'sc-2', basketId: 'blue' },
  { id: 'sc-3', basketId: 'red' },
  { id: 'sc-4', basketId: 'blue' },
];
export const SORT_BY_COLOR_BASKETS: SortBasketDef[] = [
  { id: 'red', label: 'Đỏ' },
  { id: 'blue', label: 'Xanh dương' },
];

export const SORT_BY_SHAPE_ITEMS: SortItemDef[] = [
  { id: 'ss-1', basketId: 'circle' },
  { id: 'ss-2', basketId: 'square' },
  { id: 'ss-3', basketId: 'circle' },
  { id: 'ss-4', basketId: 'square' },
];
export const SORT_BY_SHAPE_BASKETS: SortBasketDef[] = [
  { id: 'circle', label: 'Hình tròn' },
  { id: 'square', label: 'Hình vuông' },
];

export interface SortSizeItem {
  id: string;
  emoji: string;
  basketId: 'big' | 'small';
}
export const SORT_BY_SIZE_ITEMS: SortSizeItem[] = [
  { id: 'sz-1', emoji: '🐘', basketId: 'big' },
  { id: 'sz-2', emoji: '🐭', basketId: 'small' },
  { id: 'sz-3', emoji: '🏠', basketId: 'big' },
  { id: 'sz-4', emoji: '🍒', basketId: 'small' },
];
export const SORT_BY_SIZE_BASKETS: SortBasketDef[] = [
  { id: 'big', label: 'To' },
  { id: 'small', label: 'Nhỏ' },
];
