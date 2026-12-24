/** Çocuk yaşı denetimi (istemci + sunucu ortak). Yaş, bugünün tarihine göre tamamlanmış yıl olarak hesaplanır. */
export function ageFromDob(dob: string, now = new Date()): number | null {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(dob);
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = new Date(y, mo - 1, d);
  if (t.getFullYear() !== y || t.getMonth() !== mo - 1 || t.getDate() !== d || t > now) return null;
  return now.getFullYear() - y - (now.getMonth() < mo - 1 || (now.getMonth() === mo - 1 && now.getDate() < d) ? 1 : 0);
}

/** Turun çocuk yaş aralığı ("7-10") dışındaysa hata metni; aralık tanımlı değilse veya tarih eksikse null. */
export function childAgeError(dob: string, range: string | undefined, now = new Date()): string | null {
  const m = /^(\d+)\s*-\s*(\d+)$/.exec(range ?? "");
  const age = ageFromDob(dob, now);
  if (!m || age === null) return null;
  if (age > Number(m[2])) return `Yaş ${age}: çocuk ücreti ${range} yaş içindir. Lütfen yetişkin olarak ekleyin.`;
  if (age < Number(m[1])) return `Yaş ${age}: çocuk ücreti ${range} yaş içindir. Bu yaş için lütfen bizi arayın.`;
  return null;
}
