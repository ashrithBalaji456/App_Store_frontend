import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { ApplicationType, Platform } from '../types/api';

export interface SavedLibraryItem {
  slug: string;
  name: string;
  iconUrl?: string;
  categoryName?: string;
  applicationType: ApplicationType;
  supportedPlatforms: Platform[];
  savedAt: string;
  /**
   * Optional user-recorded version installed or tracked by the user.
   * Never automatically detected from the OS/device.
   */
  notedVersion?: string;
}

interface LibraryContextValue {
  items: SavedLibraryItem[];
  isSaved: (slug: string) => boolean;
  saveApp: (item: Omit<SavedLibraryItem, 'savedAt'>) => void;
  removeApp: (slug: string) => void;
  toggleApp: (item: Omit<SavedLibraryItem, 'savedAt'>) => void;
  updateNotedVersion: (slug: string, version?: string) => void;
}

const LIBRARY_STORAGE_KEY = 'ashrith_store_library_v1';

const LibraryContext = createContext<LibraryContextValue | undefined>(undefined);

function loadLibrary(): SavedLibraryItem[] {
  try {
    const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedLibraryItem[]) : [];
  } catch {
    return [];
  }
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SavedLibraryItem[]>(loadLibrary);

  useEffect(() => {
    try {
      localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota failures
    }
  }, [items]);

  const isSaved = useCallback(
    (slug: string) => items.some((item) => item.slug === slug),
    [items]
  );

  const saveApp = useCallback((item: Omit<SavedLibraryItem, 'savedAt'>) => {
    setItems((prev) => {
      if (prev.some((existing) => existing.slug === item.slug)) {
        return prev;
      }
      return [{ ...item, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const removeApp = useCallback((slug: string) => {
    setItems((prev) => prev.filter((item) => item.slug !== slug));
  }, []);

  const toggleApp = useCallback((item: Omit<SavedLibraryItem, 'savedAt'>) => {
    setItems((prev) => {
      if (prev.some((existing) => existing.slug === item.slug)) {
        return prev.filter((existing) => existing.slug !== item.slug);
      }
      return [{ ...item, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const updateNotedVersion = useCallback((slug: string, version?: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.slug === slug
          ? { ...item, notedVersion: version?.trim() ? version.trim() : undefined }
          : item
      )
    );
  }, []);

  return (
    <LibraryContext.Provider
      value={{ items, isSaved, saveApp, removeApp, toggleApp, updateNotedVersion }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within LibraryProvider');
  }
  return ctx;
}
