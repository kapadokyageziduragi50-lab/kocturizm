"use client";

import { useState } from "react";
import { Globe2, Hotel, Plane } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "tur", label: "Tur", Icon: Globe2 },
  { id: "otel", label: "Otel", Icon: Hotel, isNew: true },
  { id: "ucak", label: "Uçak", Icon: Plane, isNew: true },
];

export function HeroTabs() {
  const [tab, setTab] = useState("tur");
  return (
    <div className="mb-4 flex flex-col items-center gap-2">
      <div role="tablist" aria-label="Arama türü" className="flex rounded-full bg-navy/80 p-1 backdrop-blur">
        {tabs.map(({ id, label, Icon, isNew }) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={cn("relative inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold", tab === id ? "bg-white text-navy" : "text-white/90")}>
            <Icon className="size-4" aria-hidden /> {label}
            {isNew && <span className="absolute -top-2 right-0 rounded-full bg-red-500 px-1.5 text-[9px] font-bold text-white">Yeni</span>}
          </button>
        ))}
      </div>
      {tab !== "tur" && <p role="status" className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-navy">{tab === "otel" ? "Otel" : "Uçak bileti"} rezervasyonu çok yakında! Şimdilik turlarımıza göz atabilirsiniz.</p>}
    </div>
  );
}
