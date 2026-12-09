export const formatPrice = (n: number) =>
  `₺${new Intl.NumberFormat("tr-TR").format(n)}`;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

export const formatShortDate = (iso: string) =>
  new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" }).format(new Date(iso));

/** Süre etiketi. Kiralama/bilet gibi konaklamasız hizmetlerde "Günübirlik"; konaklamasız turlarda "0 Gece / 1 Gün". */
export const durationLabel = (nights: number, days: number, category?: string, text?: string) =>
  text ? text :
  nights === 0 && (!category || category === "kiralama" || category === "bilet") ? (days <= 1 ? "Günübirlik" : `${days} Gün`) : `${nights} Gece / ${days} Gün`;

/** Bugünden verilen ISO tarihe kalan gün (geçmişse negatif). */
export const daysUntil = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
