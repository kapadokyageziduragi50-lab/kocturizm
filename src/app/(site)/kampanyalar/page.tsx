import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { getCampaigns } from "@/lib/content-store";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Kampanyalar", description: "Güncel erken rezervasyon ve sezon kampanyaları." };

export default function CampaignsPage() {
  const campaigns = getCampaigns();
  return (
    <>
      <PageHero title="Kampanyalar" crumb="Kampanyalar" description="Güncel fırsatları kaçırmayın. Koşullar her kampanyanın altında yer alır." />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 md:grid-cols-2 lg:grid-cols-3">
        {campaigns.length === 0 && <p className="col-span-full rounded-2xl border bg-white p-10 text-center text-slate-600">Şu an yayında kampanya yok.</p>}
        {campaigns.map((c) => (
          <article key={c.slug} className="flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className={cn("flex min-h-52 flex-col justify-center gap-3 bg-gradient-to-br p-6 text-white", c.grad)}>
              <span className={cn("w-fit rounded-full px-3 py-1 text-xs font-extrabold uppercase", c.badgeGradient === "yellow" ? "bg-gradient-to-r from-yellow-200 via-yellow-300 to-amber-400 text-amber-950 shadow-md" : "bg-action")}>{c.badge}</span>
              <h2 className="text-2xl font-extrabold leading-tight">{c.title}</h2>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <p className="text-slate-700">{c.subtitle}</p>
              <p className="text-sm font-semibold text-navy">Son geçerlilik: {formatDate(c.validUntil)}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">{c.conditions.map((x) => <li key={x}>{x}</li>)}</ul>
              <Link href={c.href} className="mt-auto inline-flex h-11 items-center justify-center rounded-xl bg-navy font-bold text-white hover:bg-navy-light">Turları Gör</Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
