import { ShieldCheck } from "lucide-react";
import { getCompany } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

export function TursabBadge({ className, dark }: { className?: string; dark?: boolean }) {
  const company = getCompany();
  return (
    <div className={cn("inline-flex items-center gap-3 rounded-xl border px-4 py-3", dark ? "border-white/20 bg-white/10 text-white" : "border-navy/15 bg-white text-navy", className)}>
      <ShieldCheck className={cn("size-8 shrink-0", dark ? "text-white" : "text-navy")} aria-hidden />
      <div className="leading-tight">
        <p className="text-sm font-bold">TÜRSAB Güvencesi</p>
        <p className={cn("text-xs", dark ? "text-white/80" : "text-slate-600")}>
          Belge No: {company.tursabBelgeNo} · {company.tursabGrup} Grubu
        </p>
      </div>
    </div>
  );
}
