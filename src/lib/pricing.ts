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

export const isCurrency = (v: unknown): v is Currency => v === "TRY" || v === "EUR" || v === "USD";
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function ratesFromEnv(env: Record<string, string | undefined> = process.env): Rates {
  const num = (v: string | undefined, d: number) => { const n = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : d; };
  return { TRY: 1, EUR: num(env.FX_EUR_TRY, DEFAULT_RATES.EUR), USD: num(env.FX_USD_TRY, DEFAULT_RATES.USD) };
}

export interface Quote { currency: Currency; adults: number; children: number; adultUnit: number; childUnit: number; total: number }

/** Kişi sayısına ve para birimine göre toplam. Çocuk fiyatı yetişkin fiyatının childPercent'i kadardır. */
export function quote(o: { unitTry: number; adults: number; children: number; childPercent?: number; currency: Currency; rates: Rates }): Quote {
  const pct = o.childPercent && o.childPercent > 0 && o.childPercent <= 100 ? o.childPercent : DEFAULT_CHILD_PERCENT;
  const adultUnit = round2(o.unitTry / o.rates[o.currency]);
  const childUnit = round2((o.unitTry * pct) / 100 / o.rates[o.currency]);
  const total = round2((o.unitTry * o.adults + ((o.unitTry * pct) / 100) * o.children) / o.rates[o.currency]);
  return { currency: o.currency, adults: o.adults, children: o.children, adultUnit, childUnit, total };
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
