import Image from "next/image";
import type { ReactNode } from "react";

type Variant = "yurtici" | "yurtdisi";
const look: Record<Variant, { bg: string; h: string }> = {
  yurtici: { bg: "#0a5390", h: "sm:h-[158px]" },
  yurtdisi: { bg: "#0054bd", h: "sm:h-[180px]" },
};

/** Yurt içi / yurt dışı liste başlığı: iki yanda fotoğraf kolajı, ortada gerçek (düzenlenebilir) metin. */
export function ListingBanner({ variant, icon, title, text, tag }: { variant: Variant; icon: ReactNode; title: string; text: string; tag?: string }) {
  const { bg, h } = look[variant];
  const dims = variant === "yurtici" ? { l: [620, 158], r: [567, 158] } : { l: [610, 180], r: [586, 180] };
  return (
    <section className={`relative isolate flex min-h-[150px] items-center justify-center overflow-hidden text-white ${h}`} style={{ backgroundColor: bg }}>
      <Image src={`/img/banner-${variant}-sol.webp`} alt="" width={dims.l[0]} height={dims.l[1]} priority className="pointer-events-none absolute left-0 top-0 -z-10 hidden h-full w-auto max-w-[42%] object-cover object-left sm:block" />
      <Image src={`/img/banner-${variant}-sag.webp`} alt="" width={dims.r[0]} height={dims.r[1]} priority className="pointer-events-none absolute right-0 top-0 -z-10 hidden h-full w-auto max-w-[42%] object-cover object-right sm:block" />
      <div className="flex max-w-xl flex-col items-center px-4 py-5 text-center">
        <h1 className="flex items-center gap-3 text-3xl font-extrabold sm:text-4xl">{icon}{title}</h1>
        {tag && <p className="-rotate-1 mt-2 rounded-md bg-action px-5 py-1 text-lg font-extrabold italic shadow-lg sm:text-xl">{tag}</p>}
        <p className="mt-2 text-sm text-white/95 sm:text-base">{text}</p>
      </div>
    </section>
  );
}
