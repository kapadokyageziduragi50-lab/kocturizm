"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { categories } from "@/data/tours";
import { cn } from "@/lib/utils";

/** menuOnly: başlık bir sayfaya gitmez, yalnızca açılır listeyi açar (yönlendirme listedeki bağlantılardan yapılır). */
export type NavItem = { href: string; label: string; match: string; menuOnly?: boolean; items?: { href: string; label: string }[] };
/** Menüde açılır listede gösterilmeyen kategoriler (sayfaları ve turları yerinde kalır). */
const hiddenInMenu = new Set(["gurcistan"]);
const sub = (g: string) => categories.filter((c) => c.group === g && !hiddenInMenu.has(c.id)).map((c) => ({ href: `/turlar?kategori=${c.id}`, label: c.name }));
const STAY = "kisa,orta,uzun";

export const menus: NavItem[] = [
  { href: "/", label: "Ana Sayfa", match: "home" },
  { href: "/hakkimizda", label: "Kurumsal", match: "kurumsal", menuOnly: true, items: [{ href: "/hakkimizda", label: "Hakkımızda" }, { href: "/acentelerimiz", label: "Acentelerimiz" }, { href: "/iletisim", label: "İletişim" }] },
  { href: "/turlar?sure=gunubirlik", label: "Günübirlik Turlar", match: "gunubirlik" },
  { href: `/turlar?sure=${STAY}`, label: "Konaklamalı Turlar", match: "konaklamali", items: [{ href: `/turlar?sure=${STAY}`, label: "Tüm Konaklamalı Turlar" }, ...sub("yurtici")] },
  { href: "/turlar?grup=yurtdisi", label: "Yurt Dışı Turları", match: "yurtdisi", menuOnly: true, items: sub("yurtdisi") },
  { href: "/turlar", label: "Çıkışlı Turlar", match: "sehir", menuOnly: true, items: [{ href: "/turlar?sehir=Ni%C4%9Fde", label: "Niğde Çıkışlı" }, { href: "/turlar?sehir=Nev%C5%9Fehir", label: "Nevşehir Çıkışlı" }, { href: "/turlar?sehir=Kayseri", label: "Kayseri Çıkışlı" }] },
  { href: "/turlar?grup=kiralama", label: "Otobüs Kiralama", match: "kiralama" },
  { href: "/kampanyalar", label: "Kampanyalar", match: "kampanya" },
  { href: "/sss", label: "Yardım Merkezi", match: "yardim" },
  { href: "/blog", label: "Blog", match: "blog" },
];

/** Üst menü (geniş ekran); bulunulan bölüm turuncu çizgiyle işaretlenir. */
export function NavLinks() {
  const path = usePathname();
  const sp = useSearchParams();
  const grup = sp.get("grup") ?? categories.find((c) => c.id === sp.get("kategori"))?.group ?? "";
  const sure = sp.get("sure");
  const current =
    path === "/" ? "home"
    : path === "/kampanyalar" ? "kampanya"
    : path.startsWith("/blog") ? "blog"
    : path === "/sss" ? "yardim"
    : ["/hakkimizda", "/acentelerimiz", "/iletisim"].includes(path) ? "kurumsal"
    : path === "/turlar" ? (sp.get("sehir") ? "sehir" : sure === "gunubirlik" ? "gunubirlik" : sure || grup === "yurtici" ? "konaklamali" : grup)
    : "";
  return (
    <nav aria-label="Ana menü" className="flex h-full items-stretch justify-between">
      {menus.map((m) => {
        const on = current === m.match;
        const link = cn("relative inline-flex h-full items-center gap-1 whitespace-nowrap px-1.5 text-[13.5px] font-semibold transition-colors hover:text-navy 2xl:px-2.5 2xl:text-[15px]", on ? "text-action after:absolute after:inset-x-1.5 after:bottom-0 after:h-[3px] after:rounded-full after:bg-action" : "text-slate-600");
        return m.items ? (
          <div key={m.label} className="group relative">
            {m.menuOnly
              ? <button type="button" aria-haspopup="true" className={link}>{m.label} <ChevronDown className="size-3.5 transition group-hover:rotate-180" aria-hidden /></button>
              : <Link href={m.href} aria-current={on ? "page" : undefined} className={link}>{m.label} <ChevronDown className="size-3.5 transition group-hover:rotate-180" aria-hidden /></Link>}
            <div className="invisible absolute left-0 top-full z-50 min-w-60 rounded-b-2xl rounded-t-md bg-white p-2 opacity-0 shadow-xl ring-1 ring-black/10 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              {m.items.map((i) => <Link key={i.label} href={i.href} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-navy">{i.label}</Link>)}
            </div>
          </div>
        ) : <Link key={m.label} href={m.href} aria-current={on ? "page" : undefined} className={link}>{m.label}</Link>;
      })}
    </nav>
  );
}
