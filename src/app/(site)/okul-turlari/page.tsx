import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, BookOpen, Check, Bus, FileCheck, Map, MessageSquare, Phone, ShieldCheck, Smile, Users } from "lucide-react";
import { actionButton, actionGradient } from "@/components/shared/styles";
import { FleetShowcase, type FleetVehicle } from "@/components/shared/FleetShowcase";
import { TrustBanner } from "@/components/shared/TrustBanner";
import { RevealGroup } from "@/components/shared/RevealGroup";
import { SchoolQuickForm } from "@/components/shared/SchoolQuickForm";
import { getCompany, waUrlOf } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Okul Turları ve Gezileri",
  description: "Okullar için eğitici, güvenli ve konforlu gezi organizasyonları: size özel program, TÜRSAB belgeli acenta güvencesi ve profesyonel rehberlik.",
  alternates: { canonical: "/okul-turlari" },
};

const chips = [{ Icon: ShieldCheck, label: "Güvenli Seyahat" }, { Icon: BookOpen, label: "Eğitici İçerik" }, { Icon: Users, label: "Rehberlik Hizmeti" }];
const steps = [
  { Icon: MessageSquare, title: "Talebinizi İletin" },
  { Icon: Phone, title: "Sizinle İletişime Geçiyoruz" },
  { Icon: FileCheck, title: "Evrak Tamamlama Süreci" },
  { Icon: Bus, title: "Yola Çıkıyoruz" },
  { Icon: Smile, title: "Anılar Biriktirin" },
];
const minibusPeek = [
  { src: "/img/photos/okul-minibus-ic-2.webp", label: "İç görünüm", alt: "Mercedes-Benz Sprinter VIP minibüsün turuncu deri koltuklu, ahşap masalı, led aydınlatmalı iç mekânı" },
  { src: "/img/photos/okul-minibus-dis.webp", label: "Dış görünüm", alt: "Niğkoç logolu siyah Mercedes-Benz Sprinter VIP minibüs, yandan ve önden görünüm" },
];

const busPeek = [
  { src: "/img/photos/okul-otobus-ic.webp", label: "İç görünüm", alt: "Otobüsün kırmızı-siyah deri, kol dayamalı ve emniyet kemerli koltukları, kırmızı perdeli pencere" },
  { src: "/img/photos/okul-otobus-dis.webp", label: "Dış görünüm", alt: "Niğkoç logolu beyaz Mercedes-Benz Travego otobüs, önden görünüm" },
];

const midibusPeek = [
  { src: "/img/photos/okul-midibus-ic.webp", label: "İç görünüm", alt: "Midibüsün kırmızı-siyah deri koltukları, tavan aydınlatması ve perdeli geniş pencereleri" },
  { src: "/img/photos/okul-midibus-dis.webp", label: "Dış görünüm", alt: "Niğkoç logolu beyaz Isuzu Novolux midibüs, önden ve yandan görünüm" },
];

const fleet: FleetVehicle[] = [
  { src: "/img/photos/okul-filo-minibus.webp", label: "16 kişilik VIP minibüs", alt: "Niğkoç Turizm logolu siyah Mercedes-Benz Sprinter VIP minibüs, önden görünüm", big: false, peek: minibusPeek, seats: "16", kind: "Minibüs", model: "Mercedes-Benz Sprinter", features: ["16 yolcu kapasitesi", "VIP deri koltuk"] },
  { src: "/img/photos/okul-filo-otobus.webp", label: "46+1 lüks otobüs", alt: "Niğkoç Turizm logolu beyaz Mercedes-Benz Travego otobüs, önden görünüm", big: true, peek: busPeek, seats: "46+1", kind: "Otobüs", model: "Mercedes-Benz Travego", features: ["46 yolcu kapasitesi", "Klima, TV ve USB şarj", "Deneyimli şoför"] },
  { src: "/img/photos/okul-filo-midibus.webp", label: "29 kişilik midibüs", alt: "Niğkoç Turizm logolu beyaz Isuzu Novolux midibüs, önden görünüm", big: false, peek: midibusPeek, seats: "29", kind: "Midibüs", model: "Isuzu Novolux", features: ["29 yolcu kapasitesi", "Klima ve müzik sistemi", "Rahat bagaj alanı"] },
];
const chip = "inline-flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm";

