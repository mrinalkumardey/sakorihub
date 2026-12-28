"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Lang } from "@/lib/i18n";

const SAVED_KEY = "sakorihub:saved";
const LANG_KEY = "sakorihub:lang";
const EMPTY_SAVED: string[] = [];

type Listener = () => void;
type Unsubscribe = () => void;

interface RawStore {
  subscribe: (listener: Listener) => Unsubscribe;
  getRaw: () => string | null;
  setRaw: (raw: string) => void;
}

/**
 * A tiny localStorage-backed store.
 *
 * - The first read hydrates lazily from localStorage (never during SSR,
 *   because `getServerSnapshot` is used there).
 * - Writes go through to localStorage on a best-effort basis and notify
 *   subscribers, so blocked storage (private mode) still works in memory.
 * - Other tabs stay in sync through `storage` events.
 */
function createRawStore(key: string): RawStore {
  const listeners = new Set<Listener>();
  let loaded = false;
  let raw: string | null = null;

  return {
    getRaw() {
      if (!loaded) {
        try {
          raw = window.localStorage.getItem(key);
        } catch {
          raw = null;
        }
        loaded = true;
      }
      return raw;
    },
    setRaw(next) {
      raw = next;
      loaded = true;
      try {
        window.localStorage.setItem(key, next);
      } catch {
        /* storage blocked — keep the in-memory value */
      }
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);

      const onStorage = (event: StorageEvent) => {
        if (event.key !== null && event.key !== key) return;
        raw = event.newValue;
        loaded = true;
        listener();
      };
      window.addEventListener("storage", onStorage);

      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}

const savedStore = createRawStore(SAVED_KEY);
const langStore = createRawStore(LANG_KEY);

/* ---------------------------------------------------------------- *
 * Saved job ids
 * ---------------------------------------------------------------- */

function parseSavedIds(raw: string | null): string[] {
  if (!raw) return EMPTY_SAVED;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_SAVED;
    const ids = parsed.filter((id): id is string => typeof id === "string");
    return ids.length > 0 ? ids : EMPTY_SAVED;
  } catch {
    return EMPTY_SAVED;
  }
}

/** Cached so the snapshot keeps the same reference until the raw value changes. */
let savedSnapshotRaw: string | null = null;
let savedSnapshot: string[] = EMPTY_SAVED;

function getSavedSnapshot(): string[] {
  const raw = savedStore.getRaw();
  if (raw !== savedSnapshotRaw) {
    savedSnapshotRaw = raw;
    savedSnapshot = parseSavedIds(raw);
  }
  return savedSnapshot;
}

function getServerSavedSnapshot(): string[] {
  return EMPTY_SAVED;
}

/** `[savedIds, toggleSaved]` — bookmarks survive reloads and sync across tabs. */
export function useSavedJobIds(): [string[], (id: string) => void] {
  const savedIds = useSyncExternalStore(
    savedStore.subscribe,
    getSavedSnapshot,
    getServerSavedSnapshot,
  );

  const toggleSaved = useCallback((id: string) => {
    const current = getSavedSnapshot();
    const next = current.includes(id)
      ? current.filter((savedId) => savedId !== id)
      : [...current, id];
    savedStore.setRaw(JSON.stringify(next));
  }, []);

  return [savedIds, toggleSaved];
}

/* ---------------------------------------------------------------- *
 * Language preference
 * ---------------------------------------------------------------- */

function parseLang(raw: string | null): Lang {
  return raw === "as" ? "as" : "en";
}

function getLangSnapshot(): Lang {
  return parseLang(langStore.getRaw());
}

function getServerLangSnapshot(): Lang {
  return "en";
}

/** `[lang, setLang]` — defaults to English on the server, remembers the visitor's choice. */
export function useStoredLang(): [Lang, (next: Lang) => void] {
  const lang = useSyncExternalStore(
    langStore.subscribe,
    getLangSnapshot,
    getServerLangSnapshot,
  );

  const setLang = useCallback((next: Lang) => {
    langStore.setRaw(next);
  }, []);

  return [lang, setLang];
}
