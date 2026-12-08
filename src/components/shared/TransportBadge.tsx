import { Bus, Plane, Route } from "lucide-react";
import { transportLabels, type Transport } from "@/data/tours";
import { cn } from "@/lib/utils";

const style: Record<Transport, { cls: string; Icon: typeof Plane }> = {
  ucak: { cls: "bg-sky-50 text-sky-700 ring-sky-200", Icon: Plane },
  otobus: { cls: "bg-emerald-50 text-emerald-700 ring-emerald-200", Icon: Bus },
  karma: { cls: "bg-amber-50 text-amber-700 ring-amber-200", Icon: Route },
};

export function TransportBadge({ transport, className }: { transport: Transport; className?: string }) {
  const { cls, Icon } = style[transport];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1", cls, className)}>
      <Icon className="size-3.5" aria-hidden /> {transportLabels[transport]}
    </span>
  );
}
