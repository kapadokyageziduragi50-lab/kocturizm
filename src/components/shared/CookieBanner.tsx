"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const KEY = "nigkoc-cerez";
const subscribe = (cb: () => void) => { window.addEventListener("cerez-change", cb); return () => window.removeEventListener("cerez-change", cb); };

export function CookieBanner() {
  const value = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY), () => "sunucu");
  if (value !== null) return null;
  const set = (v: string) => { localStorage.setItem(KEY, v); window.dispatchEvent(new Event("cerez-change")); };
  return (
    <div role="dialog" aria-label="Çerez tercihleri" className="fixed inset-x-2 bottom-2 z-50 mx-auto max-w-3xl rounded-2xl border bg-white p-3 shadow-2xl sm:inset-x-3 sm:bottom-3 sm:flex sm:items-center sm:gap-4 sm:p-4">
      <p className="mb-2 flex-1 text-xs text-slate-700 sm:mb-0 sm:text-sm">Deneyiminizi iyileştirmek için çerezler kullanıyoruz. Ayrıntılar için <Link href="/bilgilendirme/gizlilik-ve-cerez-politikasi" className="font-semibold text-navy underline">Gizlilik ve Çerez Politikası</Link>&apos;nı inceleyin.</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => set("zorunlu")} className="h-11 flex-1 rounded-xl border px-4 text-sm font-semibold text-navy sm:flex-none">Yalnızca Zorunlu</button>
        <button type="button" onClick={() => set("hepsi")} className="h-11 flex-1 rounded-xl bg-navy px-4 text-sm font-bold text-white sm:flex-none">Kabul Et</button>
      </div>
    </div>
  );
}
