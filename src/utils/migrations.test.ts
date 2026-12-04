import { describe, expect, it } from 'vitest';
import { normalizeProgress } from './migrations';
import { DEFAULT_PROGRESS } from '../data/constants';

describe('normalizeProgress', () => {
  it('adds subjects missing from an old save (e.g. vietnamese) without losing existing data', () => {
    const oldSave = { english: { activitiesCompleted: 5, correctAnswers: 9, attempts: 10, level: 'easy', lastPlayed: '2026-01-01' } };
    const result = normalizeProgress(oldSave);
    expect(result.vietnamese).toEqual(DEFAULT_PROGRESS.vietnamese);
    expect(result.english.activitiesCompleted).toBe(5);
    expect(Object.keys(result).sort()).toEqual(Object.keys(DEFAULT_PROGRESS).sort());
  });

  it('fills missing fields inside a subject', () => {
    const result = normalizeProgress({ maths: { attempts: 3 } });
    expect(result.maths.attempts).toBe(3);
    expect(result.maths.correctAnswers).toBe(0);
    expect(result.maths.level).toBe('beginner');
  });

  it('returns defaults for garbage input', () => {
    expect(normalizeProgress(null)).toEqual(DEFAULT_PROGRESS);
    expect(normalizeProgress('nope')).toEqual(DEFAULT_PROGRESS);
    expect(normalizeProgress({ maths: 42 })).toEqual(DEFAULT_PROGRESS);
  });
});
