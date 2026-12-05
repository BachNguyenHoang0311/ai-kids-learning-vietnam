import type { Curriculum } from '../types';
import { VI_LESSONS } from './vietnamese';
import { MATH_LESSONS } from './maths';
import { EN_LESSONS } from './english';

/** Baseline curriculum for the MVP: Grade 1, "Kết nối tri thức với cuộc sống" order. */
export const KNTT_GRADE1: Curriculum = {
  id: 'kntt-grade1',
  name: 'Lớp 1 — theo bộ Kết nối tri thức với cuộc sống',
  grade: 1,
  sources: [
    { subject: 'vietnamese', text: 'Tiếng Việt 1 (Kết nối tri thức), Tập 1: Bài 1–14' },
    { subject: 'maths', text: 'Toán 1 (Kết nối tri thức), Chủ đề 1: Bài 1–4' },
    { subject: 'english', text: 'Làm quen tiếng Anh lớp 1 — theo Tiếng Anh 1 Global Success, Unit 1–2' },
  ],
  reviewStatus: 'draft',
  minutes: { vietnamese: 12, maths: 10, english: 8 },
  days: VI_LESSONS.map((vietnamese, i) => ({
    day: i + 1,
    vietnamese,
    maths: MATH_LESSONS[i],
    english: EN_LESSONS[i],
  })),
};
