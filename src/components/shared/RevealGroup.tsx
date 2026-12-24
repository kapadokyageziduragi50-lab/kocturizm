"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Ekrana girince bir kez "görüldü" işareti alır; içindeki .rv-up/.rv-left/.rv-right/.rv-pop/.rv-quick öğeleri (globals.css) sırayla belirir. */
export function RevealGroup({ children, className, threshold = 0.25 }: { children: React.ReactNode; className?: string; threshold?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return <div ref={ref} data-seen={seen} className={cn("rv-group", className)}>{children}</div>;
}
