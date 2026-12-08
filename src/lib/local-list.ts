"use client";

import { useMemo, useSyncExternalStore } from "react";

/** localStorage tabanlı, sekmeler arası senkron küçük liste deposu (favori, karşılaştırma, son bakılanlar). */
export function createListStore(key: string, max: number) {
  const evt = `nk-list-${key}`;
  const read = () => { try { return localStorage.getItem(key) ?? "[]"; } catch { return "[]"; } };
  const subscribe = (cb: () => void) => {
    window.addEventListener(evt, cb); window.addEventListener("storage", cb);
    return () => { window.removeEventListener(evt, cb); window.removeEventListener("storage", cb); };
  };
  const write = (list: string[]) => { try { localStorage.setItem(key, JSON.stringify(list.slice(0, max))); } catch { /* depolama kapalı */ } window.dispatchEvent(new Event(evt)); };
  const get = (): string[] => { try { const v = JSON.parse(read()); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; } };
  return {
    useList(): string[] {
      const raw = useSyncExternalStore(subscribe, read, () => "[]");
      return useMemo(() => { try { const v = JSON.parse(raw); return Array.isArray(v) ? v : []; } catch { return []; } }, [raw]);
    },
    toggle(slug: string) { const l = get(); write(l.includes(slug) ? l.filter((x) => x !== slug) : [slug, ...l]); },
    touch(slug: string) { write([slug, ...get().filter((x) => x !== slug)]); },
    clear() { write([]); },
    get,
    set(list: string[]) { write(list); },
    max,
  };
}

export const favorites = createListStore("nigkoc-favoriler", 50);
export const compare = createListStore("nigkoc-karsilastir", 3);
export const recent = createListStore("nigkoc-son-bakilanlar", 8);
