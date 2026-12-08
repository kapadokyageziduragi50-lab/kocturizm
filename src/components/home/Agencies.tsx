import { MapPin, Phone } from "lucide-react";
import { getBranches } from "@/lib/site-settings";

export function Agencies() {
  const branches = getBranches();
  return (
    <section id="acentelerimiz" aria-labelledby="acenteler" className="scroll-mt-32">
      <h2 id="acenteler" className="mb-1 text-2xl font-extrabold text-navy">Acentelerimiz</h2>
      <p className="mb-5 text-slate-600">Bizi ofisimizde ziyaret edebilir veya arayabilirsiniz.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {branches.map((b) => (
          <div key={b.city} className="rounded-2xl bg-sky-50 p-5">
            <p className="text-lg font-bold text-navy">{b.city} · {b.name}</p>
            <p className="mt-2 flex gap-2 text-sm text-slate-700"><MapPin className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden />{b.address}</p>
            <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-navy"><Phone className="size-4 text-sky-600" aria-hidden />{b.phone}</a>
          </div>
        ))}
      </div>
    </section>
  );
}
