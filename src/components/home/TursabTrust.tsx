import { BadgeCheck, Bus, Flag, ShieldCheck } from "lucide-react";
import { getCompany } from "@/lib/site-settings";

const items = [
  { Icon: ShieldCheck, title: "TÜRSAB Güvencesi", text: "Belgeli acenta olarak tüm turlarımız TÜRSAB mevzuatı ve güvencesi altındadır." },
  { Icon: Bus, title: "Lüks ve Konforlu Araçlar", text: "Modern, bakımlı ve konforlu araç filomuz, deneyimli kaptanlarımızla birleşiyor; her yolculuğunuzda güveni, konforu ve kaliteyi bir arada sunuyoruz." },
  { Icon: Flag, title: "Profesyonel Rehberler Eşliğinde", text: "Deneyimli ve kokartlı tur rehberlerimizle her rotada bilgi, her gezide unutulmaz keşifler!" },
  { Icon: BadgeCheck, title: "Zorunlu Seyahat Sigortası", text: "Tüm paket turlarda zorunlu seyahat sağlık ve kaza sigortası fiyata dahildir." },
];

export function TursabTrust() {
  const company = getCompany();
  return (
    <section aria-labelledby="guven" className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-100 via-slate-100 to-slate-200 p-6 ring-1 ring-slate-200/80 sm:p-10">
      {/* Arka planda yumuşak renk lekeleri (süs) */}
      <span aria-hidden className="absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-sky-200/50 blur-3xl" />
      <span aria-hidden className="absolute -bottom-28 -left-20 -z-10 size-72 rounded-full bg-indigo-200/40 blur-3xl" />

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-600">Güvenle seyahat</p>
          <h2 id="guven" className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">Neden Niğkoç Turizm?</h2>
          <p className="mt-1 text-slate-600">Güvenli tatilin 4 temel taahhüdü.</p>
        </div>
        <p className="inline-flex items-center gap-2.5 self-start rounded-full bg-white/80 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-navy shadow-sm ring-1 ring-white backdrop-blur sm:self-auto">
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-[#004fc7] to-[#0178cc] text-white"><ShieldCheck className="size-4" aria-hidden /></span>
          TÜRSAB Belge No: {company.tursabBelgeNo} · {company.tursabGrup} Grubu
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ Icon, title, text }, i) => (
          <li key={title} className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#004fc7] to-[#00a6e6] transition-transform duration-300 group-hover:scale-x-100" />
            <span aria-hidden className="absolute right-5 top-4 text-4xl font-extrabold text-slate-100 transition-colors group-hover:text-sky-100">{String(i + 1).padStart(2, "0")}</span>
            <span className="relative mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#004fc7] to-[#00a6e6] text-white shadow-md shadow-sky-500/25">
              <Icon className="size-6" aria-hidden />
            </span>
            <h3 className="relative mb-1.5 font-bold text-navy">{title}</h3>
            <p className="relative text-sm leading-relaxed text-slate-600">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
