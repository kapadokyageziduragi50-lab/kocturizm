import { ChevronDown } from "lucide-react";
import { getFaqs } from "@/lib/content-store";

export function Faq() {
  const faqs = getFaqs();
  if (!faqs.length) return null;
  return (
    <section aria-labelledby="sss" className="mx-auto max-w-3xl">
      <h2 id="sss" className="mb-5 text-center text-2xl font-extrabold text-navy">Sık Sorulan Sorular</h2>
      <div className="space-y-3">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-xl border bg-white px-5 py-1">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-navy">{f.q}<ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden /></summary>
            <p className="pb-4 text-sm text-slate-600">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
