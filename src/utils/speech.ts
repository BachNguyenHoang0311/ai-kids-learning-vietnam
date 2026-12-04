/**
 * Pure helpers for Web Speech voice selection — kept separate from SoundContext so they can be
 * unit-tested without a browser.
 */

/** Minimal shape we rely on (matches SpeechSynthesisVoice). */
export interface VoiceLike {
  lang: string;
  name: string;
  localService: boolean;
}

/**
 * 'available'   — a voice for this language is installed
 * 'missing'     — the device has voices, but none for this language
 * 'unknown'     — voice list not loaded yet (some browsers load it lazily)
 * 'unsupported' — no Web Speech API at all
 */
export type VoiceStatus = 'available' | 'missing' | 'unknown' | 'unsupported';

function langBase(lang: string): string {
  return lang.toLowerCase().replace('_', '-').split('-')[0];
}

/** Best voice for `lang`: exact match first, then same base language; on-device voices win
 * over network voices so speech still works offline. */
export function pickVoice<T extends VoiceLike>(voices: readonly T[], lang: string): T | undefined {
  const wanted = lang.toLowerCase().replace('_', '-');
  const exact = voices.filter((v) => v.lang.toLowerCase().replace('_', '-') === wanted);
  const base = voices.filter((v) => langBase(v.lang) === langBase(lang));
  const pool = exact.length > 0 ? exact : base;
  return pool.find((v) => v.localService) ?? pool[0];
}

export function getVoiceStatus(voices: readonly VoiceLike[] | null, lang: string): VoiceStatus {
  if (voices === null) return 'unsupported';
  if (voices.length === 0) return 'unknown';
  return pickVoice(voices, lang) ? 'available' : 'missing';
}

/**
 * Whether we should attempt to speak. When the device clearly lacks a voice for the language,
 * we stay silent instead of letting the browser read Vietnamese with an English voice (which
 * sounds wrong and teaches wrong pronunciation). The on-screen text remains the fallback.
 */
export function shouldSpeak(status: VoiceStatus): boolean {
  return status === 'available' || status === 'unknown';
}
