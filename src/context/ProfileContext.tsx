import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ChildProfile } from '../types';
import { DEFAULT_PROFILE, STORAGE_KEYS } from '../data/constants';
import { useLocalStorage } from '../hooks';
import { computeAgeLabel } from '../utils';

interface ProfileContextValue {
  profile: ChildProfile;
  ageLabel: string;
  setName: (name: string) => void;
  setBirthday: (iso: string) => void;
  /** Used only by Parent Mode's "Import Backup" (item 18). */
  replaceProfile: (profile: ChildProfile) => void;
}

const ProfileReactContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useLocalStorage<ChildProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE);

  const setName = (name: string) => setProfile((p) => ({ ...p, name }));
  const setBirthday = (birthday: string) => setProfile((p) => ({ ...p, birthday }));
  const ageLabel = useMemo(() => computeAgeLabel(profile.birthday), [profile.birthday]);

  return (
    <ProfileReactContext.Provider value={{ profile, ageLabel, setName, setBirthday, replaceProfile: setProfile }}>
      {children}
    </ProfileReactContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileReactContext);
  if (!ctx) throw new Error('useProfile must be used within ProfileProvider');
  return ctx;
}
