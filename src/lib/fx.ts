import { DEFAULT_RATES, ratesFromEnv, type Rates } from "./pricing";

export interface RateInfo { rates: Rates; source: "env" | "tcmb" | "ornek"; at: string | null }

const TTL = 60 * 60_000;
const RETRY = 5 * 60_000; // TCMB'ye ulaşılamazsa 5 dk boyunca tekrar denenmez (sayfaları yavaşlatmasın)
const WAIT = 1500; // ilk kur henüz yokken en fazla bu kadar beklenir
let cache: { at: number; rates: Rates } | null = null;
let lastTry = 0;
let inflight: Promise<void> | null = null;

/** TCMB günlük kur XML'inden (döviz satış) EUR/USD → TL. Başarısızsa null. */
export function parseTcmb(xml: string): Rates | null {
  const pick = (code: string) => {
    const m = new RegExp('CurrencyCode="' + code + '"[\\s\\S]*?<ForexSelling>([\\d.,]+)</ForexSelling>').exec(xml);
    const n = m ? Number(m[1].replace(",", ".")) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const eur = pick("EUR"), usd = pick("USD");
  return eur && usd ? { TRY: 1, EUR: eur, USD: usd } : null;
}

async function refresh() {
  try {
    const res = await fetch(process.env.FX_URL || "https://www.tcmb.gov.tr/kurlar/today.xml", { signal: AbortSignal.timeout(4000), cache: "no-store" });
    const parsed = res.ok ? parseTcmb(await res.text()) : null;
    if (parsed) cache = { at: Date.now(), rates: parsed };
  } catch { /* eski kur (varsa) kullanılmaya devam eder */ }
}

/**
 * Kur kaynağı sırası: FX_EUR_TRY/FX_USD_TRY ortam değişkenleri (sabitlenmiş) → TCMB günlük kur (1 saat önbellek) → ÖRNEK sabit kur.
 * FX_SOURCE=off ile TCMB sorgusu kapatılabilir (testler/çevrimdışı).
 */
export async function getRateInfo(): Promise<RateInfo> {
  if (process.env.FX_EUR_TRY && process.env.FX_USD_TRY) return { rates: ratesFromEnv(), source: "env", at: null };
  if (process.env.FX_SOURCE !== "off") {
    const age = Date.now() - lastTry;
    if (!inflight && age > (cache ? TTL : RETRY)) { lastTry = Date.now(); inflight = refresh().finally(() => { inflight = null; }); }
    // Kur varsa beklemeden döner (arka planda yenilenir); yoksa kısa süre bekler, olmazsa örnek kura düşer.
    if (!cache && inflight) await Promise.race([inflight, new Promise((r) => setTimeout(r, WAIT))]);
    if (cache) return { rates: cache.rates, source: "tcmb", at: new Date(cache.at).toISOString() };
  }
  return { rates: { ...DEFAULT_RATES, ...ratesFromEnv() }, source: "ornek", at: null };
}
export const getRates = async () => (await getRateInfo()).rates;
