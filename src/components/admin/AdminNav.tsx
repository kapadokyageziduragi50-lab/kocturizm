"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Banknote, Ban, Send, CalendarCheck, ClipboardList, Contact, Database, KeyRound, LayoutDashboard, Mail, MapPinned, Newspaper, ScrollText, ShieldCheck, Users, CalendarDays, Settings, Megaphone, BookOpen, Star, Image as ImageIcon } from "lucide-react";
import type { Perm } from "@/lib/roles";
import { cn } from "@/lib/utils";

const items: { href: string; label: string; icon: typeof Users; perm?: Perm; exact?: boolean }[] = [
  { href: "/yonetim", label: "Özet", icon: LayoutDashboard, exact: true },
  { href: "/yonetim/finans", label: "Kazanç / Zarar", icon: Banknote, perm: "finans" },
  { href: "/yonetim/rezervasyonlar", label: "Rezervasyonlar", icon: CalendarCheck, perm: "rezervasyon" },
  { href: "/yonetim/iptal-talepleri", label: "İptal Talepleri", icon: Ban, perm: "rezervasyon" },
  { href: "/yonetim/musteriler", label: "Müşteriler", icon: Contact, perm: "musteri" },
  { href: "/admin/yolcular", label: "Yolcu Listesi", icon: Users, perm: "kimlik" },
  { href: "/yonetim/operasyon", label: "Operasyon", icon: ClipboardList, perm: "operasyon" },
  { href: "/yonetim/turlar", label: "Turlar", icon: MapPinned, perm: "tur" },
  { href: "/yonetim/kontenjan", label: "Kontenjan / Tarihler", icon: CalendarDays, perm: "tur" },
  { href: "/yonetim/mesajlar", label: "Mesajlar", icon: Mail, perm: "mesaj" },
  { href: "/yonetim/bildirimler", label: "Müşteri Bildirimleri", icon: Send, perm: "mesaj" },
  { href: "/yonetim/aboneler", label: "Bülten Aboneleri", icon: Newspaper, perm: "mesaj" },
  { href: "/yonetim/kampanyalar", label: "Kampanya / SSS", icon: Megaphone, perm: "icerik" },
  { href: "/yonetim/icerik", label: "Blog / Rehber", icon: BookOpen, perm: "icerik" },
  { href: "/yonetim/yorumlar", label: "Yorumlar", icon: Star, perm: "icerik" },
  { href: "/yonetim/gorseller", label: "Ana Sayfa Görselleri", icon: ImageIcon, perm: "icerik" },
  { href: "/yonetim/ayarlar", label: "Site Ayarları", icon: Settings, perm: "ayar" },
  { href: "/yonetim/kullanicilar", label: "Kullanıcılar", icon: ShieldCheck, perm: "kullanici" },
  { href: "/yonetim/kayitlar", label: "İşlem Kayıtları", icon: ScrollText, perm: "kayit" },
  { href: "/yonetim/sistem", label: "Sistem / Yedek", icon: Database, perm: "yedek" },
  { href: "/yonetim/hesap", label: "Hesabım", icon: KeyRound },
];

export function AdminNav({ orientation, perms, badges = {} }: { orientation: "side" | "top"; perms: Perm[]; badges?: Record<string, number> }) {
  const path = usePathname();
  return (
    <nav aria-label="Yönetim menüsü" className={orientation === "side" ? "flex min-h-0 flex-col gap-1 overflow-y-auto" : "flex gap-2 overflow-x-auto px-3 py-2"}>
      {items.filter((i) => !i.perm || perms.includes(i.perm)).map(({ href, label, icon: Icon, exact }) => {
        const on = exact ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined}
            className={cn("inline-flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors",
              orientation === "side" ? (on ? "bg-white text-navy" : "text-white/80 hover:bg-white/10 hover:text-white") : (on ? "bg-navy text-white" : "bg-slate-100 text-navy"))}>
            <Icon className="size-5" aria-hidden /> {label}{(badges[href] ?? 0) > 0 && <span className="ml-auto rounded-full bg-action px-2 py-0.5 text-xs font-bold text-white" aria-label={`${badges[href]} bekleyen`}>{badges[href]}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
