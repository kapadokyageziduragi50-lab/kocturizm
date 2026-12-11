"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Ana sayfa üst alanında arka plan videosu (Kapadokya, 20 sn, sessiz, döngü).
 * Fotoğraf kaydırıcısının üstünde durur; video oynamaya başlayınca yumuşakça belirir. Hareket azaltma / veri tasarrufu
 * açıksa ya da tarayıcı oynatamazsa hiç gösterilmez, alttaki fotoğraflar görünür.
 * Video: Yasin İlcebay, "Cappadocia 4K - TURKEY", Wikimedia Commons, CC BY 3.0 (kısaltıldı, kırpıldı, sıkıştırıldı).
 * Lisans gereği kaynak, site alt bilgisindeki küçük notta belirtilir.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    // Hareket azaltma / veri tasarrufu: video hiç indirilmez (preload="none"), fotoğraflar kalır
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || conn?.saveData) return;
    const v = ref.current; if (!v) return;
    v.play().catch(() => setShow(false));
  }, []);

  if (!show) return null;
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <video ref={ref} muted loop playsInline preload="none" onPlaying={() => setOn(true)} onError={() => setShow(false)}
        className={cn("h-full w-full object-cover transition-opacity duration-1000", on ? "opacity-100" : "opacity-0")}>
        <source src="/video/kapadokya-hero-v2.webm" type="video/webm" />
      </video>
      <div className={cn("absolute inset-0 bg-gradient-to-b from-navy/45 via-navy/15 to-navy/40 transition-opacity duration-1000", on ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
