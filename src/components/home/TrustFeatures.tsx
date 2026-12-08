import { CreditCard, Gift, Headset, ShieldCheck } from "lucide-react";

const items = [
  { Icon: ShieldCheck, title: "Güvenli Rezervasyon", text: "TÜRSAB güvencesiyle planını yap" },
  { Icon: CreditCard, title: "Kolay Ödeme", text: "Hızlı ve güvenli ödeme" },
  { Icon: Headset, title: "Uzman Destek", text: "Sorularınız için yanınızdayız" },
  { Icon: Gift, title: "Özel Kampanyalar", text: "Size özel fırsatları kaçırmayın" },
];

export function TrustFeatures() {
  return (
    <ul aria-label="Avantajlarımız" className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-6 lg:grid-cols-4 lg:divide-x">
      {items.map(({ Icon, title, text }) => (
        <li key={title} className="flex items-center justify-center gap-3 lg:px-4">
          <Icon className="size-9 shrink-0 text-navy" strokeWidth={1.5} aria-hidden />
          <div className="leading-tight"><p className="text-sm font-bold text-navy">{title}</p><p className="text-xs text-slate-500">{text}</p></div>
        </li>
      ))}
    </ul>
  );
}
