import { BedDouble, Crown, Gift, Landmark, Leaf, Route, Snowflake, Sun, Tag, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const known: Record<string, { Icon: LucideIcon; cls: string }> = {
  "Popüler Tur": { Icon: Crown, cls: "bg-action" },
  "Kurban Bayramı Turu": { Icon: Gift, cls: "bg-gradient-to-r from-amber-400 via-action to-action-dark ring-2 ring-white/70" },
  "Ramazan Bayramı Turu": { Icon: Gift, cls: "bg-gradient-to-r from-amber-400 via-action to-action-dark ring-2 ring-white/70" },
  "Günübirlik": { Icon: Sun, cls: "bg-gradient-to-r from-amber-400 via-action to-action-dark ring-2 ring-white/70" },
  "Konaklamalı": { Icon: BedDouble, cls: "bg-gradient-to-r from-amber-400 via-action to-action-dark ring-2 ring-white/70" },
  "Doğa Turu": { Icon: Leaf, cls: "bg-action" },
  "Tarihi Tur": { Icon: Landmark, cls: "bg-action" },
  "Kış Turu": { Icon: Snowflake, cls: "bg-navy" },
  "Kültür Turu": { Icon: Landmark, cls: "bg-navy" },
  "Ekstra Avantaj": { Icon: Gift, cls: "bg-violet-600" },
  "Özel Rota": { Icon: Route, cls: "bg-navy" },
};

/** Kart köşesindeki tema rozeti (tur kaydındaki "Etiket" alanı). */
export function TourBadge({ label, className }: { label: string; className?: string }) {
  const { Icon, cls } = known[label] ?? { Icon: Tag, cls: "bg-navy" };
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white shadow", cls, className)}><Icon className="size-3.5" aria-hidden /> {label}</span>;
}
