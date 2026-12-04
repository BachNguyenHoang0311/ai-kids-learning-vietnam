import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { CreatureSoundKind, SoundName } from '../types';
import { useSettings } from './SettingsContext';
import { getVoiceStatus, pickVoice, shouldSpeak, type VoiceStatus } from '../utils/speech';

interface SoundContextValue {
  play: (name: SoundName) => void;
  /** Speaks text aloud via the Web Speech API with a voice matching `lang`. No-op if
   * unsupported, muted, or the device has no voice for that language (text stays on screen). */
  speak: (text: string, lang?: string) => void;
  /** Whether this device can read a language aloud — used for parent notices / fallbacks. */
  voiceStatus: (lang: string) => VoiceStatus;
  /** Plays a single pitched note — used by the Music Room's piano-style instruments. */
  playNote: (freq: number, timbre?: 'piano' | 'bell' | 'pluck') => void;
  /** Plays a short percussive hit — used by the Music Room's drum pads. */
  playDrum: (kind: 'kick' | 'snare' | 'bell') => void;
  /** Plays a stylized, synthesized creature sound — not a real recording, but distinguishable from every other creature — for the "Guess the Sound" game. */
  playCreatureSound: (kind: CreatureSoundKind) => void;
}

const SoundReactContext = createContext<SoundContextValue | undefined>(undefined);

function playTone(
  ctx: BaseAudioContext,
  destination: AudioNode,
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.12
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peakGain, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtor = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtor();
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const play = useCallback(
    (name: SoundName) => {
      if (!settings.soundOn) return;
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dest = ctx.destination;

      switch (name) {
        case 'tap':
          playTone(ctx, dest, 520, now, 0.08, 'sine', 0.08);
          break;
        case 'gentle':
          playTone(ctx, dest, 392, now, 0.15, 'sine', 0.09);
          playTone(ctx, dest, 330, now + 0.12, 0.18, 'sine', 0.08);
          break;
        case 'success':
          playTone(ctx, dest, 523.25, now, 0.12, 'triangle', 0.1);
          playTone(ctx, dest, 659.25, now + 0.1, 0.12, 'triangle', 0.1);
          playTone(ctx, dest, 783.99, now + 0.2, 0.22, 'triangle', 0.11);
          break;
        case 'welcome':
          playTone(ctx, dest, 392, now, 0.16, 'sine', 0.09);
          playTone(ctx, dest, 493.88, now + 0.15, 0.16, 'sine', 0.09);
          playTone(ctx, dest, 587.33, now + 0.3, 0.28, 'sine', 0.1);
          break;
        case 'sparkle':
          playTone(ctx, dest, 1046.5, now, 0.06, 'sine', 0.06);
          playTone(ctx, dest, 1318.5, now + 0.05, 0.08, 'sine', 0.06);
          break;
        default:
          break;
      }
    },
    [settings.soundOn, getCtx]
  );

  // Voice list loads asynchronously in Chrome/Edge (fires 'voiceschanged'); null = no Web Speech.
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(() =>
    typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : null
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener?.('voiceschanged', update);
    return () => synth.removeEventListener?.('voiceschanged', update);
  }, []);

  const voiceStatus = useCallback((lang: string) => getVoiceStatus(voices, lang), [voices]);

  const speak = useCallback(
    (text: string, lang = 'vi-VN') => {
      if (!settings.soundOn) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (!shouldSpeak(getVoiceStatus(voices, lang))) return;
      window.speechSynthesis.cancel(); // don't let utterances pile up if tapped rapidly
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      const voice = voices ? pickVoice(voices, lang) : undefined;
      if (voice) utterance.voice = voice;
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    },
    [settings.soundOn, voices]
  );

  const playNote = useCallback(
    (freq: number, timbre: 'piano' | 'bell' | 'pluck' = 'piano') => {
      if (!settings.soundOn) return;
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dest = ctx.destination;
      if (timbre === 'bell') {
        playTone(ctx, dest, freq, now, 0.9, 'sine', 0.12);
        playTone(ctx, dest, freq * 2, now, 0.5, 'sine', 0.04);
      } else if (timbre === 'pluck') {
        playTone(ctx, dest, freq, now, 0.25, 'sawtooth', 0.07);
      } else {
        playTone(ctx, dest, freq, now, 0.45, 'triangle', 0.11);
      }
    },
    [settings.soundOn, getCtx]
  );

  const playDrum = useCallback(
    (kind: 'kick' | 'snare' | 'bell') => {
      if (!settings.soundOn) return;
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dest = ctx.destination;

      if (kind === 'kick') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (kind === 'snare') {
        const bufferSize = Math.floor(ctx.sampleRate * 0.2);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        noise.connect(gain);
        gain.connect(dest);
        noise.start(now);
      } else {
        playTone(ctx, dest, 1046.5, now, 0.5, 'sine', 0.12);
      }
    },
    [settings.soundOn, getCtx]
  );

  const playCreatureSound = useCallback(
    (kind: CreatureSoundKind) => {
      if (!settings.soundOn) return;
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dest = ctx.destination;

      const glide = (start: number, points: [number, number][], type: OscillatorType, peak: number, total: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(points[0][1], start);
        for (const [t, f] of points.slice(1)) osc.frequency.linearRampToValueAtTime(f, start + t);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.08, total * 0.2));
        gain.gain.exponentialRampToValueAtTime(0.0001, start + total);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + total + 0.05);
      };

      switch (kind) {
        case 'cow':
          glide(now, [[0, 150], [0.5, 120]], 'sine', 0.15, 0.6);
          break;
        case 'dog':
          playTone(ctx, dest, 200, now, 0.12, 'triangle', 0.14);
          playTone(ctx, dest, 190, now + 0.18, 0.12, 'triangle', 0.14);
          break;
        case 'cat':
          glide(now, [[0, 300], [0.2, 500], [0.4, 280]], 'sine', 0.13, 0.45);
          break;
        case 'duck':
          playTone(ctx, dest, 350, now, 0.15, 'sawtooth', 0.09);
          playTone(ctx, dest, 340, now + 0.2, 0.15, 'sawtooth', 0.09);
          break;
        case 'sheep':
          glide(now, [[0, 220], [0.15, 260], [0.3, 210]], 'sawtooth', 0.1, 0.4);
          break;
        case 'chicken':
          playTone(ctx, dest, 700, now, 0.08, 'triangle', 0.1);
          playTone(ctx, dest, 800, now + 0.1, 0.08, 'triangle', 0.1);
          playTone(ctx, dest, 750, now + 0.2, 0.1, 'triangle', 0.1);
          break;
        default:
          break;
      }
    },
    [settings.soundOn, getCtx]
  );

  return <SoundReactContext.Provider value={{ play, speak, voiceStatus, playNote, playDrum, playCreatureSound }}>{children}</SoundReactContext.Provider>;
}

export function useSound() {
  const ctx = useContext(SoundReactContext);
  if (!ctx) throw new Error('useSound must be used within SoundProvider');
  return ctx;
}
