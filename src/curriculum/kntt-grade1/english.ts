import type { Lesson, PicWord } from '../types';

/**
 * Tiếng Anh 1 — "Làm quen tiếng Anh lớp 1" (optional, 2 periods/week at school), following the
 * topic/letter order of "Tiếng Anh 1 Global Success": Unit 1 In the school playground (B b),
 * Unit 2 In the dining room (C c). Fourteen app days ≈ three school weeks ≈ these two units,
 * so the app keeps pace with school instead of racing ahead; most days revise.
 * Words are everyday vocabulary; phrases and activities were written for this app.
 */
const e = (text: string, emoji: string, vi: string): PicWord => ({ text, emoji, vi });

const U1 = [e('ball', '⚽', 'quả bóng'), e('bike', '🚲', 'xe đạp'), e('book', '📕', 'quyển sách')];
const U2 = [e('cake', '🎂', 'bánh ngọt'), e('car', '🚗', 'ô tô'), e('cat', '🐱', 'con mèo'), e('cup', '☕', 'cái cốc')];
const HI = [
  { text: 'Hello!', vi: 'Xin chào!', emoji: '👋' },
  { text: "Hi, I'm Bill.", vi: 'Chào, mình là Bill.', emoji: '🙋‍♂️' },
  { text: 'Goodbye!', vi: 'Tạm biệt!', emoji: '👋' },
];
const HAVE = [
  { text: 'I have a cake.', vi: 'Mình có một cái bánh.', emoji: '🎂' },
  { text: 'I have a cat.', vi: 'Mình có một con mèo.', emoji: '🐱' },
  { text: 'I have a car.', vi: 'Mình có một chiếc ô tô.', emoji: '🚗' },
];

const l = (id: string, code: string, title: string, objectives: string[], activities: Lesson['activities']): Lesson => ({
  id,
  subject: 'english',
  code,
  title,
  objectives,
  activities,
});

const U1_GOALS = ['Nghe và nói được: ball, bike, book.', 'Nhận biết chữ B b và âm /b/.', 'Chào hỏi: Hello / Hi, I\'m… / Goodbye.'];
const U2_GOALS = ['Nghe và nói được: cake, car, cat, cup.', 'Nhận biết chữ C c và âm /k/.', 'Nói câu: I have a…'];

export const EN_LESSONS: Lesson[] = [
  l('en-d01', 'Unit 1', 'Hello! Chào bạn mới', U1_GOALS, [{ type: 'en-phrases', phrases: HI }, { type: 'en-words', words: U1 }]),
  l('en-d02', 'Unit 1', 'Ball, bike, book', U1_GOALS, [{ type: 'en-words', words: U1 }, { type: 'en-listen-pick', words: U1 }]),
  l('en-d03', 'Unit 1', 'Chữ B b', U1_GOALS, [{ type: 'en-letter', letter: 'B', words: U1 }, { type: 'en-listen-pick', words: U1 }]),
  l('en-d04', 'Unit 1', "Hi, I'm…", U1_GOALS, [{ type: 'en-phrases', phrases: HI }, { type: 'en-listen-pick', words: U1 }]),
  l('en-d05', 'Unit 1', 'Ôn tập Unit 1', U1_GOALS, [{ type: 'en-words', words: U1 }, { type: 'en-listen-pick', words: U1 }]),
  l('en-d06', 'Unit 1', 'Chơi cùng chữ B', U1_GOALS, [{ type: 'en-letter', letter: 'B', words: U1 }, { type: 'en-phrases', phrases: HI }]),
  l('en-d07', 'Unit 1', 'Kiểm tra vui Unit 1', U1_GOALS, [{ type: 'en-listen-pick', words: U1 }]),
  l('en-d08', 'Unit 2', 'Cake, car, cat, cup', U2_GOALS, [{ type: 'en-words', words: U2 }, { type: 'en-listen-pick', words: U2 }]),
  l('en-d09', 'Unit 2', 'Chữ C c', U2_GOALS, [{ type: 'en-letter', letter: 'C', words: U2 }, { type: 'en-listen-pick', words: U2 }]),
  l('en-d10', 'Unit 2', 'I have a…', U2_GOALS, [{ type: 'en-phrases', phrases: HAVE }, { type: 'en-words', words: U2 }]),
  l('en-d11', 'Unit 2', 'Ôn tập Unit 2', U2_GOALS, [{ type: 'en-listen-pick', words: U2 }, { type: 'en-phrases', phrases: HAVE }]),
  l('en-d12', 'Unit 2', 'Chơi cùng chữ C', U2_GOALS, [{ type: 'en-letter', letter: 'C', words: U2 }, { type: 'en-listen-pick', words: U2 }]),
  l('en-d13', 'Ôn tập', 'Ôn tập Unit 1 và 2', [...U1_GOALS.slice(0, 1), ...U2_GOALS.slice(0, 1)], [
    { type: 'en-listen-pick', words: [...U1, ...U2] },
    { type: 'en-phrases', phrases: [...HI.slice(0, 2), HAVE[0]] },
  ]),
  l('en-d14', 'Ôn tập', 'Fun time!', [...U1_GOALS.slice(0, 1), ...U2_GOALS.slice(0, 1)], [
    { type: 'en-words', words: [...U1, ...U2] },
    { type: 'en-listen-pick', words: [...U1, ...U2] },
  ]),
];
