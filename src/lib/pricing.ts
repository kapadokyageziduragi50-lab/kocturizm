/** Çok para birimli fiyat hesabı (istemci + sunucu ortak, saf fonksiyonlar). Turların liste fiyatı TL'dir. */
export type Currency = "TRY" | "EUR" | "USD";
export const CURRENCIES: Currency[] = ["TRY", "EUR", "USD"];
export const CURRENCY_NAMES: Record<Currency, string> = { TRY: "Türk Lirası (₺)", EUR: "Euro (€)", USD: "ABD Doları ($)" };
/** 1 birim yabancı paranın TL karşılığı */
export type Rates = Record<Currency, number>;
/** ÖRNEK kurlar; gerçek kurlar FX_EUR_TRY / FX_USD_TRY ortam değişkenleriyle verilir. */
export const DEFAULT_RATES: Rates = { TRY: 1, EUR: 45, USD: 40 };
export const DEFAULT_CHILD_PERCENT = 75;
export const INSTALLMENT_COUNTS = [1, 2, 3, 6, 9] as const;

/** Otel odası düzeni. Herkes (çocuk dahil) normal yatakta yatar; odalar kişi sayısına göre ayrılır. Yalnızca tek kişilik katılımda single (farklı). */
export type RoomType = "single" | "double" | "twin" | "tripledbl" | "triple" | `oda-${number}-${number}` | `oda-${number}-${number}-${number}`; // oda-<double>-<triple>[-<4 kişilik>] (4+ kişi)
export const ROOM_LABELS: Record<"single" | "double" | "twin" | "tripledbl" | "triple", string> = { single: "Single (tek kişilik)", double: "Double (çift kişilik yatak)", twin: "Twin (çift kişilik, 2 ayrı yatak)", tripledbl: "Triple (1 Double + 1 Tek yatak)", triple: "Triple (3 ayrı yatak)" };
export const SINGLE_SUPPLEMENT_TRY = 1000;
/** Kişi sayısına göre seçilebilecek oda düzenleri; ilki varsayılandır. */
export function roomOptions(people: number): RoomType[] {
  if (people <= 1) return ["single"];
  if (people === 2) return ["double"];
  if (people === 3) return ["tripledbl", "triple"];
  const combos: RoomType[] = [];
  for (let quads = 0; quads * 4 <= people; quads++) {
    const rest = people - quads * 4; // kalan kişiler double ve triple odalara bölünür (tek kişi kalamaz)
    if (rest === 1) continue;
    for (let triples = rest % 2; triples * 3 <= rest; triples += 2) combos.push(quads ? `oda-${(rest - triples * 3) / 2}-${triples}-${quads}` : `oda-${(rest - triples * 3) / 2}-${triples}`);
  }
  return combos;
}
const COMBO = /^oda-(\d{1,2})-(\d{1,2})(?:-(\d{1,2}))?$/;
export const isRoomType = (v: unknown): v is RoomType => typeof v === "string" && (v in ROOM_LABELS || COMBO.test(v));
export function roomLabel(v: string | null | undefined) {
  if (!isRoomType(v)) return "";
  const m = COMBO.exec(v);
  if (!m) return ROOM_LABELS[v as keyof typeof ROOM_LABELS];
  return [Number(m[1]) && `${m[1]} Double oda (çift kişilik yatak)`, Number(m[2]) && `${m[2]} Triple oda (3 kişilik)`, Number(m[3] ?? 0) && `${m[3]} Dört kişilik oda`].filter(Boolean).join(" + ");
}
/** Oda düzeni kişi sayısına uygun mu? */
export const roomFits = (room: RoomType, people: number) => roomOptions(people).includes(room);
/** Single oda farkı (TL): oda seçilen her kişi için. */
export const roomSupplementTry = (room: RoomType | null | undefined, people: number) => (room === "single" ? SINGLE_SUPPLEMENT_TRY * people : 0);

export const isCurrency = (v: unknown): v is Currency => v === "TRY" || v === "EUR" || v === "USD";
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function ratesFromEnv(env: Record<string, string | undefined> = process.env): Rates {
  const num = (v: string | undefined, d: number) => { const n = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : d; };
  return { TRY: 1, EUR: num(env.FX_EUR_TRY, DEFAULT_RATES.EUR), USD: num(env.FX_USD_TRY, DEFAULT_RATES.USD) };
}

export interface Quote { currency: Currency; adults: number; children: number; adultUnit: number; childUnit: number; supplement: number; total: number }

/** Çocuğun ödediği yüzde: tek yetişkinle katılan çocuk tam (yetişkin) ücret öder; aksi halde turun childPercent'i (yoksa %75). */
export const childPercentFor = (adults: number, childPercent?: number) =>
  adults === 1 ? 100 : childPercent && childPercent > 0 && childPercent <= 100 ? childPercent : DEFAULT_CHILD_PERCENT;

/** Kişi sayısına ve para birimine göre toplam (çocuk fiyatı: childPercentFor). */
export function quote(o: { unitTry: number; adults: number; children: number; childPercent?: number; supplementTry?: number; currency: Currency; rates: Rates }): Quote {
  const pct = childPercentFor(o.adults, o.childPercent);
  const adultUnit = round2(o.unitTry / o.rates[o.currency]);
  const childUnit = round2((o.unitTry * pct) / 100 / o.rates[o.currency]);
  const sup = o.supplementTry ?? 0;
  const total = round2((o.unitTry * o.adults + ((o.unitTry * pct) / 100) * o.children + sup) / o.rates[o.currency]);
  return { currency: o.currency, adults: o.adults, children: o.children, adultUnit, childUnit, supplement: round2(sup / o.rates[o.currency]), total };
}

/** Taksit tablosu (örnek, faizsiz bölüm). Taksit yalnızca TL kartlarda sunulur; gerçek seçenekler iyzico formunda kart BIN'ine göre gelir. */
export function installmentTable(total: number, currency: Currency) {
  const counts = currency === "TRY" ? INSTALLMENT_COUNTS : ([1] as const);
  return counts.map((count) => ({ count, monthly: round2(total / count), total }));
}

export function formatMoney(amount: number, currency: Currency | string = "TRY") {
  const cur = isCurrency(currency) ? currency : "TRY";
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency: cur, minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 }).format(amount);
}
