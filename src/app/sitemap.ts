import type { MetadataRoute } from "next";
import { allSlugs } from "@/lib/tour-store";
import { listPosts } from "@/lib/content-store";
import { hotelRegionLinks } from "@/data/hotel-regions";
import { hotelTypeHref, hotelTypes } from "@/data/hotel-types";
import { legalDocs } from "@/data/legal";

export const dynamic = "force-dynamic";
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://nigkoc-turizm.example";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/turlar", "/kampanyalar", "/acentelerimiz", "/iletisim", "/grup-teklif", "/okul-turlari", "/hakkimizda", "/sss", "/blog", "/otellerimiz"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}` })),
    ...hotelRegionLinks.map((r) => ({ url: `${base}${r.href}` })),
    ...hotelTypes.map((t) => ({ url: `${base}${hotelTypeHref(t.id)}` })),
    ...allSlugs().map((slug) => ({ url: `${base}/turlar/${slug}` })),
    ...listPosts().map((p) => ({ url: `${base}/blog/${p.slug}` })),
    ...legalDocs.map((d) => ({ url: `${base}/bilgilendirme/${d.slug}` })),
  ];
}
