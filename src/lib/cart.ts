"use client";

import { useMemo } from "react";
import { createListStore } from "./local-list";

/** Sepet: tarayıcıda saklanır ("slug|tarih|yetişkin|çocuk"). Her tur için rezervasyon ayrı tamamlanır. */
export interface CartItem { slug: string; date: string; people: number; /** çocuk sayısı (people yalnızca yetişkindir) */ children?: number }
const store = createListStore("nigkoc-sepet", 20);
const enc = (i: CartItem) => `${i.slug}|${i.date}|${i.people}${i.children ? `|${i.children}` : ""}`;
const dec = (s: string): CartItem | null => { const [slug, date, p, c] = s.split("|"); const people = Math.floor(Number(p)); const children = Math.max(0, Math.min(9, Math.floor(Number(c)) || 0)); return slug && /^\d{4}-\d{2}-\d{2}$/.test(date ?? "") && people >= 1 && people <= 60 ? { slug, date, people, children } : null; };

export function useCart(): CartItem[] {
  const raw = store.useList();
  return useMemo(() => raw.map(dec).filter((x): x is CartItem => !!x), [raw]);
}
/** Aynı tur+tarih varsa üzerine yazar. */
export function addToCart(item: CartItem) {
  const rest = store.get().filter((s) => { const d = dec(s); return !(d && d.slug === item.slug && d.date === item.date); });
  store.set([enc(item), ...rest]);
}
export function setCartPeople(item: CartItem, people: number) {
  store.set(store.get().map((s) => { const d = dec(s); return d && d.slug === item.slug && d.date === item.date ? enc({ ...d, people }) : s; }));
}
export function removeFromCart(item: CartItem) {
  store.set(store.get().filter((s) => { const d = dec(s); return !(d && d.slug === item.slug && d.date === item.date); }));
}
export const clearCart = () => store.clear();
