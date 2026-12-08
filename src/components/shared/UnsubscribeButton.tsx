"use client";

import { useState, useTransition } from "react";
import { unsubscribe } from "@/lib/actions";

export function UnsubscribeButton({ token, email }: { token: string; email: string }) {
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  if (done) return <p role="status" className="rounded-2xl bg-emerald-50 p-8 font-semibold text-emerald-800">Aboneliğiniz sonlandırıldı. Artık bülten e-postası almayacaksınız.</p>;
  return (
    <div className="rounded-2xl border bg-white p-8">
      <p className="mb-4 text-slate-700"><b>{email}</b> adresinin bülten aboneliğini sonlandırmak istiyor musunuz?</p>
      <button disabled={pending} onClick={() => start(async () => { const r = await unsubscribe(token); if (r.ok) setDone(true); })} className="h-11 rounded-xl bg-navy px-6 font-semibold text-white disabled:opacity-60">{pending ? "…" : "Abonelikten çık"}</button>
    </div>
  );
}
