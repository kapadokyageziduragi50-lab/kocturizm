/**
 * İstemci IP'si (hız sınırları için). Zincirin SON girdisi alınır: onu en yakın ters vekil ekler, öncekileri istemci uydurabilir.
 * Uygulama bir ters vekil (nginx, Cloudflare vb.) arkasında yayınlanmalıdır; doğrudan açılırsa başlık taklit edilebilir.
 */
export const clientIpFrom = (forwarded: string | null | undefined) => forwarded?.split(",").at(-1)?.trim().slice(0, 64) || "yerel";