export default function SchoolToursPage() {
  const company = getCompany();
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 lg:grid-cols-2 lg:py-16">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-navy/15 bg-navy/5 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-navy"><BookOpen className="size-3.5" aria-hidden /> Okul Turları</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight text-navy sm:text-5xl">
            <span className="title-word" style={{ "--i": 0 } as React.CSSProperties}>Okulunuzla</span>{" "}
            <span className="title-word" style={{ "--i": 1 } as React.CSSProperties}>Keşfetmenin</span>{" "}
            <span className="inline-block">
              <span className="title-word title-shine" style={{ "--i": 2 } as React.CSSProperties}>Tam Zamanı!</span>
              <span className="title-underline" aria-hidden />
            </span>
          </h1>
          <p className="mt-4 max-w-md text-slate-600">Eğitici, eğlenceli ve güvenli gezilerle öğrencilerinize unutulmaz bir deneyim sunuyoruz.</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {chips.map(({ Icon, label }) => <li key={label} className={chip}><Icon className="size-4 text-navy" aria-hidden />{label}</li>)}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#teklif" className={cn(actionButton, actionGradient, "gap-2 px-7")}>Teklif Alın <ArrowRight className="size-4" aria-hidden /></a>
            <a href="#surec" className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-navy/20 bg-white px-6 text-sm font-bold text-navy hover:bg-navy/5">Süreç Nasıl İşliyor?</a>
          </div>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-xl">
            <Image src="/img/photos/okul-turlari-ogrenciler.webp" alt="Niğkoç otobüsünün önünde, Kapadokya peri bacaları manzarasında gülen öğrenciler ve rehber öğretmen" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-5 left-4 flex max-w-[16rem] items-center gap-3 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-black/5 sm:left-8">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy"><Map className="size-5" aria-hidden /></span>
            <div><p className="text-sm font-extrabold text-navy">Okulunuza Özel Planlama</p><p className="text-xs text-slate-500">Size uygun gezi programını birlikte oluşturalım.</p></div>
          </div>
        </div>
      </section>

      <section id="surec" aria-labelledby="surec-b" className="mx-auto max-w-7xl scroll-mt-36 px-4 py-8">
        <RevealGroup className="rounded-3xl border bg-slate-50 px-4 py-10 sm:px-10">
          <p className="rv-up text-center text-xs font-extrabold uppercase tracking-wider text-sky-700" style={{ "--d": "0ms" } as React.CSSProperties}>Adım adım okul gezisi</p>
          <h2 id="surec-b" className="rv-up mt-1 text-center text-2xl font-extrabold text-navy sm:text-3xl" style={{ "--d": "120ms" } as React.CSSProperties}>Süreç Nasıl İşliyor?</h2>
          <p className="rv-up mt-1 text-center text-sm text-slate-500" style={{ "--d": "260ms" } as React.CSSProperties}>Talebinizden gezi gününe kadar birlikte ilerliyoruz.</p>
          <ol className="mt-8 grid grid-cols-2 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {steps.map(({ Icon, title }, i) => (
              <li key={title} className="rv-up group flex flex-col items-center gap-3 text-center" style={{ "--d": `${450 + i * 170}ms` } as React.CSSProperties}>
                <span className="relative inline-flex size-20 items-center justify-center rounded-full border-2 border-dashed border-slate-300 bg-white text-navy transition duration-300 group-hover:border-navy group-hover:shadow-lg motion-safe:group-hover:-translate-y-2">
                  <Icon className="size-7 transition duration-300 motion-safe:group-hover:scale-125 motion-safe:group-hover:-rotate-12" aria-hidden />
                  <span className="absolute -bottom-1 -right-1 inline-flex size-7 items-center justify-center rounded-full bg-navy text-xs font-extrabold text-white ring-2 ring-white transition duration-300 group-hover:bg-action motion-safe:group-hover:scale-110" aria-hidden>{i + 1}</span>
                </span>
                <span className="max-w-[9rem] text-sm font-bold text-navy"><span className="sr-only">{i + 1}. adım: </span>{title}</span>
              </li>
            ))}
          </ol>
          <TrustBanner className="mx-auto mt-10 max-w-2xl" eyebrow="Güvenli ve yönetmeliğe uygun" text="MEB yönetmeliğine uygun araç filosu ve evraklar" />
        </RevealGroup>
      </section>

      <section aria-labelledby="birlikte-b" className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:py-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-lg">
          <Image src="/img/photos/okul-turlari-otobus-maskot.webp" alt="Okul binasının önünde duran, Niğkoç logolu ve maskotlu beyaz tur otobüsü, yandan görünüm" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700">Birlikte planlayalım</p>
          <h2 id="birlikte-b" className="mt-2 text-3xl font-extrabold leading-tight text-navy">Eğitici, eğlenceli ve güvenli bir <span className="text-sky-600">gezi deneyimi.</span></h2>
          <p className="mt-4 max-w-md text-slate-600">Okulunuzun ihtiyaçlarını dinliyor, öğrencileriniz için uygun gezi planını birlikte oluşturuyoruz. Ulaşım için kendi lüks otobüs ve minibüs filomuzdan yararlanıyoruz; seyahatlerimiz TÜRSAB belgeli acenta güvencesiyle yürütülür.</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {chips.slice(0, 2).map(({ Icon, label }) => <li key={label} className={chip}><Icon className="size-4 text-navy" aria-hidden />{label}</li>)}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={waUrlOf(company)} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-navy/20 bg-white px-6 text-sm font-bold text-navy hover:bg-navy/5">WhatsApp&apos;tan Yazın</a>
          </div>
        </div>
      </section>

      <section id="teklif" aria-labelledby="ozel-b" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-14">
        <RevealGroup className="grid rounded-3xl border bg-slate-50 lg:grid-cols-[1fr_1fr]">
          <div className="p-6 sm:p-10">
            <p className="rv-left text-xs font-extrabold uppercase tracking-wider text-sky-700" style={{ "--d": "0ms" } as React.CSSProperties}>Okulunuza özel</p>
            <h2 id="ozel-b" className="rv-left mt-2 text-2xl font-extrabold text-navy sm:text-3xl" style={{ "--d": "120ms" } as React.CSSProperties}>Okulunuz için özel bir gezi planlayalım!</h2>
            <p className="rv-up mt-2 text-sm text-slate-600" style={{ "--d": "280ms" } as React.CSSProperties}>Bize ulaşın, size en uygun turu birlikte oluşturalım.</p>
            <div className="rv-up mt-6" style={{ "--d": "420ms" } as React.CSSProperties}><SchoolQuickForm /></div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-slate-700">
              {["Ücretsiz Teklif", "Esnek Planlama", "Güvenli Seyahat"].map((t, i) => <li key={t} className="rv-pop flex items-center gap-1.5" style={{ "--d": `${650 + i * 160}ms` } as React.CSSProperties}><Check className="size-4 text-emerald-600" aria-hidden />{t}</li>)}
            </ul>
          </div>
          <div className="rv-up min-w-0 rounded-b-3xl border-t bg-white lg:hidden" style={{ "--d": "300ms" } as React.CSSProperties}><FleetShowcase fleet={fleet} /></div>
          <div className="rv-right relative hidden items-end justify-center gap-5 rounded-r-3xl border-l bg-white p-6 lg:flex" style={{ "--d": "250ms" } as React.CSSProperties}>
            {fleet.map((v, i) => (
              <figure key={v.src} tabIndex={0} style={{ "--d": `${600 + i * 180}ms` } as React.CSSProperties} className={cn("rv-up group/peek flex min-w-0 cursor-zoom-in flex-col items-center gap-2 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-navy", v.big ? "flex-[1.7]" : "flex-1")}>
                <div className={cn("relative w-full", v.big ? "h-52" : "h-32")}><Image src={v.src} alt={v.alt} fill sizes="(min-width:1024px) 14vw, 30vw" className="object-contain object-bottom" /></div>
                <figcaption className={cn("text-center font-bold text-navy", v.big ? "text-sm" : "text-xs")}>{v.label}</figcaption>
                <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 grid gap-3 rounded-2xl border bg-white p-3 opacity-0 shadow-2xl transition-opacity duration-200 group-hover/peek:opacity-100 group-focus-within/peek:opacity-100 grid-cols-2">
                  {v.peek.map((p) => (
                    <div key={p.src}>
                      <div className="relative aspect-video overflow-hidden rounded-xl bg-white"><Image src={p.src} alt={p.alt} fill sizes="(min-width:1024px) 28vw, 90vw" className="object-contain" /></div>
                      <p className="mt-1.5 text-center text-xs font-bold text-navy">{p.label}</p>
                    </div>
                  ))}
                </div>
              </figure>
            ))}
          </div>
        </RevealGroup>
      </section>
    </>
  );
}
