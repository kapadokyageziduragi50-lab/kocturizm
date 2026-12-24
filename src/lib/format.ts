/** Fiyatı henüz girilmemiş tur (price: 0): sayfada fiyat yerine "Fiyat sorunuz" ve bilgi alma kutusu çıkar, rezervasyon alınmaz. */
export const hasPrice = (t: { price: number; priceEur?: number }) => t.price > 0;

/** Tur fiyatı etiketi: turda sabit Euro fiyatı (priceEur) varsa "€579", yoksa TL; fiyat girilmemişse "Fiyat sorunuz". n = kişi sayısı çarpanı. */
export const tourPrice = (t: { price: number; priceEur?: number }, n = 1) =>
  !hasPrice(t) ? "Fiyat sorunuz" : t.priceEur ? `€${new Intl.NumberFormat("tr-TR").format(t.priceEur * n)}` : formatPrice(t.price * n);

export const formatPrice = (n: number) =>
  `₺${new Intl.NumberFormat("tr-TR").format(n)}`;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

/** "23 Nisan 2027 Cuma": tarih ve haftanın günü (ISO tarih UTC gün olarak okunur). */
export const formatDateDay = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long", timeZone: "UTC" }).format(new Date(iso.slice(0, 10) + "T00:00:00Z"));

/** Çok günlük turlarda "18 Mayıs 2027 Salı – 22 Mayıs 2027 Cumartesi" (başlangıç – bitiş); tek günlükte yalnızca tarih ve gün. */
export const formatDateRange = (iso: string, days: number) =>
  days > 1 ? `${formatDateDay(iso)} – ${formatDateDay(new Date(Date.parse(iso.slice(0, 10) + "T00:00:00Z") + (days - 1) * 86_400_000).toISOString().slice(0, 10))}` : formatDateDay(iso);

/** Hareket tarihi etiketi: konaklamalı turda yalnızca çıkış tarihi ("6 Mart 2027"), günübirlikte tarih ve gün. */
export const formatDeparture = (iso: string, tour: { nights: number; days: number }) =>
  tour.nights > 0
    ? new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso.slice(0, 10) + "T00:00:00Z"))
    : formatDateRange(iso, tour.days);

/** "23 Nisan Cuma": gün, ay ve haftanın günü (yılsız). */
export const formatDayMonthWeekday = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", weekday: "long", timeZone: "UTC" }).format(new Date(iso.slice(0, 10) + "T00:00:00Z"));

export const formatShortDate = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" }).format(new Date(iso));

/** Süre etiketi. Konaklamasız tek günlük turlar (kiralama/bilet dahil) "Günübirlik" yazar; çok günlük konaklamasız hizmetlerde "N Gün". Turda `durationText` varsa o kullanılır (sondaki "Tur" kelimesi atılır: "Günübirlik Tur" → "Günübirlik"). */
export const durationLabel = (nights: number, days: number, text?: string) =>
  text ? text.replace(/\s+Tur(u)?$/i, "") : nights === 0 ? (days <= 1 ? "Günübirlik" : `${days} Gün`) : `${nights} Gece / ${days} Gün`;

/** Bugünden verilen ISO tarihe kalan gün (geçmişse negatif). */
export const daysUntil = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);

/** "30.12.2026": gün.ay.yıl (liste kartlarındaki "sonraki hareket" için). */
export const formatNumericDate = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(new Date(iso.slice(0, 10) + "T00:00:00Z"));
