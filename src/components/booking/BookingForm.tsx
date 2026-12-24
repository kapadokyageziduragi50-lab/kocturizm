"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Baby, CalendarDays, CreditCard, Landmark, Minus, Phone, Plus, ShieldCheck, TriangleAlert, UserRound, Users, type LucideIcon } from "lucide-react";
import { getBoardingPoints, getGroupOfCategory, hasRooms, hotelPrice, type Tour } from "@/data/tours";
import { createReservation } from "@/lib/actions";
import { CURRENCIES, CURRENCY_NAMES, SINGLE_SUPPLEMENT_TRY, formatMoney, quote, roomLabel, roomOptions, roomSupplementTry, type Currency, type RoomType, type Rates } from "@/lib/pricing";
import { durationLabel, formatDeparture, tourPrice } from "@/lib/format";
import { ageFromDob, childAgeError } from "@/lib/child-age";
import { isValidTc } from "@/lib/validate";
import { actionButton } from "@/components/shared/styles";
import { IdleReminder } from "@/components/booking/IdleReminder";
import { CheckoutForm } from "@/components/payment/CheckoutForm";
import { startPayment } from "@/components/payment/startPayment";
import { TransportBadge } from "@/components/shared/TransportBadge";
import { HotelPicker } from "@/components/tours/HotelPicker";
import { cn } from "@/lib/utils";

const input = "h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-medium text-slate-900 outline-none transition placeholder:font-normal hover:border-slate-300 focus:border-action focus:bg-white focus:ring-4 focus:ring-action/15";
const card = "rounded-3xl border border-slate-200/70 bg-white p-4 shadow-sm sm:p-6";
const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";
type P = { ad: string; idType: "tc" | "pasaport"; idNo: string; dob: string; /** Yurt dışı turda "T.C. vatandaşıyım" */ tr: boolean; tc: string };

/** Rakamları yazdıkça GG-AA-YYYY biçimine çevirir. */
const maskDob = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return d.length > 4 ? `${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}-${d.slice(2)}` : d;
};

/** Bölüm başlığı: numara rozeti, başlık ve kısa açıklama. */
function Head({ n, title, hint, Icon }: { n: number; title: string; hint: string; Icon: LucideIcon }) {
  return (
    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
      <span className="step-box relative inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-light to-navy text-white shadow-md" style={{ "--i": n } as React.CSSProperties}>
        <Icon className="size-5" aria-hidden />
        <span className="day-dot absolute -right-1.5 -top-1.5 inline-flex size-5 items-center justify-center rounded-full bg-action text-[11px] font-bold text-white" aria-hidden>{n}</span>
      </span>
      <div>
        <h2 className="text-lg font-extrabold leading-tight text-navy">{title}</h2>
        <p className="text-xs text-slate-500">{hint}</p>
      </div>
    </div>
  );
}

/** T.C. Kimlik No yazılırken uyarı: eksikse kaç hane yazıldığı, 11 hanede doğrulama tutmuyorsa hata. */
function TcHint({ id, value }: { id: string; value: string }) {
  if (!value) return null;
  const full = value.length >= 11;
  const ok = full && isValidTc(value);
  return <p id={id} role={full && !ok ? "alert" : "status"} className={cn("text-sm font-semibold sm:col-span-2", ok ? "text-emerald-700" : full ? "text-rose-600" : "text-slate-500")}>{ok ? "T.C. Kimlik No geçerli ✓" : full ? "Hatalı T.C. Kimlik No. Lütfen kontrol edin." : `T.C. Kimlik No 11 haneli olmalı (${value.length}/11)`}</p>;
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div>
      <span className={lab}>{label}</span>
      <div className="flex h-12 items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-1">
        <button type="button" aria-label={`${label} azalt`} disabled={value <= min} onClick={() => onChange(value - 1)} className="inline-flex size-10 items-center justify-center rounded-lg bg-white text-navy shadow-sm ring-1 ring-slate-200 transition hover:bg-navy hover:text-white disabled:pointer-events-none disabled:opacity-35"><Minus className="size-4" /></button>
        <span className="text-lg font-extrabold text-navy" aria-live="polite">{value}</span>
        <button type="button" aria-label={`${label} artır`} disabled={value >= max} onClick={() => onChange(value + 1)} className="inline-flex size-10 items-center justify-center rounded-lg bg-white text-navy shadow-sm ring-1 ring-slate-200 transition hover:bg-navy hover:text-white disabled:pointer-events-none disabled:opacity-35"><Plus className="size-4" /></button>
      </div>
    </div>
  );
}

