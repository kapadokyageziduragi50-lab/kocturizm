"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Landmark, Minus, Plus, ShieldCheck } from "lucide-react";
import { getBoardingPoints, getGroupOfCategory, hasRooms, hotelPrice, type Tour } from "@/data/tours";
import { createReservation } from "@/lib/actions";
import { CURRENCIES, CURRENCY_NAMES, ROOM_LABELS, ROOM_TYPES, SINGLE_SUPPLEMENT_TRY, formatMoney, installmentTable, quote, roomFits, roomSupplementTry, type Currency, type RoomType, type Rates } from "@/lib/pricing";
import { durationLabel, formatDeparture, tourPrice } from "@/lib/format";
import { actionButton } from "@/components/shared/styles";
import { CheckoutForm } from "@/components/payment/CheckoutForm";
import { startPayment } from "@/components/payment/startPayment";
import { TransportBadge } from "@/components/shared/TransportBadge";
import { HotelPicker } from "@/components/tours/HotelPicker";
import { cn } from "@/lib/utils";

const input = "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-action focus:ring-4 focus:ring-action/15";
const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";
type P = { ad: string; idType: "tc" | "pasaport"; idNo: string; dob: string; /** Yurt dışı turda "T.C. vatandaşıyım" */ tr: boolean; tc: string };

