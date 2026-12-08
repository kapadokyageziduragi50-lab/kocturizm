"use client";

import { useEffect, useRef } from "react";

/** iyzico'nun verdiği HTML + script'i sayfaya yerleştirir (innerHTML script çalıştırmaz, bu yüzden script'ler yeniden oluşturulur). */
export function CheckoutForm({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    host.replaceChildren();
    const tpl = document.createElement("template");
    tpl.innerHTML = html;
    tpl.content.querySelectorAll("script").forEach((old) => {
      const s = document.createElement("script");
      for (const a of old.attributes) s.setAttribute(a.name, a.value);
      s.textContent = old.textContent;
      old.replaceWith(s);
    });
    host.append(tpl.content);
    return () => host.replaceChildren();
  }, [html]);
  return <div ref={ref} aria-label="Güvenli ödeme formu" className="min-h-40 rounded-xl border bg-white p-2" />;
}