export function BookingForm({ tour, seats, rates, online, initial }: { tour: Tour; seats: Record<string, number>; rates: Rates; online: boolean; initial: { date?: string; adults?: number; children?: number; hotel?: number } }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const foreign = ["yurtdisi"].includes(getGroupOfCategory(tour.category));
  const open = tour.departures.filter((d) => (seats[d] ?? 0) > 0);
  const [date, setDate] = useState(initial.date && tour.departures.includes(initial.date) && (seats[initial.date] ?? 0) > 0 ? initial.date : (open[0] ?? tour.departures[0]));
  const left = seats[date] ?? 0;
  const maxTotal = Math.min(10, left);
  const [adultsW, setAdults] = useState(initial.adults ?? 2);
  const [childrenW, setChildren] = useState(initial.children ?? 0);
  const adults = Math.max(1, Math.min(adultsW, Math.max(1, maxTotal - 0)));
  const children = Math.max(0, Math.min(childrenW, Math.max(0, maxTotal - adults)));
  const people = adults + children;
  const [hotel, setHotel] = useState<number | null>(initial.hotel ?? null);
  const [hotelTries, setHotelTries] = useState(0);
  const hotels = tour.hotelOptions ?? [];
  const rooms = hasRooms(tour);
  const [roomW, setRoom] = useState<RoomType>("double");
  // Odalar kişi sayısına göre ayrılır; sayı değişip seçim uymazsa ilk düzene döner
  const roomChoices = roomOptions(people);
  const room: RoomType = roomChoices.includes(roomW) ? roomW : roomChoices[0];
  const unit = hotelPrice(tour, hotels.length ? hotel : null, rooms && room === "single");
  const hotelSingle = hotel !== null && !!hotels[hotel]?.singlePrice;
  const [currency, setCurrency] = useState<Currency>("TRY");
  const [mode, setMode] = useState<"online" | "havale">(online ? "online" : "havale");
  const [pax, setPax] = useState<P[]>([]);
  const [contact, setContact] = useState({ tel: "", eposta: "", boarding: "" });
  const [okContract, setOkContract] = useState(false);
  const [okKvkk, setOkKvkk] = useState(false);
  const [error, setError] = useState("");
  const [payHtml, setPayHtml] = useState("");
  const [payUrl, setPayUrl] = useState<string | null>(null);
  const [created, setCreated] = useState("");
  const boardingPoints = getBoardingPoints(tour);
  const defIdType: P["idType"] = foreign ? "pasaport" : "tc";
  const blank: P = { ad: "", idType: defIdType, idNo: "", dob: "", tr: true, tc: "" };
  const getP = (i: number): P => ({ ...blank, ...pax[i] });
  const setP = (i: number, patch: Partial<P>) => setPax((prev) => { const n = [...prev]; n[i] = { ...blank, ...n[i], ...patch }; return n; });

  const q = quote({ unitTry: unit.price, adults, children, childPercent: tour.childPercent, supplementTry: rooms && !unit.ownSingle ? roomSupplementTry(room, people) : 0, currency, rates });
  const locked = !!created;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (locked || left === 0) return;
    if (hotels.length && hotel === null) { setHotelTries((n) => n + 1); setError("Lütfen otel seçin."); document.getElementById("tarih")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const wrongAge = Array.from({ length: children }, (_, i) => childAgeError(getP(adults + i).dob, tour.childAges)).findIndex(Boolean);
    if (wrongAge >= 0) { setError(`${wrongAge + 1}. çocuk · ${childAgeError(getP(adults + wrongAge).dob, tour.childAges)}`); document.getElementById(`dob-${adults + wrongAge}`)?.focus(); return; }
    const badTc = Array.from({ length: people }, (_, i) => getP(i)).findIndex((p, i) => (p.idType === "tc" && !isValidTc(p.idNo)) || (foreign && i < adults && p.tr && !isValidTc(p.tc)));
    if (badTc >= 0) { setError(`${badTc < adults ? `${badTc + 1}. yetişkin` : `${badTc - adults + 1}. çocuk`} · Hatalı T.C. Kimlik No. Lütfen kontrol edin.`); return; }
    setError("");
    start(async () => {
      const r = await createReservation({
        slug: tour.slug, date, adults, children, currency, mode,
        passengers: Array.from({ length: people }, (_, i) => { const p = getP(i); return { name: p.ad, idType: p.idType, idNo: p.idNo, dob: p.dob, ...(foreign && i < adults ? { citizen: p.tr, tc: p.tr ? p.tc : "" } : {}) }; }),
        phone: contact.tel, email: contact.eposta, boarding: contact.boarding || boardingPoints[0], ...(rooms ? { room } : {}), ...(hotels.length && hotel !== null ? { hotel } : {}), acceptedContract: okContract, acceptedKvkk: okKvkk,
      });
      if (!r.ok) { setError(r.error); return; }
      setCreated(r.code);
      if (r.mode === "havale") { router.push(`/rezervasyon/${r.code}`); return; }
      const p = await startPayment(r.code);
      if (p.ok) { setPayHtml(p.html); setPayUrl(p.url); } else setError(p.error);
    });
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-6">
        <fieldset disabled={locked} className="space-y-6 disabled:opacity-80">
          <section className={cn(card, "space-y-5")}>
            <Head n={1} title="Tarih ve kişi sayısı" hint="Hareket tarihini, kişi sayısını ve oda tipini seçin" Icon={CalendarDays} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="tarih" className={lab}>Hareket tarihi</label>
                <select id="tarih" value={date} onChange={(e) => setDate(e.target.value)} className={input}>
                  {tour.departures.map((d) => <option key={d} value={d} disabled={(seats[d] ?? 0) === 0}>{formatDeparture(d, tour)}{tour.departureLabel ? ` (${tour.departureLabel})` : ""}{(seats[d] ?? 0) === 0 ? " (dolu)" : ""}</option>)}
                </select>
                {left > 0 && left <= 5 && <p className="mt-1 text-xs font-semibold text-rose-600">Bu tarihte son {left} kişilik yer kaldı!</p>}
                {hotels.length > 0 && <HotelPicker options={hotels} value={hotel} onChange={(i) => { setHotel(i); setError(""); }} single={rooms && room === "single"} openKey={`${date}|${hotelTries}`} className="mt-3" />}
              </div>
              <Stepper label="Yetişkin" value={adults} min={1} max={Math.max(1, maxTotal - children)} onChange={setAdults} />
              <Stepper label={`Çocuk (${tour.childAges ?? "2-12"} yaş)`} value={children} min={0} max={Math.max(0, maxTotal - adults)} onChange={setChildren} />
              <div>
                <label htmlFor="binis" className={lab}>Biniş noktası</label>
                <select id="binis" value={contact.boarding || boardingPoints[0]} onChange={(e) => setContact({ ...contact, boarding: e.target.value })} className={input}>{boardingPoints.map((b) => <option key={b}>{b}</option>)}</select>
              </div>
              {rooms && (
                <div>
                  <label htmlFor="oda" className={lab}>Oda tipi</label>
                  <select id="oda" value={room} onChange={(e) => setRoom(e.target.value as RoomType)} className={input}>
                    {roomChoices.map((r) => <option key={r} value={r}>{roomLabel(r)}{r === "single" && !hotelSingle ? ` · +${formatMoney(SINGLE_SUPPLEMENT_TRY)} / kişi` : ""}</option>)}
                  </select>
                  {people < 2 && <p role="alert" className="mt-2 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700"><TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /><span>{hotelSingle ? "Single odada otel seçimindeki tek kişi fiyatı uygulanır." : <>Single odada kişi başı {formatMoney(SINGLE_SUPPLEMENT_TRY)} fark alınır; diğer oda tiplerinde fark yoktur.</>}</span></p>}
                </div>
              )}
              {foreign && (
                <div>
                  <label htmlFor="para" className={lab}>Para birimi</label>
                  <select id="para" value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className={input}>{CURRENCIES.map((c) => <option key={c} value={c}>{CURRENCY_NAMES[c]}</option>)}</select>
                </div>
              )}
            </div>
          </section>

          <section className={cn(card, "space-y-5")}>
            <Head n={2} title="Yolcu bilgileri" hint="Bilgileri kimliğinizde yazdığı gibi girin" Icon={Users} />
            {foreign && <p className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900">Yurt dışı turlarda <strong>pasaport</strong> bilgisi zorunludur. {tour.documents}</p>}
            {Array.from({ length: people }, (_, n) => (n < children ? adults + n : n - children)).map((i) => {
              const p = getP(i);
              const kind = i < adults ? `${i + 1}. yetişkin` : `${i - adults + 1}. çocuk`;
              const age = i >= adults ? ageFromDob(p.dob) : null;
              const ageError = i >= adults ? childAgeError(p.dob, tour.childAges) : null;
              return (
                <div key={i} className="overflow-hidden rounded-2xl border border-slate-200">
                  <p className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-navy/10 to-transparent px-4 py-3 font-bold text-navy">
                    <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white", i < adults ? "bg-navy" : "bg-action")}>{i < adults ? <UserRound className="size-4" aria-hidden /> : <Baby className="size-4" aria-hidden />}</span>
                    <span className="first-letter:uppercase">{kind}</span>
                    {i === 0 && <span className="rounded-full bg-action/10 px-2.5 py-0.5 text-xs font-bold text-action-dark ring-1 ring-action/25">İletişim kişisi</span>}
                  </p>
                  <div className="grid gap-3 p-4 sm:grid-cols-2">
                    <input aria-label={`${kind} adı soyadı`} placeholder="Ad Soyad" required minLength={3} autoComplete={i === 0 ? "name" : "off"} className={cn(input, "sm:col-span-2")} value={p.ad} onChange={(e) => setP(i, { ad: e.target.value })} />
                    {!foreign && (
                      <div className="flex flex-wrap gap-2 text-sm font-semibold sm:col-span-2" role="radiogroup" aria-label={`${kind} kimlik türü`}>
                        {([["tc", "T.C. Kimlik No"], ["pasaport", "Pasaport No"]] as const).map(([v, l]) => (
                          <label key={v} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 transition hover:border-navy/40 has-checked:border-navy has-checked:bg-navy/5 has-checked:text-navy"><input type="radio" name={`idt-${i}`} checked={p.idType === v} onChange={() => setP(i, { idType: v, idNo: "" })} className="size-4 accent-[#0b2a5b]" />{l}</label>
                        ))}
                      </div>
                    )}
                    <div className="sm:col-span-2">
                      <label htmlFor={`dob-${i}`} className={lab}>Doğum tarihi (GG-AA-YYYY)</label>
                      <input id={`dob-${i}`} required inputMode="numeric" autoComplete={i === 0 ? "bday" : "off"} placeholder="GG-AA-YYYY" maxLength={10} pattern="\d{2}-\d{2}-\d{4}" title="GG-AA-YYYY biçiminde, örn. 15-04-1985" className={input} value={p.dob} aria-invalid={!!ageError} aria-describedby={age !== null ? `yas-${i}` : undefined} onChange={(e) => setP(i, { dob: maskDob(e.target.value) })} />
                      {age !== null && <p id={`yas-${i}`} role={ageError ? "alert" : "status"} className={cn("mt-1.5 text-sm font-semibold", ageError ? "text-rose-600" : "text-emerald-700")}>{ageError ?? `Yaş: ${age} ✓`}</p>}
                    </div>
                    {foreign && i < adults && (
                      <div className="space-y-2 sm:col-span-2">
                        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={p.tr} onChange={(e) => setP(i, { tr: e.target.checked })} className="size-5 accent-[#0b2a5b]" /> T.C. vatandaşıyım</label>
                        {p.tr && (
                          <div>
                            <label htmlFor={`tc-${i}`} className={lab}>T.C. Kimlik No</label>
                            <input id={`tc-${i}`} required autoComplete="off" inputMode="numeric" maxLength={11} pattern="[1-9][0-9]{10}" title="11 haneli T.C. Kimlik No" placeholder="T.C. Kimlik No (11 hane)" className={input} value={p.tc} onChange={(e) => setP(i, { tc: e.target.value.replace(/\D/g, "") })} aria-invalid={p.tc.length === 11 && !isValidTc(p.tc)} />
                            <div className="mt-1.5"><TcHint id={`tc-uyari-${i}`} value={p.tc} /></div>
                          </div>
                        )}
                      </div>
                    )}
                    {foreign && <label htmlFor={`pp-${i}`} className={cn(lab, "-mb-2 sm:col-span-2")}>Pasaport No</label>}
                    <input id={foreign ? `pp-${i}` : undefined} aria-label={`${kind} ${p.idType === "tc" ? "T.C. Kimlik No" : "Pasaport No"}`} placeholder={p.idType === "tc" ? "T.C. Kimlik No (11 hane)" : "Pasaport No"} required autoComplete="off" inputMode={p.idType === "tc" ? "numeric" : "text"} maxLength={p.idType === "tc" ? 11 : 9}
                      pattern={p.idType === "tc" ? "[1-9][0-9]{10}" : "[A-Za-z0-9]{6,9}"} className={cn(input, "sm:col-span-2")} value={p.idNo} aria-invalid={p.idType === "tc" && p.idNo.length === 11 && !isValidTc(p.idNo)} onChange={(e) => setP(i, { idNo: e.target.value.replace(p.idType === "tc" ? /\D/g : /\s/g, "") })} />
                    {p.idType === "tc" && <TcHint id={`kimlik-uyari-${i}`} value={p.idNo} />}
                  </div>
                </div>
              );
            })}
            <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
              <p className="flex items-center gap-2 text-sm font-bold text-navy sm:col-span-2"><Phone className="size-4" aria-hidden /> İletişim bilgileri</p>
              <div><label htmlFor="tel" className={lab}>Telefon</label><input id="tel" required type="tel" inputMode="tel" autoComplete="tel" placeholder="05xx xxx xx xx" pattern="[+0-9 ()\-]{10,20}" className={input} value={contact.tel} onChange={(e) => setContact({ ...contact, tel: e.target.value })} /></div>
              <div><label htmlFor="eposta" className={lab}>E-posta <span className="font-medium normal-case">(isteğe bağlı)</span></label><input id="eposta" type="email" autoComplete="email" className={input} value={contact.eposta} onChange={(e) => setContact({ ...contact, eposta: e.target.value })} /></div>
            </div>
          </section>

          <section className={cn(card, "space-y-4")}>
            <Head n={3} title="Ödeme yöntemi" hint="Size uygun olanı seçin" Icon={CreditCard} />
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Ödeme yöntemi">
              <label className={cn("flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition", mode === "online" ? "border-navy bg-navy/5 shadow-md" : "border-slate-200 hover:border-navy/40", !online && "opacity-60")}>
                <input type="radio" name="mode" checked={mode === "online"} disabled={!online} onChange={() => setMode("online")} className="mt-1 size-4 accent-[#0b2a5b]" />
                <span><span className="flex items-center gap-2 font-bold text-navy"><CreditCard className="size-4" aria-hidden /> Kredi / banka kartı</span><span className="text-xs text-slate-600">{online ? "iyzico güvenli ödeme · tek çekim · anında onay" : "Şu an kullanılamıyor"}</span></span>
              </label>
              <label className={cn("flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition", mode === "havale" ? "border-navy bg-navy/5 shadow-md" : "border-slate-200 hover:border-navy/40")}>
                <input type="radio" name="mode" checked={mode === "havale"} onChange={() => setMode("havale")} className="mt-1 size-4 accent-[#0b2a5b]" />
                <span><span className="flex items-center gap-2 font-bold text-navy"><Landmark className="size-4" aria-hidden /> Havale / EFT</span><span className="text-xs text-slate-600">Rezervasyon sonrası banka bilgileri gösterilir</span></span>
              </label>
            </div>
          </section>

          <section className={cn(card, "space-y-3")}>
            <Head n={4} title="Onaylar" hint="Devam etmek için iki kutuyu da işaretleyin" Icon={ShieldCheck} />
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-4 text-sm text-slate-700 transition has-checked:border-emerald-300 has-checked:bg-emerald-50"><input type="checkbox" required checked={okContract} onChange={(e) => setOkContract(e.target.checked)} className="mt-0.5 size-5 accent-[#0b2a5b]" />
              <span><Link href="/bilgilendirme/paket-tur-sozlesmesi" target="_blank" className="font-bold underline">Paket Tur Sözleşmesi</Link> ve <Link href="/bilgilendirme/on-bilgilendirme-formu" target="_blank" className="font-bold underline">Ön Bilgilendirme Formu</Link>&apos;nu okudum, kabul ediyorum.</span></label>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-4 text-sm text-slate-700 transition has-checked:border-emerald-300 has-checked:bg-emerald-50"><input type="checkbox" required checked={okKvkk} onChange={(e) => setOkKvkk(e.target.checked)} className="mt-0.5 size-5 accent-[#0b2a5b]" />
              <span><Link href="/bilgilendirme/kvkk-aydinlatma-metni" target="_blank" className="font-bold underline">KVKK Aydınlatma Metni</Link>&apos;ni okudum, kişisel verilerimin işlenmesini anladım.</span></label>
          </section>
        </fieldset>

        {error && <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</p>}
        {payHtml && (
          <section className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5" aria-live="polite">
            <h2 className="text-lg font-extrabold text-navy">Güvenli ödeme</h2>
            <p className="text-sm text-slate-600">Rezervasyon kodunuz <strong className="font-mono text-navy">{created}</strong>. Kart bilgileriniz sitemizde saklanmaz; ödeme iyzico güvencesiyle alınır.</p>
            <CheckoutForm html={payHtml} />
            {payUrl && <p className="text-xs text-slate-500">Form açılmazsa <a href={payUrl} className="font-bold underline">güvenli ödeme sayfasına</a> gidin.</p>}
          </section>
        )}
        {created && !payHtml && error && <p className="text-sm text-slate-600">Rezervasyonunuz oluşturuldu: <Link href={`/rezervasyon/${created}`} className="font-bold underline">{created}</Link>. Ödemeyi buradan tamamlayabilirsiniz.</p>}
      </div>

      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-lg">
          <div className="relative isolate overflow-hidden bg-gradient-to-br from-navy-light to-navy px-5 pb-9 pt-5 text-white">
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
              <span className="absolute -right-8 -top-10 size-32 rounded-full bg-white/10" />
              <span className="absolute -right-2 top-8 size-16 rounded-full border-[10px] border-white/10" />
              <span className="absolute -bottom-6 left-10 size-20 rounded-full bg-action/25" />
              <span className="absolute right-24 top-3 size-3 rotate-45 rounded-sm bg-action" />
              <svg viewBox="0 0 380 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-3 h-10 w-full text-white/30" fill="none"><path d="M-10 45 C 70 5, 130 60, 210 30 S 330 0, 390 28" stroke="currentColor" strokeWidth="2" strokeDasharray="6 7" /></svg>
              <svg viewBox="0 0 380 24" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-5 w-full text-white" fill="currentColor"><path d="M0 14 C 60 0, 120 0, 190 12 S 320 26, 380 8 V24 H0 Z" /></svg>
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/70">Rezervasyon özeti</p>
            <p className="mt-1 text-lg font-extrabold leading-snug">{tour.title}</p>
          </div>
          <div className="space-y-4 p-5">
          <div><div className="flex items-center gap-2 text-xs text-slate-600"><TransportBadge transport={tour.transport} /> {durationLabel(tour.nights, tour.days)}</div><p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm font-semibold text-slate-700"><CalendarDays className="size-4 text-navy" aria-hidden />{formatDeparture(date, tour)}{tour.departureLabel && <span className="font-semibold text-navy"> ({tour.departureLabel})</span>} · {tour.departureCity} çıkışlı</p>{hotel !== null && hotels[hotel] && <p className="mt-1 text-xs text-slate-600"><span className="font-semibold">Otel:</span> {hotels[hotel].name}{unit.priceEur ? ` · ${tourPrice(unit)} / kişi` : ""}</p>}</div>
          <dl className="space-y-1.5 border-t border-dashed pt-3 text-sm">
            <div className="flex justify-between text-slate-600"><dt>{adults} yetişkin × {formatMoney(q.adultUnit, currency)}</dt><dd className="font-semibold text-action">{formatMoney(q.adultUnit * adults, currency)}</dd></div>
            {children > 0 && <div className="flex justify-between text-slate-600"><dt>{children} çocuk × {formatMoney(q.childUnit, currency)}</dt><dd className="font-semibold text-action">{formatMoney(q.childUnit * children, currency)}</dd></div>}
            {q.supplement > 0 && <div className="flex justify-between text-slate-600"><dt>Single oda farkı ({people} kişi)</dt><dd className="font-semibold text-action">{formatMoney(q.supplement, currency)}</dd></div>}
            <div className="!mt-3 flex items-center justify-between gap-2 rounded-2xl bg-action/10 px-4 py-3 ring-1 ring-action/20"><dt className="font-semibold text-slate-700">Toplam (KDV dahil)</dt><dd data-testid="toplam" className="text-2xl font-extrabold text-action">{formatMoney(q.total, currency)}</dd></div>
          </dl>
          {currency !== "TRY" && <p className="text-xs text-slate-500">Tutar, güncel kurla (1 {currency} ≈ {formatMoney(rates[currency], "TRY")}) hesaplanır. Kur örnektir; kesin tutar ödeme anında gösterilir.</p>}
          {currency !== "TRY" && <p className="text-[11px] text-slate-500">Yabancı para ile ödemelerde tek çekim yapılır.</p>}
          <button type="submit" disabled={pending || locked || left === 0} className={cn(actionButton, "w-full")}>{pending ? "İşleniyor…" : mode === "online" ? "Ödemeye Geç" : "Rezervasyonu Tamamla"}</button>
          <p className="flex items-center justify-center gap-1 text-center text-[11px] text-slate-500"><ShieldCheck className="size-3.5" aria-hidden /> Kart bilgisi sitemizde tutulmaz</p>
          </div>
        </div>
      </aside>
      {!locked && left > 0 && <IdleReminder />}
    </form>
  );
}
