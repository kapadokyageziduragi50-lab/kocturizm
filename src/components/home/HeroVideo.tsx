"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Ana sayfa üst alanında arka plan videoları: farklı illerden kısa, sessiz klipler sırayla ve yumuşak geçişle oynar.
 * İki video katmanı dönüşümlü kullanılır: biri oynarken sıradaki arka planda hazırlanır, bitince diğerine geçilir.
 * Hareket azaltma / veri tasarrufu açıksa ya da tarayıcı oynatamazsa hiç gösterilmez, alttaki fotoğraflar görünür.
 * Kaynaklar (Wikimedia Commons, CC BY 3.0; kısaltıldı, kırpıldı, sıkıştırıldı) site alt bilgisindeki notta belirtilir:
 *  - Kapadokya, Pamukkale, Mardin: Yasin İlcebay · İstanbul: Yiğit Karakuş
 */
const CLIPS = [
  "/video/kapadokya-hero-v2.webm",
  "/video/istanbul-hero.webm",
  "/video/pamukkale-hero.webm",
  "/video/mardin-hero.webm",
];

export function HeroVideo() {
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);
  const clipOf = useRef<[number, number]>([0, 1]); // her katmanda hangi klip yüklü
  const [active, setActive] = useState<0 | 1 | null>(null);
  const [show, setShow] = useState(true);
  const vid = (l: 0 | 1) => (l === 0 ? a.current : b.current);

  const load = (layer: 0 | 1, clip: number) => {
    const v = vid(layer); if (!v) return;
    clipOf.current[layer] = clip;
    v.setAttribute("src", CLIPS[clip]);
    v.load();
  };

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    // Hareket azaltma / veri tasarrufu: video hiç indirilmez, fotoğraflar kalır
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || conn?.saveData) return;
    load(0, 0);
    // AbortError (ör. geliştirmede efektin iki kez çalışması yeni yüklemeyi başlatır) gizleme sebebi değildir
    a.current?.play().catch((e: DOMException) => { if (e.name !== "AbortError") setShow(false); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPlaying = (layer: 0 | 1) => {
    setActive(layer);
    // Diğer katman solarken içeriği değişmesin: geçiş bitince sıradaki klibi hazırla
    const other = (1 - layer) as 0 | 1;
    const next = (clipOf.current[layer] + 1) % CLIPS.length;
    window.setTimeout(() => load(other, next), 1200);
  };

  const onEnded = (layer: 0 | 1) => {
    const other = vid((1 - layer) as 0 | 1);
    if (!other || CLIPS.length < 2) { vid(layer)?.play(); return; }
    other.play().catch(() => vid(layer)?.play());
  };

  if (!show) return null;
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      {([0, 1] as const).map((i) => (
        <video key={i} ref={i === 0 ? a : b} muted playsInline preload="none"
          onPlaying={() => onPlaying(i)} onEnded={() => onEnded(i)} onError={() => { if (active === null) setShow(false); }}
          className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-1000", active === i ? "opacity-100" : "opacity-0")} />
      ))}
      <div className={cn("absolute inset-0 bg-gradient-to-b from-navy/45 via-navy/15 to-navy/40 transition-opacity duration-1000", active !== null ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
