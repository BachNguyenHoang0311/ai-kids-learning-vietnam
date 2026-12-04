import { describe, expect, it } from 'vitest';
import { getVoiceStatus, pickVoice, shouldSpeak } from './speech';

const v = (lang: string, name: string, localService = true) => ({ lang, name, localService });

describe('speech voice selection', () => {
  const voices = [v('en-US', 'en-local'), v('vi-VN', 'vi-network', false), v('vi-VN', 'vi-local'), v('en_GB', 'en-gb')];

  it('prefers an exact on-device voice', () => {
    expect(pickVoice(voices, 'vi-VN')?.name).toBe('vi-local');
  });

  it('falls back to the same base language', () => {
    expect(pickVoice([v('vi', 'vi-base')], 'vi-VN')?.name).toBe('vi-base');
    expect(pickVoice(voices, 'en-AU')?.name).toBe('en-local');
  });

  it('reports a missing Vietnamese voice and stays silent rather than using an English voice', () => {
    const status = getVoiceStatus([v('en-US', 'en')], 'vi-VN');
    expect(status).toBe('missing');
    expect(shouldSpeak(status)).toBe(false);
  });

  it('distinguishes unsupported (no API) from unknown (list not loaded yet)', () => {
    expect(getVoiceStatus(null, 'vi-VN')).toBe('unsupported');
    expect(getVoiceStatus([], 'vi-VN')).toBe('unknown');
    expect(shouldSpeak('unknown')).toBe(true);
    expect(shouldSpeak('unsupported')).toBe(false);
  });
});
