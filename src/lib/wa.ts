/** Türkiye numarasından wa.me bağlantısı (0 5xx … → 905xx …). */
export const waLink = (phone: string) => `https://wa.me/90${phone.replace(/\D/g, "").replace(/^0/, "")}`;
