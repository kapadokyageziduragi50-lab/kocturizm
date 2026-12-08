"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return <button type="button" onClick={() => window.print()} className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-navy px-5 text-sm font-bold text-navy hover:bg-navy hover:text-white print:hidden"><Printer className="size-4" aria-hidden /> Yazdır / PDF Kaydet</button>;
}
