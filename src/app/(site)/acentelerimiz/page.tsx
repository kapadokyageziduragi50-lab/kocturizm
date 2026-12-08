import type { Metadata } from "next";
import { MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { getBranches } from "@/lib/site-settings";

export const metadata: Metadata = { title: "Acentelerimiz" };

export default function AgenciesPage() {
  const branches = getBranches();
  return (
    <>
      <PageHero title="Acentelerimiz" crumb="Acentelerimiz" description="Ofisimizi ziyaret edin veya bizi arayın." />
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-10 md:grid-cols-3">
        {branches.map((b) => (
          <div key={b.city} className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-xl font-bold text-navy">{b.city}</p><p className="text-sm text-slate-500">{b.name}</p>
            <p className="mt-3 flex gap-2 text-sm text-slate-700"><MapPin className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden />{b.address}</p>
            <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy"><Phone className="size-4 text-sky-600" aria-hidden />{b.phone}</a>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`} target="_blank" rel="noopener noreferrer" className="mt-2 flex h-11 items-center justify-center rounded-xl border-2 border-navy text-sm font-bold text-navy hover:bg-navy hover:text-white">Yol Tarifi Al</a>
          </div>
        ))}
      </div>
    </>
  );
}
