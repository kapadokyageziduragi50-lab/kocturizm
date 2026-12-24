"use client";

import { useEffect, useRef, useState } from "react";
import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/** Güven bandı: ekrana girince belirir, onay simgesi yaylanarak açılır, üzerinden periyodik ışık geçer. */
export function TrustBanner({ eyebrow, text, className }: { eyebrow: string; text: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-seen={seen} className={cn("trust-banner relative flex items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-navy to-navy-light p-4 text-white shadow-md sm:p-5", className)}>
      <span className="trust-sheen" aria-hidden />
      <span className="trust-icon relative inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-emerald-600 shadow-inner">
        <span className="trust-ring" aria-hidden />
        <BadgeCheck className="size-7" aria-hidden />
      </span>
      <div className="relative">
        <p className="trust-line text-xs font-bold uppercase tracking-wider text-sky-200" style={{ "--d": "250ms" } as React.CSSProperties}>{eyebrow}</p>
        <p className="trust-line mt-0.5 text-base font-extrabold leading-snug sm:text-lg" style={{ "--d": "420ms" } as React.CSSProperties}>{text}</p>
      </div>
    </div>
  );
}
