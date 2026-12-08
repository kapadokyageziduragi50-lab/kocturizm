"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => { window.addEventListener("cerez-change", cb); return () => window.removeEventListener("cerez-change", cb); };

/** Google Analytics yalnızca NEXT_PUBLIC_GA_ID tanımlıysa ve kullanıcı "Kabul Et" dediyse yüklenir. */
export function Analytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  const consent = useSyncExternalStore(subscribe, () => localStorage.getItem("nigkoc-cerez"), () => null);
  if (!id || !/^G-[A-Z0-9]+$/.test(id) || consent !== "hepsi") return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');`}</Script>
    </>
  );
}
