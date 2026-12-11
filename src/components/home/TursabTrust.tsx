import { BadgeCheck, Bus, Flag, ShieldCheck } from "lucide-react";
import { getCompany } from "@/lib/site-settings";

const items = [
  { Icon: ShieldCheck, title: "TÜRSAB Güvencesi", text: "Belgeli acenta olarak tüm turlarımız TÜRSAB mevzuatı ve güvencesi altındadır." },
  { Icon: Bus, title: "Lüks ve Konforlu Araçlar", text: "Modern, bakımlı ve konforlu araç filomuz, deneyimli kaptanlarımızla birleşiyor; her yolculuğunuzda güveni, konforu ve kaliteyi bir arada sunuyoruz." },
  { Icon: BadgeCheck, title: "Zorunlu Seyahat Sigortası", text: "Tüm paket turlarda zorunlu seyahat sağlık ve kaza sigortası fiyata dahildir." },
  { Icon: Flag, title: "Profesyonel Rehberler Eşliğinde", text: "Turlarımız, bölgeyi yakından tanıyan profesyonel kokartlı rehberlerimiz eşliğinde gerçekleşir." },
];

export function TursabTrust() {
  const company = getCompany();
  return (
    <section aria-labelledby="guven" className="rounded-3xl bg-slate-50 p-6 sm:p-10">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="guven" className="text-2xl font-extrabold text-navy">Neden Niğkoç Turizm?</h2>
          <p className="text-slate-600">Güvenli tatilin 4 temel taahhüdü.</p>
        </div>
        <p className="rounded-xl border border-navy/15 bg-white px-4 py-2 text-sm font-semibold text-navy">TÜRSAB Belge No: {company.tursabBelgeNo} · {company.tursabGrup} Grubu</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ Icon, title, text }) => (
          <div key={title} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <span className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-navy/10 text-navy"><Icon className="size-6" aria-hidden /></span>
            <h3 className="mb-1 font-bold text-navy">{title}</h3>
            <p className="text-sm text-slate-600">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
