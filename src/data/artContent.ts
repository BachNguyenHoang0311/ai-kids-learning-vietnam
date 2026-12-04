import type { ColoringPageDef } from '../types';

export const EXTENDED_PALETTE: string[] = [
  '#EF4444', // red
  '#F97316', // orange
  '#FACC15', // yellow
  '#22C55E', // green
  '#3B82F6', // blue
  '#A855F7', // purple
  '#EC4899', // pink
  '#92400E', // brown
  '#1C1917', // black
  '#FFFFFF', // white
  '#FDA4AF', // light pink
  '#93C5FD', // light blue
  '#86EFAC', // light green
  '#FDE68A', // light yellow
];

export const BRUSH_SIZES: { id: 'small' | 'medium' | 'large'; label: string; width: number }[] = [
  { id: 'small', label: 'Nhỏ', width: 4 },
  { id: 'medium', label: 'Vừa', width: 9 },
  { id: 'large', label: 'To', width: 16 },
];

export interface StickerCategory {
  id: string;
  label: string;
  emojis: string[];
}

export const STICKER_CATEGORIES: StickerCategory[] = [
  { id: 'animals', label: 'Con vật', emojis: ['🐶', '🐱', '🐘', '🦁', '🐰'] },
  { id: 'nature', label: 'Thiên nhiên', emojis: ['🌸', '🌳', '🌈', '☀️', '⭐'] },
  { id: 'vehicles', label: 'Xe cộ', emojis: ['🚗', '🚕', '🚂', '✈️', '🚀'] },
  { id: 'fun', label: 'Vui nhộn', emojis: ['❤️', '⭐', '🎈', '🎁', '😊'] },
];

export const STAMP_EMOJIS: string[] = ['⭐', '❤️', '🌸', '☁️', '☀️'];

export const SHAPE_BUILDER_PIECES: string[] = ['⭕', '⬜', '🔺', '▭', '⭐'];

export const ART_CHALLENGES: string[] = [
  '🎨 Draw a flower!',
  '🏠 Make a house!',
  '🌈 Make a rainbow!',
  '🐟 Draw a fish!',
  '☀️ Draw a sunny day!',
  '🦋 Draw a butterfly!',
];

function circlePath(cx: number, cy: number, r: number): string {
  return `M${cx + r},${cy} A${r},${r} 0 1,1 ${cx - r},${cy} A${r},${r} 0 1,1 ${cx + r},${cy} Z`;
}

function rectPath(x: number, y: number, w: number, h: number): string {
  return `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
}

export const COLORING_PAGES: ColoringPageDef[] = [
  {
    id: 'sun',
    label: 'Mặt trời',
    emoji: '☀️',
    regions: [{ id: 'body', d: circlePath(100, 100, 45) }],
    detailD:
      'M100,35 L100,20 M100,165 L100,180 M35,100 L20,100 M165,100 L180,100 M56,56 L44,44 M144,56 L156,44 M56,144 L44,156 M144,144 L156,156',
  },
  {
    id: 'rainbow',
    label: 'Cầu vồng',
    emoji: '🌈',
    regions: [
      { id: 'band-outer', d: 'M20,160 Q20,40 100,40 Q180,40 180,160 L155,160 Q155,65 100,65 Q45,65 45,160 Z' },
      { id: 'band-middle', d: 'M45,160 Q45,65 100,65 Q155,65 155,160 L130,160 Q130,90 100,90 Q70,90 70,160 Z' },
      { id: 'band-inner', d: 'M70,160 Q70,90 100,90 Q130,90 130,160 L105,160 Q105,115 100,115 Q95,115 95,160 Z' },
    ],
  },
  {
    id: 'flower',
    label: 'Bông hoa',
    emoji: '🌸',
    regions: [
      {
        id: 'petals',
        d: [circlePath(132, 100, 24), circlePath(116, 128, 24), circlePath(84, 128, 24), circlePath(68, 100, 24), circlePath(84, 72, 24), circlePath(116, 72, 24)].join(' '),
      },
      { id: 'center', d: circlePath(100, 100, 18) },
      { id: 'stem', d: `${rectPath(94, 145, 12, 45)} ${circlePath(75, 160, 14)} ${circlePath(120, 175, 14)}` },
    ],
  },
  {
    id: 'tree',
    label: 'Cái cây',
    emoji: '🌳',
    regions: [
      { id: 'canopy', d: [circlePath(100, 80, 40), circlePath(72, 95, 28), circlePath(128, 95, 28)].join(' ') },
      { id: 'trunk', d: rectPath(90, 130, 20, 45) },
    ],
  },
  {
    id: 'house',
    label: 'Ngôi nhà',
    emoji: '🏠',
    regions: [
      { id: 'roof', d: 'M40,90 L100,35 L160,90 Z' },
      { id: 'walls', d: rectPath(50, 90, 100, 75) },
      { id: 'door', d: rectPath(88, 130, 24, 35) },
    ],
    detailD: 'M65,105 L80,105 L80,120 L65,120 Z M120,105 L135,105 L135,120 L120,120 Z',
  },
  {
    id: 'car',
    label: 'Ô tô',
    emoji: '🚗',
    regions: [
      { id: 'body', d: 'M35,140 L45,105 Q60,90 90,90 L120,90 Q145,90 155,105 L165,140 Z' },
      { id: 'windows', d: 'M65,100 L88,100 L88,120 L65,120 Z M100,100 L128,100 L128,120 L100,120 Z' },
      { id: 'wheels', d: [circlePath(65, 145, 15), circlePath(135, 145, 15)].join(' ') },
    ],
  },
  {
    id: 'fish',
    label: 'Con cá',
    emoji: '🐟',
    regions: [
      { id: 'body', d: circlePath(100, 100, 42) },
      { id: 'tail', d: 'M140,100 L170,75 L170,125 Z' },
    ],
    detailD: 'M85,90 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0',
  },
  {
    id: 'elephant',
    label: 'Con voi',
    emoji: '🐘',
    regions: [
      { id: 'body', d: `${circlePath(105, 110, 45)} ${rectPath(75, 145, 12, 25)} ${rectPath(125, 145, 12, 25)}` },
      { id: 'ear', d: circlePath(62, 88, 26) },
    ],
    detailD: 'M148,110 Q170,120 165,150 M92,100 a3,3 0 1,0 6,0 a3,3 0 1,0 -6,0',
  },
  {
    id: 'butterfly',
    label: 'Con bướm',
    emoji: '🦋',
    regions: [
      {
        id: 'wings',
        d: [circlePath(72, 78, 26), circlePath(128, 78, 26), circlePath(75, 118, 20), circlePath(125, 118, 20)].join(' '),
      },
      { id: 'body', d: rectPath(96, 60, 8, 70) },
    ],
  },
];
