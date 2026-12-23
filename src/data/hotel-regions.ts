/** Menüde ve otel sayfalarında kullanılan bölge listesi (sıra burada belirlenir). Otel verisi `hotels.ts`tedir; menü istemci tarafında çalıştığı için ayrı tutulur. */
export const hotelRegionMenu = [
  { id: "alanya", name: "Alanya" },
  { id: "belek", name: "Belek" },
  { id: "side", name: "Side" },
  { id: "kemer", name: "Kemer" },
  { id: "bodrum", name: "Bodrum" },
  { id: "marmaris-fethiye", name: "Marmaris ve Fethiye" },
  { id: "kusadasi", name: "Kuşadası" },
  { id: "cesme", name: "Çeşme" },
  { id: "kapadokya", name: "Kapadokya" },
  { id: "istanbul", name: "İstanbul" },
  { id: "karadeniz", name: "Karadeniz" },
  { id: "mardin", name: "Mardin" },
] as const;

export type HotelRegionId = (typeof hotelRegionMenu)[number]["id"];
export const hotelRegionLinks = hotelRegionMenu.map((r) => ({ href: `/otellerimiz/${r.id}`, label: `${r.name} Otelleri` }));
