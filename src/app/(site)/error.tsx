"use client";

import { actionButton } from "@/components/shared/styles";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-2xl font-extrabold text-navy">Bir şeyler ters gitti</h1>
      <p className="mt-2 text-slate-600">Sayfa yüklenirken bir hata oluştu. Lütfen tekrar deneyin.</p>
      <button type="button" onClick={reset} className={`${actionButton} mt-6`}>Tekrar Dene</button>
    </div>
  );
}
