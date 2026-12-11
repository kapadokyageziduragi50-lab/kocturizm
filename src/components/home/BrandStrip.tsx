import Image from "next/image";
import { brands } from "@/data/brands";
import { getCompany } from "@/lib/site-settings";
import { TursabBadge } from "@/components/shared/TursabBadge";

/** Ana sayfadaki marka şeridi: 15. yıl logosu, "Markalarımız" (eşit kutularda yan yana gri logolar) ve TÜRSAB güvencesi. */
export function BrandStrip() {
  const company = getCompany();
  return (
    <section aria-label="Markalarımız" className="flex flex-col items-center gap-5 rounded-3xl border border-slate-200 bg-white px-4 py-5 shadow-sm sm:px-6">
      <div className="flex flex-col items-center gap-5 xl:flex-row">
        <Image src="/img/logo-15-yil.webp" alt={`${company.agencyName} logosu, 15. yıl`} width={1200} height={206} className="h-12 w-auto shrink-0 sm:h-14" />
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-6 xl:border-l xl:border-slate-200 xl:pl-6">
          <p className="shrink-0 text-sm font-medium text-slate-400">Markalarımız</p>
          <ul className="grid grid-cols-4 items-center gap-3 sm:gap-6">
            {brands.map((b) => {
              const inner = b.logo
                ? <Image src={b.logo} alt={`${b.name} logosu`} fill sizes="128px" className="object-contain" />
                : <span className="flex h-full items-center justify-center text-center text-sm font-extrabold text-slate-500">{b.name}</span>;
              const box = "relative block h-11 w-[70px] transition-opacity hover:opacity-80 sm:h-14 sm:w-32 xl:w-28";
              return (
                <li key={b.name}>
                  {b.href ? <a href={b.href} target="_blank" rel="noopener noreferrer" className={box}>{inner}</a> : <span className={box}>{inner}</span>}
                </li>
              );
            })}
          </ul>
        </div>
        <Image src="/img/markalar/tursab-dds-9956.webp" alt={`TÜRSAB Dijital Doğrulama Sistemi, belge no ${company.tursabBelgeNo}`} width={233} height={105} className="h-16 w-auto shrink-0 xl:ml-2" />
      </div>
      <TursabBadge className="shrink-0" />
    </section>
  );
}
