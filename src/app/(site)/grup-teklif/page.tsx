import type { Metadata } from "next";
import { CheckCircle2, Compass, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { GroupQuoteForm } from "@/components/shared/GroupQuoteForm";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { getCompany, waUrlOf } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Grup Teklif Formu",
  description: "Okul, kurum, dernek ve aile grupları için yurt içi, yurt dışı ve günübirlik tur ile otobüs kiralama teklifi isteyin.",
  alternates: { canonical: "/grup-teklif" },
};

const perks = ["Grubunuza uygun tur seçenekleri", "Esnek tarih ve rota planlaması", "Otobüs / minibüs kiralama ve transfer", "Tercihlerinize özel fiyat teklifi"];

export default async function GroupQuotePage({ searchParams }: PageProps<"/grup-teklif">) {
  const tur = (await searchParams).tur;
  const company = getCompany();
  return (
    <>
      <PageHero title="Grubunuz için teklif isteyin" crumb="Grup Teklifi" description="Seyahat planınızla ilgili bilgileri girin, size uygun seçenekleri birlikte değerlendirelim." />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_360px]">
        <GroupQuoteForm defaultType={tur === "okul" ? "Okul turu" : undefined} />
        <aside className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-navy to-navy-light p-7 text-white shadow-sm lg:self-start">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-white/10"><Compass className="size-7" aria-hidden /></span>
          <p className="mt-6 text-xs font-bold uppercase tracking-wider text-sky-200">Niğkoç Taşımacılık Grup Seyahatleri</p>
          <h2 className="mt-2 text-2xl font-extrabold leading-snug">Grubunuz için en uygun teklifi hazırlayalım.</h2>
          <p className="mt-3 text-sm text-white/80">Yurt içi, yurt dışı, günübirlik turlar ve otobüs kiralama için grup taleplerinizi bize iletebilirsiniz.</p>
          <ul className="mt-6 space-y-3 border-t border-white/15 pt-6 text-sm font-semibold">
            {perks.map((p) => <li key={p} className="flex items-start gap-2.5"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" aria-hidden />{p}</li>)}
          </ul>
          <div className="mt-6 space-y-2 border-t border-white/15 pt-6">
            <a href={waUrlOf(company)} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-bold hover:bg-white/20"><WhatsAppIcon variant="mono" className="size-4" /> WhatsApp: {company.whatsapp}</a>
            <a href={`tel:${company.telefon.replace(/[^\d+]/g, "")}`} className="flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-bold hover:bg-white/20"><Phone className="size-4" aria-hidden /> {company.telefon}</a>
          </div>
        </aside>
      </div>
    </>
  );
}
