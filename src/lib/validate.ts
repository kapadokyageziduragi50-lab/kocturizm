/** T.C. Kimlik No: 11 hane, ilk hane 0 olamaz, 10. ve 11. hane sağlama algoritmasına uymalı. */
export function isValidTc(v: string): boolean {
  if (!/^[1-9]\d{10}$/.test(v)) return false;
  const d = v.split("").map(Number);
  const odd = d[0] + d[2] + d[4] + d[6] + d[8];
  const even = d[1] + d[3] + d[5] + d[7];
  if (((odd * 7 - even) % 10 + 10) % 10 !== d[9]) return false;
  return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}

/** Pasaport No: 6-9 karakter harf/rakam (ülkeye göre değişir, bu nedenle gevşek tutulur). */
export const isValidPassport = (v: string) => /^[A-Z0-9]{6,9}$/i.test(v);

/** Türkiye cep telefonunu 905XXXXXXXXX biçimine çevirir; geçersizse null. */
export function normalizePhoneTR(raw: string): string | null {
  let d = raw.replace(/[^\d]/g, "");
  if (d.startsWith("90") && d.length === 12) d = d.slice(2);
  else if (d.startsWith("0") && d.length === 11) d = d.slice(1);
  return /^5\d{9}$/.test(d) ? `90${d}` : null;
}

export const maskId = (v: string) => (v.length <= 5 ? "•".repeat(v.length) : `${v.slice(0, 3)}${"•".repeat(v.length - 5)}${v.slice(-2)}`);
