import { describe, expect, it } from 'vitest';
import { VIETNAMESE_ALPHABET, VIETNAMESE_VOCAB, stripToneMarks, wordStartsWithLetter } from './vietnameseContent';
import { buildFindVietnameseLetterRounds, buildVietnameseLetterPictureRounds } from '../pages/VietnameseHub';

describe('Vietnamese content', () => {
  it('has the 29 letters of the Vietnamese alphabet, in order, with unique ids', () => {
    expect(VIETNAMESE_ALPHABET.map((l) => l.secondary).join(' ')).toBe(
      'a ă â b c d đ e ê g h i k l m n o ô ơ p q r s t u ư v x y'
    );
    expect(new Set(VIETNAMESE_ALPHABET.map((l) => l.id)).size).toBe(29);
  });

  it('reads every letter and word in Vietnamese', () => {
    for (const l of VIETNAMESE_ALPHABET) {
      expect(l.speechLang).toBe('vi-VN');
      expect(l.sound).toBeTruthy();
      expect(l.speechText).toContain(l.word);
    }
    for (const c of VIETNAMESE_VOCAB) for (const w of c.words) expect(w.speechLang).toBe('vi-VN');
  });

  it('strips tone marks but keeps letter modifiers', () => {
    expect(stripToneMarks('ấm')).toBe('âm');
    expect(stripToneMarks('ủng')).toBe('ung');
    expect(stripToneMarks('ớt')).toBe('ơt');
    expect(stripToneMarks('đèn')).toBe('đen');
  });

  it('only uses letters whose example word starts with that letter in the picture game', () => {
    const fair = VIETNAMESE_ALPHABET.filter(wordStartsWithLetter).map((l) => l.secondary);
    expect(fair).toContain('â');
    expect(fair).not.toContain('i'); // "bi"
    expect(fair).not.toContain('ư'); // "sư tử"
  });

  it('builds valid rounds: 4 distinct options including the correct one', () => {
    for (const rounds of [buildFindVietnameseLetterRounds(), buildVietnameseLetterPictureRounds()]) {
      expect(rounds).toHaveLength(4);
      for (const r of rounds) {
        const ids = r.options.map((o) => o.id);
        expect(new Set(ids).size).toBe(4);
        expect(ids).toContain(r.correctOptionId);
        expect(r.speechLang).toBe('vi-VN');
      }
    }
  });
});