/** Rakamları yazdıkça GG-AA-YYYY biçimine çevirir. */
const maskDob = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return d.length > 4 ? `${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}-${d.slice(2)}` : d;
};

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div>
      <span className={lab}>{label}</span>
      <div className="flex h-11 items-center justify-between rounded-lg border bg-white px-2">
        <button type="button" aria-label={`${label} azalt`} disabled={value <= min} onClick={() => onChange(value - 1)} className="inline-flex size-9 items-center justify-center rounded-full bg-slate-100 disabled:opacity-40"><Minus className="size-4" /></button>
        <span className="font-semibold" aria-live="polite">{value}</span>
        <button type="button" aria-label={`${label} artır`} disabled={value >= max} onClick={() => onChange(value + 1)} className="inline-flex size-9 items-center justify-center rounded-full bg-slate-100 disabled:opacity-40"><Plus className="size-4" /></button>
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
  // Tek kişi yalnızca single, iki kişi yalnızca double, üç kişi yalnızca iki triple düzeninden birini alır; kişi sayısı azalınca uygunsuz seçim double'a döner
  const room: RoomType = people < 2 ? "single" : people === 2 ? "double" : people === 3 ? (roomW === "triple" ? "triple" : "tripledbl") : roomFits(roomW, people) ? roomW : "double";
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
  const table = installmentTable(q.total, currency);
  const locked = !!created;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (locked || left === 0) return;
    if (hotels.length && hotel === null) { setHotelTries((n) => n + 1); setError("Lütfen otel seçin."); document.getElementById("tarih")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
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
          <section className="space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold text-navy">1. Tarih ve kişi sayısı</h2>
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
                    {ROOM_TYPES.filter((r) => (people === 2 ? r === "double" : people === 3 ? r === "tripledbl" || r === "triple" : true)).map((r) => <option key={r} value={r} disabled={!roomFits(r, people)}>{ROOM_LABELS[r]}{r === "single" && !hotelSingle ? ` · +${formatMoney(SINGLE_SUPPLEMENT_TRY)} / kişi` : ""}</option>)}
                  </select>
                  {people !== 2 && people !== 3 && <p className="mt-1 text-xs text-slate-500">{hotelSingle ? "Single odada otel seçimindeki tek kişi fiyatı uygulanır." : <>Single odada kişi başı {formatMoney(SINGLE_SUPPLEMENT_TRY)} fark alınır; diğer oda tiplerinde fark yoktur.</>}</p>}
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

          <section className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold text-navy">2. Yolcu bilgileri</h2>
            {foreign && <p className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900">Yurt dışı turlarda <strong>pasaport</strong> bilgisi zorunludur. {tour.documents}</p>}
            {Array.from({ length: people }, (_, i) => {
              const p = getP(i);
              const kind = i < adults ? `${i + 1}. yetişkin` : `${i - adults + 1}. çocuk`;
              return (
                <div key={i} className="space-y-3 rounded-xl border p-4">
                  <p className="font-bold text-navy">{kind}{i === 0 && " (iletişim kişisi)"}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input aria-label={`${kind} adı soyadı`} placeholder="Ad Soyad" required minLength={3} autoComplete={i === 0 ? "name" : "off"} className={cn(input, "sm:col-span-2")} value={p.ad} onChange={(e) => setP(i, { ad: e.target.value })} />
                    {!foreign && (
                      <div className="flex gap-4 text-sm sm:col-span-2" role="radiogroup" aria-label={`${kind} kimlik türü`}>
                        {([["tc", "T.C. Kimlik No"], ["pasaport", "Pasaport No"]] as const).map(([v, l]) => (
                          <label key={v} className="flex min-h-11 cursor-pointer items-center gap-2"><input type="radio" name={`idt-${i}`} checked={p.idType === v} onChange={() => setP(i, { idType: v, idNo: "" })} className="size-4 accent-[#0b2a5b]" />{l}</label>
                        ))}
                      </div>
                    )}
                    <div className="sm:col-span-2">
                      <label htmlFor={`dob-${i}`} className={lab}>Doğum tarihi (GG-AA-YYYY)</label>
                      <input id={`dob-${i}`} required inputMode="numeric" autoComplete={i === 0 ? "bday" : "off"} placeholder="GG-AA-YYYY" maxLength={10} pattern="\d{2}-\d{2}-\d{4}" title="GG-AA-YYYY biçiminde, örn. 15-04-1985" className={input} value={p.dob} onChange={(e) => setP(i, { dob: maskDob(e.target.value) })} />
                    </div>
                    {foreign && i < adults && (
                      <div className="space-y-2 sm:col-span-2">
                        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={p.tr} onChange={(e) => setP(i, { tr: e.target.checked })} className="size-5 accent-[#0b2a5b]" /> T.C. vatandaşıyım</label>
                        {p.tr && (
                          <div>
                            <label htmlFor={`tc-${i}`} className={lab}>T.C. Kimlik No</label>
                            <input id={`tc-${i}`} required autoComplete="off" inputMode="numeric" maxLength={11} pattern="[1-9][0-9]{10}" title="11 haneli T.C. Kimlik No" placeholder="T.C. Kimlik No (11 hane)" className={input} value={p.tc} onChange={(e) => setP(i, { tc: e.target.value.replace(/\D/g, "") })} />
                          </div>
                        )}
                      </div>
                    )}
                    {foreign && <label htmlFor={`pp-${i}`} className={cn(lab, "-mb-2 sm:col-span-2")}>Pasaport No</label>}
                    <input id={foreign ? `pp-${i}` : undefined} aria-label={`${kind} ${p.idType === "tc" ? "T.C. Kimlik No" : "Pasaport No"}`} placeholder={p.idType === "tc" ? "T.C. Kimlik No (11 hane)" : "Pasaport No"} required autoComplete="off" inputMode={p.idType === "tc" ? "numeric" : "text"} maxLength={p.idType === "tc" ? 11 : 9}
                      pattern={p.idType === "tc" ? "[1-9][0-9]{10}" : "[A-Za-z0-9]{6,9}"} className={cn(input, "sm:col-span-2")} value={p.idNo} onChange={(e) => setP(i, { idNo: e.target.value.replace(/\s/g, "") })} />
                  </div>
                </div>
              );
            })}
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label htmlFor="tel" className={lab}>Telefon</label><input id="tel" required type="tel" inputMode="tel" autoComplete="tel" placeholder="05xx xxx xx xx" pattern="[+0-9 ()\-]{10,20}" className={input} value={contact.tel} onChange={(e) => setContact({ ...contact, tel: e.target.value })} /></div>
              <div><label htmlFor="eposta" className={lab}>E-posta</label><input id="eposta" required type="email" autoComplete="email" className={input} value={contact.eposta} onChange={(e) => setContact({ ...contact, eposta: e.target.value })} /></div>
            </div>
          </section>

          <section className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold text-navy">3. Ödeme yöntemi</h2>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Ödeme yöntemi">
              <label className={cn("flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4", mode === "online" ? "border-navy bg-navy/5" : "border-slate-200", !online && "opacity-60")}>
                <input type="radio" name="mode" checked={mode === "online"} disabled={!online} onChange={() => setMode("online")} className="mt-1 size-4 accent-[#0b2a5b]" />
                <span><span className="flex items-center gap-2 font-bold text-navy"><CreditCard className="size-4" aria-hidden /> Kredi / banka kartı</span><span className="text-xs text-slate-600">{online ? "iyzico güvenli ödeme · taksit seçenekleri · anında onay" : "Şu an kullanılamıyor"}</span></span>
              </label>
              <label className={cn("flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4", mode === "havale" ? "border-navy bg-navy/5" : "border-slate-200")}>
                <input type="radio" name="mode" checked={mode === "havale"} onChange={() => setMode("havale")} className="mt-1 size-4 accent-[#0b2a5b]" />
                <span><span className="flex items-center gap-2 font-bold text-navy"><Landmark className="size-4" aria-hidden /> Havale / EFT</span><span className="text-xs text-slate-600">Rezervasyon sonrası banka bilgileri gösterilir</span></span>
              </label>
            </div>
          </section>

          <section className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold text-navy">4. Onaylar</h2>
            <label className="flex items-start gap-2 text-sm text-slate-700"><input type="checkbox" required checked={okContract} onChange={(e) => setOkContract(e.target.checked)} className="mt-0.5 size-5 accent-[#0b2a5b]" />
              <span><Link href="/bilgilendirme/paket-tur-sozlesmesi" target="_blank" className="font-bold underline">Paket Tur Sözleşmesi</Link> ve <Link href="/bilgilendirme/on-bilgilendirme-formu" target="_blank" className="font-bold underline">Ön Bilgilendirme Formu</Link>&apos;nu okudum, kabul ediyorum.</span></label>
            <label className="flex items-start gap-2 text-sm text-slate-700"><input type="checkbox" required checked={okKvkk} onChange={(e) => setOkKvkk(e.target.checked)} className="mt-0.5 size-5 accent-[#0b2a5b]" />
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

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="space-y-4 rounded-2xl bg-white p-5 shadow-lg ring-1 ring-black/5">
          <div><p className="font-extrabold text-navy">{tour.title}</p><div className="mt-1 flex items-center gap-2 text-xs text-slate-600"><TransportBadge transport={tour.transport} /> {durationLabel(tour.nights, tour.days)}</div><p className="mt-1 text-sm text-slate-600">{formatDeparture(date, tour)}{tour.departureLabel && <span className="font-semibold text-navy"> ({tour.departureLabel})</span>} · {tour.departureCity} çıkışlı</p>{hotel !== null && hotels[hotel] && <p className="mt-1 text-xs text-slate-600"><span className="font-semibold">Otel:</span> {hotels[hotel].name}{unit.priceEur ? ` · ${tourPrice(unit)} / kişi` : ""}</p>}</div>
          <dl className="space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between text-slate-600"><dt>{adults} yetişkin × {formatMoney(q.adultUnit, currency)}</dt><dd className="font-semibold text-action">{formatMoney(q.adultUnit * adults, currency)}</dd></div>
            {children > 0 && <div className="flex justify-between text-slate-600"><dt>{children} çocuk × {formatMoney(q.childUnit, currency)}</dt><dd className="font-semibold text-action">{formatMoney(q.childUnit * children, currency)}</dd></div>}
            {q.supplement > 0 && <div className="flex justify-between text-slate-600"><dt>Single oda farkı ({people} kişi)</dt><dd className="font-semibold text-action">{formatMoney(q.supplement, currency)}</dd></div>}
            <div className="flex items-end justify-between border-t pt-2"><dt className="text-slate-700">Toplam (KDV dahil)</dt><dd data-testid="toplam" className="text-2xl font-extrabold text-action">{formatMoney(q.total, currency)}</dd></div>
          </dl>
          {currency !== "TRY" && <p className="text-xs text-slate-500">Tutar, güncel kurla (1 {currency} ≈ {formatMoney(rates[currency], "TRY")}) hesaplanır. Kur örnektir; kesin tutar ödeme anında gösterilir.</p>}
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">Taksit tablosu</p>
            <table className="w-full text-sm"><tbody className="divide-y">{table.map((t) => (
              <tr key={t.count}><td className="py-1.5 text-slate-600">{t.count === 1 ? "Tek çekim" : `${t.count} taksit`}</td><td className="py-1.5 text-right font-semibold text-action">{t.count === 1 ? formatMoney(t.total, currency) : `${t.count} × ${formatMoney(t.monthly, currency)}`}</td></tr>))}</tbody></table>
            <p className="mt-1 text-[11px] text-slate-500">{currency === "TRY" ? "Taksit seçenekleri kartınızın bankasına göre ödeme formunda netleşir; vade farkı bankaya göre değişebilir." : "Yabancı para ile ödemelerde tek çekim yapılır."}</p>
          </div>
          <button type="submit" disabled={pending || locked || left === 0} className={cn(actionButton, "w-full")}>{pending ? "İşleniyor…" : mode === "online" ? "Ödemeye Geç" : "Rezervasyonu Tamamla"}</button>
          <p className="flex items-center justify-center gap-1 text-center text-[11px] text-slate-500"><ShieldCheck className="size-3.5" aria-hidden /> {!tour.hideCapacity && `Asgari ${tour.minPeople} kişi · `}Kart bilgisi sitemizde tutulmaz</p>
        </div>
      </aside>
    </form>
  );
}
