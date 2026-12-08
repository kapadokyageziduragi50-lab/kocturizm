/** Basit bot süzgeci: gizli "website" alanı doluysa veya form 2 sn'den kısa sürede gönderildiyse bot sayılır. */
export const MIN_FILL_MS = 2000;
export const looksLikeBot = (honeypot: unknown, elapsedMs: unknown) =>
  String(honeypot ?? "").trim() !== "" || !(Number(elapsedMs) >= MIN_FILL_MS);
