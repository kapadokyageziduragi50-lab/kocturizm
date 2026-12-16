"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { categories } from "@/data/tours";
import { cn } from "@/lib/utils";

/** menuOnly: başlık bir sayfaya gitmez, yalnızca açılır listeyi açar (yönlendirme listedeki bağlantılardan yapılır). */
type Item = { href: string; label: string; match: string; menuOnly?: boolean; items?: { href: string; label: string }[] };
/** Menüde açılır listede gösterilmeyen kategoriler (sayfaları ve turları yerinde kalır). */
const hiddenInMenu = new Set(["gurcistan"]);
const sub = (g: string) => categories.filter((c) => c.group === g && !hiddenInMenu.has(c.id)).map((c) => ({ href: `/turlar?kategori=${c.id}`, label: c.name }));
const menus: Item[] = [
  { href: "/turlar", label: "Turlar", match: "all", items: [{ href: "/turlar", label: "Tüm Turlar" }, { href: "/turlar?grup=yurtici", label: "Yurt İçi Turları" }, { href: "/turlar?grup=yurtdisi", label: "Yurt Dışı Turları" }, { href: "/turlar?grup=kiralama", label: "Otobüs Kiralama" }, { href: "/turlar?sehir=Nev%C5%9Fehir", label: "Nevşehir Çıkışlı Turlar" }, { href: "/turlar?sehir=Kayseri", label: "Kayseri Çıkışlı Turlar" }] },
  { href: "/turlar?grup=yurtici", label: "Yurt İçi", match: "yurtici", items: sub("yurtici") },
  { href: "/turlar?grup=yurtdisi", label: "Yurt Dışı", match: "yurtdisi", menuOnly: true, items: sub("yurtdisi") },
  { href: "/turlar?sehir=Nev%C5%9Fehir", label: "Nevşehir Çıkışlı", match: "sehir:Nevşehir" },
  { href: "/turlar?sehir=Kayseri", label: "Kayseri Çıkışlı", match: "sehir:Kayseri" },
  { href: "/turlar?grup=kiralama", label: "Otobüs Kiralama", match: "kiralama" },
];

/** Üst menü; bulunulan bölüm turuncu çizgiyle işaretlenir. */
export function NavLinks() {
  const path = usePathname();
  const sp = useSearchParams();
  const grup = sp.get("grup") ?? categories.find((c) => c.id === sp.get("kategori"))?.group ?? "";
  const current = path === "/kampanyalar" ? "kampanya" : path.startsWith("/blog") ? "blog" : path === "/turlar" ? (sp.get("sehir") ? `sehir:${sp.get("sehir")}` : grup || "all") : "";
  return (
    <nav aria-label="Ana menü" className="hidden items-center gap-1.5 min-[1440px]:flex">
      {menus.map((m, idx) => {
        const on = current === m.match;
        const link = cn("relative inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 xl:px-3 py-2 text-[15px] font-bold hover:bg-slate-100", on ? "text-action after:absolute after:inset-x-3 after:-bottom-[15px] after:h-0.5 after:bg-action" : "text-navy");
        const sep = idx > 0 && <span aria-hidden className="h-5 w-px shrink-0 bg-gray-200" />;
        return <Fragment key={m.label}>{sep}{m.items ? (
          <div className="group relative">
            {m.menuOnly
              ? <button type="button" aria-haspopup="true" className={link}>{m.label} <ChevronDown className="size-4" aria-hidden /></button>
              : <Link href={m.href} aria-current={on ? "page" : undefined} className={link}>{m.label} <ChevronDown className="size-4" aria-hidden /></Link>}
            <div className="invisible absolute left-0 top-full z-50 min-w-56 rounded-xl bg-white p-2 opacity-0 shadow-xl ring-1 ring-black/10 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              {m.items.map((i) => <Link key={i.href} href={i.href} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-navy">{i.label}</Link>)}
            </div>
          </div>
        ) : <Link href={m.href} aria-current={on ? "page" : undefined} className={link}>{m.label}</Link>}</Fragment>;
      })}
    </nav>
  );
}
