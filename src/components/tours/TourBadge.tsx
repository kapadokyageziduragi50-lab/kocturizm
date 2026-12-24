import { BedDouble, Crown, Gift, Landmark, Leaf, Route, Snowflake, Sun, Tag, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { isDayTrip, isRegularTour, type Tour } from "@/data/tours";

const known: Record<string, { Icon: LucideIcon; cls: string }> = {
  "Popüler Tur": { Icon: Crown, cls: "bg-action" },
  "Kurban Bayramı Turu": { Icon: Gift, cls: "bg-gradient-to-r from-amber-500 via-action to-action-dark" },
  "Ramazan Bayramı Turu": { Icon: Gift, cls: "bg-gradient-to-r from-amber-500 via-action to-action-dark" },
  "Günübirlik": { Icon: Sun, cls: "bg-white text-navy [text-shadow:none]" },
  "Konaklamalı": { Icon: BedDouble, cls: "bg-white text-navy [text-shadow:none]" },
  "Doğa Turu": { Icon: Leaf, cls: "bg-action" },
  "Tarihi Tur": { Icon: Landmark, cls: "bg-action" },
  "Kış Turu": { Icon: Snowflake, cls: "bg-navy" },
  "Kültür Turu": { Icon: Landmark, cls: "bg-navy" },
  "Ekstra Avantaj": { Icon: Gift, cls: "bg-violet-600" },
  "Özel Rota": { Icon: Route, cls: "bg-navy" },
};

const typeChip: Record<string, string> = {
  "Günübirlik": "bg-gradient-to-br from-orange-400 to-action-dark",
  "Konaklamalı": "bg-gradient-to-br from-navy-light to-navy",
};

/** Kart köşesindeki tema rozeti (tur kaydındaki "Etiket" alanı). */
export function TourBadge({ label, className }: { label: string; className?: string }) {
  const { Icon, cls } = known[label] ?? { Icon: Tag, cls: "bg-navy" };
  const chip = typeChip[label];
  // Günübirlik / Konaklamalı: beyaz cam görünümlü etiket, renkli yuvarlak simge çipi
  if (chip) return (
    <span className={cn("inline-flex items-center gap-2 rounded-full bg-white/95 py-1 pl-1 pr-3.5 text-xs font-extrabold tracking-wide text-navy shadow-lg ring-1 ring-black/5 backdrop-blur", className)}>
      <span className={cn("inline-flex size-6 items-center justify-center rounded-full text-white shadow-inner", chip)}><Icon className="size-3.5" aria-hidden /></span>
      {label}
    </span>
  );
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold tracking-wide text-white shadow-md [text-shadow:0_1px_2px_rgb(0_0_0/0.3)]", cls, className)}><Icon className="size-3.5" aria-hidden />{label}</span>;
}

/** Kartta gösterilecek rozet: konaklamasız turlar "Günübirlik", gecelemeli turlar "Konaklamalı" (eski "Günübirlik Tur"/"Butik Tur" etiketleri bunun yerine geçer); özel etiket (Bayram vb.) önceliklidir. */
export function tourBadgeLabel(tour: Tour, popular?: boolean) {
  const typeBadge = isDayTrip(tour) ? "Günübirlik" : tour.nights > 0 && isRegularTour(tour) ? "Konaklamalı" : "";
  const own = tour.badge && !["Günübirlik Tur", "Butik Tur"].includes(tour.badge) ? tour.badge : "";
  return own || typeBadge || (popular ? "Popüler Tur" : "");
}
