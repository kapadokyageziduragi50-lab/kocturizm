import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { getLegalDoc } from "@/data/legal";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/bilgilendirme/[slug]">): Promise<Metadata> {
  const d = getLegalDoc((await params).slug);
  return d ? { title: d.title } : {};
}

export default async function LegalPage({ params }: PageProps<"/bilgilendirme/[slug]">) {
  const doc = getLegalDoc((await params).slug);
  if (!doc) notFound();
  return (
    <>
      <PageHero title={doc.title} crumb={doc.title} />
      <article className="mx-auto max-w-3xl px-4 py-10">
        <p className="mb-8 flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />Bu metin taslaktır ve bilgilendirme amaçlıdır. Yayına almadan önce hukuk danışmanı tarafından incelenmelidir.</p>
        {doc.sections.map((s) => (
          <section key={s.h} className="mb-6">
            <h2 className="mb-2 text-lg font-bold text-navy">{s.h}</h2>
            {s.p.map((t) => <p key={t} className="mb-2 text-slate-700">{t}</p>)}
          </section>
        ))}
      </article>
    </>
  );
}
