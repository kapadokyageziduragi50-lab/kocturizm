import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { getFaqs } from "@/lib/content-store";

export const metadata: Metadata = { title: "Sık Sorulan Sorular" };

export default function FaqPage() {
  const faqs = getFaqs();
  return (
    <>
      <PageHero title="Sık Sorulan Sorular" crumb="SSS" />
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-10">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-xl border bg-white px-5 py-1" open>
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-navy">{f.q}<ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden /></summary>
            <p className="pb-4 text-sm text-slate-600">{f.a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
