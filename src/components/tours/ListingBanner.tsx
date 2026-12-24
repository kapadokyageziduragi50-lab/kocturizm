import Image from "next/image";
import type { ReactNode } from "react";

type Variant = "yurtici" | "yurtdisi";
const look: Record<"yurtdisi", { bg: string; h: string }> = {
  yurtdisi: { bg: "#0054bd", h: "sm:h-[180px]" },
};

/** Yurt içi / yurt dışı liste başlığı: iki yanda fotoğraf kolajı, ortada gerçek (düzenlenebilir) metin. */
export function ListingBanner({ variant, icon, title, text, tag }: { variant: Variant; icon: ReactNode; title: string; text: string; tag?: string }) {
  if (variant === "yurtici") return <DomesticBanner icon={icon} title={title} text={text} />;
  const { bg, h } = look[variant];
  const dims = { l: [610, 180], r: [586, 180] };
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

/** Yurt içi liste başlığı: sade; kenarları yumuşakça eriyen fotoğraflar, turuncu alt çizgi ve beyaz kavis. */
function DomesticBanner({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <section className="relative isolate flex min-h-[150px] items-center justify-center overflow-hidden bg-gradient-to-br from-navy to-navy-light text-white sm:min-h-[172px]">
      <Image src="/img/banner-yurtici-sol.webp" alt="" width={620} height={158} priority className="pointer-events-none absolute inset-y-0 left-0 -z-10 hidden h-full w-[36%] object-cover object-left [mask-image:linear-gradient(to_right,black_45%,transparent)] md:block" />
      <Image src="/img/banner-yurtici-sag.webp" alt="" width={567} height={158} priority className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden h-full w-[36%] object-cover object-right [mask-image:linear-gradient(to_left,black_45%,transparent)] md:block" />
      <div className="flex max-w-xl flex-col items-center px-4 pb-8 pt-4 text-center">
        <h1 className="flex items-center gap-2.5 text-3xl font-extrabold tracking-tight sm:text-4xl [&_svg]:size-7 sm:[&_svg]:size-8">{icon}{title}</h1>
        <span aria-hidden className="mt-2 h-1 w-16 rounded-full bg-gradient-to-r from-orange-300 via-action to-action-dark" />
        <p className="mt-2 text-sm text-white/90 sm:text-base">{text}</p>
      </div>
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-px h-4 w-full text-white sm:h-6">
        <path d="M0,30 Q360,120 720,70 T1440,40 L1440,120 L0,120 Z" fill="currentColor" />
      </svg>
    </section>
  );
}
