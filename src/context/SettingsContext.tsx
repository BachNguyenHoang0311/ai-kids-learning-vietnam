import { createContext, useContext, type ReactNode } from 'react';
import type { AppSettings, ParentGateMode } from '../types';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../data/constants';
import { useLocalStorage } from '../hooks';

interface SettingsContextValue {
  settings: AppSettings;
  toggleSound: () => void;
  toggleMusic: () => void;
  toggleNightMode: () => void;
  toggleAI: () => void;
  setParentGateMode: (mode: ParentGateMode) => void;
  /** Stores a locally-hashed PIN — never the plaintext digits themselves. */
  setParentPin: (pin: string) => void;
  clearParentPin: () => void;
}

const SettingsReactContext = createContext<SettingsContextValue | undefined>(undefined);

/** A small, dependency-free digest so the PIN is never kept in plain text in localStorage.
 * This is a convenience gate for a shared family device, not bank-grade security. */
function hashPin(pin: string): string {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    hash = (hash * 31 + pin.charCodeAt(i)) >>> 0;
  }
  return `p${hash.toString(36)}`;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settingsRaw, setSettings] = useLocalStorage<AppSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
  // Normalize — older saves (pre-Phase-9) won't have these fields yet.
  const settings: AppSettings = { ...DEFAULT_SETTINGS, ...settingsRaw };

  const toggleSound = () => setSettings((s) => ({ ...DEFAULT_SETTINGS, ...s, soundOn: !s.soundOn }));
  const toggleMusic = () => setSettings((s) => ({ ...DEFAULT_SETTINGS, ...s, musicOn: !s.musicOn }));
  const toggleNightMode = () => setSettings((s) => ({ ...DEFAULT_SETTINGS, ...s, nightMode: !s.nightMode }));
  const toggleAI = () => setSettings((s) => ({ ...DEFAULT_SETTINGS, ...s, aiEnabled: !s.aiEnabled }));
  const setParentGateMode = (mode: ParentGateMode) => setSettings((s) => ({ ...DEFAULT_SETTINGS, ...s, parentGateMode: mode }));
  const setParentPin = (pin: string) => setSettings((s) => ({ ...DEFAULT_SETTINGS, ...s, parentPinHash: hashPin(pin) }));
  const clearParentPin = () =>
    setSettings((s) => {
      const next = { ...DEFAULT_SETTINGS, ...s, parentGateMode: 'hold' as ParentGateMode };
      delete next.parentPinHash;
      return next;
    });

  return (
    <SettingsReactContext.Provider
      value={{ settings, toggleSound, toggleMusic, toggleNightMode, toggleAI, setParentGateMode, setParentPin, clearParentPin }}
    >
      {children}
    </SettingsReactContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsReactContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}

/** Exported so ParentZone's PIN-entry gate can verify an attempt without importing the hash logic twice. */
export function verifyPin(pin: string, hash: string | undefined): boolean {
  if (!hash) return false;
  return hashPin(pin) === hash;
}
