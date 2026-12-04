import { createContext, useContext, type ReactNode } from 'react';
import type { GalleryEntry } from '../types';
import { STORAGE_KEYS } from '../data/constants';
import { useLocalStorage } from '../hooks';

interface GalleryState {
  entries: GalleryEntry[];
}

const DEFAULT_GALLERY: GalleryState = { entries: [] };

interface GalleryContextValue {
  entries: GalleryEntry[];
  save: (entry: Omit<GalleryEntry, 'id' | 'date'>) => void;
  rename: (id: string, title: string) => void;
  remove: (id: string) => void;
  /** Used only by Parent Mode's "Reset Progress" (item 19). */
  clear: () => void;
  /** Used only by Parent Mode's "Import Backup" (item 18). */
  importEntries: (entries: GalleryEntry[]) => void;
}

const GalleryReactContext = createContext<GalleryContextValue | undefined>(undefined);

export function GalleryProvider({ children }: { children: ReactNode }) {
  const [gallery, setGallery] = useLocalStorage<GalleryState>(STORAGE_KEYS.gallery, DEFAULT_GALLERY);

  const save = (entry: Omit<GalleryEntry, 'id' | 'date'>) => {
    const newEntry: GalleryEntry = {
      ...entry,
      id: `art-${Date.now()}-${Math.round(Math.random() * 1000)}`,
      date: new Date().toISOString(),
    };
    setGallery((g) => ({ entries: [newEntry, ...g.entries].slice(0, 60) }));
  };

  const rename = (id: string, title: string) => {
    setGallery((g) => ({ entries: g.entries.map((e) => (e.id === id ? { ...e, title } : e)) }));
  };

  const remove = (id: string) => {
    setGallery((g) => ({ entries: g.entries.filter((e) => e.id !== id) }));
  };

  const clear = () => setGallery(DEFAULT_GALLERY);
  const importEntries = (entries: GalleryEntry[]) => setGallery({ entries });

  return (
    <GalleryReactContext.Provider value={{ entries: gallery.entries, save, rename, remove, clear, importEntries }}>{children}</GalleryReactContext.Provider>
  );
}

export function useGallery() {
  const ctx = useContext(GalleryReactContext);
  if (!ctx) throw new Error('useGallery must be used within GalleryProvider');
  return ctx;
}
