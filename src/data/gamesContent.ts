import type { CreatureSoundKind } from '../types';

export interface CreatureSoundDef {
  id: string;
  kind: CreatureSoundKind;
  label: string;
  emoji: string;
}

/** Stylized, synthesized sound cues — not real recordings, but reliably distinguishable from each other. */
export const CREATURE_SOUNDS: CreatureSoundDef[] = [
  { id: 'cow', kind: 'cow', label: 'Con bò', emoji: '🐄' },
  { id: 'dog', kind: 'dog', label: 'Con chó', emoji: '🐶' },
  { id: 'cat', kind: 'cat', label: 'Con mèo', emoji: '🐱' },
  { id: 'duck', kind: 'duck', label: 'Con vịt', emoji: '🦆' },
  { id: 'sheep', kind: 'sheep', label: 'Con cừu', emoji: '🐑' },
  { id: 'chicken', kind: 'chicken', label: 'Con gà', emoji: '🐔' },
];

export interface PuzzleTheme {
  id: string;
  emoji: string;
  label: string;
}

export const PUZZLE_THEMES: PuzzleTheme[] = [
  { id: 'animal', emoji: '🐘', label: 'Con voi' },
  { id: 'vehicle', emoji: '🚗', label: 'Ô tô' },
  { id: 'fruit', emoji: '🍎', label: 'Quả táo' },
  { id: 'nature', emoji: '🌳', label: 'Cái cây' },
  { id: 'star', emoji: '⭐', label: 'Ngôi sao' },
];

export interface SceneItemDef {
  emoji: string;
  x: number;
  y: number;
}

export interface SceneRoundDef {
  id: string;
  targetEmoji: string;
  targetLabel: string;
  items: SceneItemDef[];
}

export const FIND_IT_SCENES: SceneRoundDef[] = [
  {
    id: 'scene-apple',
    targetEmoji: '🍎',
    targetLabel: 'quả táo',
    items: [
      { emoji: '🍎', x: 72, y: 28 },
      { emoji: '🐶', x: 22, y: 55 },
      { emoji: '🚗', x: 55, y: 78 },
      { emoji: '🧸', x: 18, y: 20 },
      { emoji: '🌸', x: 82, y: 68 },
    ],
  },
  {
    id: 'scene-star',
    targetEmoji: '⭐',
    targetLabel: 'ngôi sao',
    items: [
      { emoji: '🎈', x: 20, y: 25 },
      { emoji: '⭐', x: 68, y: 62 },
      { emoji: '🐱', x: 45, y: 20 },
      { emoji: '🍌', x: 78, y: 30 },
      { emoji: '🌙', x: 25, y: 72 },
    ],
  },
  {
    id: 'scene-elephant',
    targetEmoji: '🐘',
    targetLabel: 'con voi',
    items: [
      { emoji: '🐘', x: 30, y: 65 },
      { emoji: '🚌', x: 70, y: 25 },
      { emoji: '🌳', x: 20, y: 25 },
      { emoji: '🎁', x: 78, y: 70 },
      { emoji: '🐟', x: 55, y: 45 },
    ],
  },
  {
    id: 'scene-sun',
    targetEmoji: '☀️',
    targetLabel: 'mặt trời',
    items: [
      { emoji: '☁️', x: 25, y: 25 },
      { emoji: '☀️', x: 75, y: 22 },
      { emoji: '🏠', x: 45, y: 68 },
      { emoji: '🐦', x: 20, y: 60 },
      { emoji: '🌈', x: 68, y: 72 },
    ],
  },
];
