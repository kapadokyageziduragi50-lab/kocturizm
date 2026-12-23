import { Mountain, Trees, Landmark, Waves, Bus, Plane, Sun, type LucideIcon } from "lucide-react";
import Image from "next/image";
import type { CategoryId } from "@/data/tours";
import { getTourPhotos } from "@/data/tour-images";
import { cn } from "@/lib/utils";

const art: Record<CategoryId, { grad: string; Icon: LucideIcon }> = {
  kapadokya: { grad: "from-orange-300 via-rose-300 to-amber-200", Icon: Mountain },
  karadeniz: { grad: "from-emerald-500 via-teal-500 to-sky-400", Icon: Trees },
  gap: { grad: "from-amber-400 via-orange-400 to-red-400", Icon: Landmark },
  ege: { grad: "from-sky-400 via-cyan-400 to-blue-500", Icon: Waves },
  marmara: { grad: "from-sky-400 via-cyan-400 to-blue-500", Icon: Waves },
  icanadolu: { grad: "from-amber-300 via-orange-400 to-rose-500", Icon: Landmark },
  antalya: { grad: "from-cyan-400 via-teal-400 to-emerald-500", Icon: Sun },
  istanbul: { grad: "from-slate-500 via-blue-500 to-sky-400", Icon: Landmark },
  kiralama: { grad: "from-blue-500 via-indigo-500 to-blue-900", Icon: Bus },
  bilet: { grad: "from-cyan-400 via-sky-400 to-blue-600", Icon: Plane },
  balkanlar: { grad: "from-indigo-400 via-violet-400 to-purple-600", Icon: Landmark },
  gurcistan: { grad: "from-emerald-400 via-teal-500 to-sky-600", Icon: Waves },
  misir: { grad: "from-amber-300 via-orange-400 to-sky-500", Icon: Sun },
};

/** Tura ait fotoğraf varsa onu, yoksa kategori temalı çizimi gösterir. */
export function TourImage({ category, label, slug, uploaded, className, sizes = "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw", priority }: { category: CategoryId; label: string; slug?: string; uploaded?: string[]; className?: string; sizes?: string; priority?: boolean }) {
  const photo = slug ? getTourPhotos(slug, category, uploaded, label)[0] : undefined;
  if (photo)
    return (
      <div className={cn("relative overflow-hidden bg-slate-200", className)}>
        <Image src={photo.card ?? photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  const { grad, Icon } = art[category];
  return (
    <div role="img" aria-label={label} className={cn("relative flex items-center justify-center overflow-hidden bg-gradient-to-br", grad, className)}>
      <Icon className="size-1/3 text-white/70" strokeWidth={1.2} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,255,255,.35),transparent_45%)]" />
    </div>
  );
}
