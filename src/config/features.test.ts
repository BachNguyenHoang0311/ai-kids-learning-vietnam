import { describe, expect, it } from 'vitest';
import { FEATURES } from './features';
import { MODULES_BY_AREA } from '../data/constants';
import { EXPLORE_CATEGORIES } from '../data/exploreContent';
import { isCloudAIActive } from '../context/AIContext';
import { OfflineProvider } from '../services/ai/OfflineProvider';

describe('default build configuration (free, offline)', () => {
  it('has every optional feature off', () => {
    expect(FEATURES.legacyHindi).toBe(false);
    expect(FEATURES.cloudAI).toBe(false);
  });

  it('offers the three Grade 1 subjects and hides legacy Hindi/India', () => {
    const learn = MODULES_BY_AREA.learn.map((m) => m.id);
    expect(learn.slice(0, 3)).toEqual(['vietnamese', 'maths', 'english']);
    expect(learn).not.toContain('hindi');
    expect(MODULES_BY_AREA.explore.map((m) => m.id)).not.toContain('india');
    expect(EXPLORE_CATEGORIES.map((c) => c.id)).not.toContain('india');
  });

  it('never activates cloud AI, even if a parent toggles it on', () => {
    expect(isCloudAIActive(true)).toBe(false);
    expect(isCloudAIActive(false)).toBe(false);
  });

  it('answers parent insights offline', async () => {
    const insight = await new OfflineProvider().generateParentInsight({
      activeDays: 3,
      starsThisWeek: 10,
      favoriteSubject: 'vietnamese',
      bySubject: {},
    });
    expect(insight.offline).toBe(true);
    expect(insight.text).toContain('Tiếng Việt');
  });

  it('gives every explore item a Vietnamese name and fact', () => {
    for (const c of EXPLORE_CATEGORIES)
      for (const g of c.groups)
        for (const it of g.items) {
          expect(it.nameVi).toBeTruthy();
          expect(it.factVi).toBeTruthy();
          expect(it.nameEn).toBeTruthy();
        }
  });
});
