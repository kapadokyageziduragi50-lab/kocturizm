import Image from "next/image";
import { brands } from "@/data/brands";
import { getCompany } from "@/lib/site-settings";
import { TursabBadge } from "@/components/shared/TursabBadge";

/** Ana sayfadaki marka şeridi: 15. yıl logosu, "Markalarımız" (gri logolar) ve TÜRSAB güvencesi. */
export function BrandStrip() {
  const company = getCompany();
  return (
    <section aria-label="Markalarımız" className="flex flex-col items-center gap-5 rounded-3xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
      <div className="flex flex-col items-center gap-5 lg:flex-row">
        <Image src="/img/logo-15-yil.webp" alt={`${company.agencyName} logosu, 15. yıl`} width={1200} height={206} className="h-12 w-auto shrink-0 sm:h-14" />
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:flex-nowrap lg:border-l lg:border-slate-200 lg:pl-6">
          <p className="shrink-0 text-base font-semibold text-slate-700">Markalarımız</p>
          {brands.map((b) => {
            const inner = b.logo
              ? <Image src={b.logo} alt={`${b.name} logosu`} width={b.width ?? 300} height={b.height ?? 100} className="h-8 w-auto transition-opacity hover:opacity-80 sm:h-9" />
              : <span className="text-lg font-extrabold tracking-tight text-slate-500">{b.name}</span>;
            return b.href
              ? <a key={b.name} href={b.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 shrink-0 items-center">{inner}</a>
              : <span key={b.name} className="inline-flex min-h-11 shrink-0 items-center">{inner}</span>;
          })}
        </div>
      </div>
      <TursabBadge className="shrink-0" />
    </section>
  );
}
