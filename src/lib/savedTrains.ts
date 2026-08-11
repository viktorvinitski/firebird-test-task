'use client';

import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'savedTrainIds';

const listeners = new Set<() => void>();
const EMPTY_IDS: string[] = [];

let cachedRaw: string | null = null;
let cachedIds: string[] = EMPTY_IDS;

function getSnapshot(): string[] {
  if (typeof window === 'undefined') return EMPTY_IDS;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedIds = raw ? (JSON.parse(raw) as string[]) : EMPTY_IDS;
    } catch {
      cachedIds = EMPTY_IDS;
    }
  }
  return cachedIds;
}

function getServerSnapshot(): string[] {
  return EMPTY_IDS;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep tabs in sync if the same browser has the app open twice.
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function writeSavedIds(ids: string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  listeners.forEach((listener) => listener());
}

/**
 * No accounts/sync yet (planned for next quarter), so "save for later" is
 * kept per-browser in localStorage rather than a backend list.
 */
export function useSavedTrains() {
  const savedIds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const toggleSaved = useCallback(
    (id: string) => {
      const next = savedIds.includes(id)
        ? savedIds.filter((savedId) => savedId !== id)
        : [...savedIds, id];
      writeSavedIds(next);
    },
    [savedIds],
  );

  return { savedIds, isSaved, toggleSaved };
}
