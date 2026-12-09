"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { categories } from "@/data/tours";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; match: string; items?: { href: string; label: string }[]; wide?: boolean };
const sub = (g: string) => categories.filter((c) => c.group === g).map((c) => ({ href: `/turlar?kategori=${c.id}`, label: c.name }));
const menus: Item[] = [
  { href: "/turlar", label: "Turlar", match: "all", items: [{ href: "/turlar", label: "Tüm Turlar" }, { href: "/turlar?grup=yurtici", label: "Yurt İçi Turları" }, { href: "/turlar?grup=yurtdisi", label: "Yurt Dışı Turları" }, { href: "/turlar?grup=kiralama", label: "Otobüs Kiralama" }, { href: "/turlar?grup=bilet", label: "Uçak Bileti" }, { href: "/turlar?sehir=Nev%C5%9Fehir", label: "Nevşehir Çıkışlı Turlar" }, { href: "/turlar?sehir=Kayseri", label: "Kayseri Çıkışlı Turlar" }] },
  { href: "/turlar?grup=yurtici", label: "Yurt İçi", match: "yurtici", items: sub("yurtici") },
  { href: "/turlar?grup=yurtdisi", label: "Yurt Dışı", match: "yurtdisi", items: sub("yurtdisi") },
  { href: "/turlar?sehir=Nev%C5%9Fehir", label: "Nevşehir Çıkışlı", match: "sehir:Nevşehir", wide: true },
  { href: "/turlar?sehir=Kayseri", label: "Kayseri Çıkışlı", match: "sehir:Kayseri", wide: true },
  { href: "/turlar?grup=kiralama", label: "Otobüs Kiralama", match: "kiralama" },
  { href: "/turlar?grup=bilet", label: "Uçak Bileti", match: "bilet" },
  { href: "/kampanyalar", label: "Kampanyalar", match: "kampanya" },
  { href: "/blog", label: "Blog & Rehber", match: "blog" },
];

/** Üst menü; bulunulan bölüm turuncu çizgiyle işaretlenir. */
export function NavLinks() {
  const path = usePathname();
  const sp = useSearchParams();
  const grup = sp.get("grup") ?? categories.find((c) => c.id === sp.get("kategori"))?.group ?? "";
  const current = path === "/kampanyalar" ? "kampanya" : path.startsWith("/blog") ? "blog" : path === "/turlar" ? (sp.get("sehir") ? `sehir:${sp.get("sehir")}` : grup || "all") : "";
  return (
    <nav aria-label="Ana menü" className="hidden items-center gap-1 lg:flex">
      {menus.map((m) => {
        const on = current === m.match;
        const link = cn("relative inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[15px] font-bold hover:bg-slate-100", on ? "text-action after:absolute after:inset-x-3 after:-bottom-[15px] after:h-0.5 after:bg-action" : "text-navy");
        return m.items ? (
          <div key={m.label} className="group relative">
            <Link href={m.href} aria-current={on ? "page" : undefined} className={link}>{m.label} <ChevronDown className="size-4" aria-hidden /></Link>
            <div className="invisible absolute left-0 top-full z-50 min-w-56 rounded-xl bg-white p-2 opacity-0 shadow-xl ring-1 ring-black/10 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              {m.items.map((i) => <Link key={i.href} href={i.href} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-navy">{i.label}</Link>)}
            </div>
          </div>
        ) : <Link key={m.label} href={m.href} aria-current={on ? "page" : undefined} className={cn(link, m.wide && "hidden whitespace-nowrap min-[1500px]:inline-flex")}>{m.label}</Link>;
      })}
    </nav>
  );
}
