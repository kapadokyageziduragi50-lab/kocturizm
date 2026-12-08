"use client";

import { useState, useTransition } from "react";
import { actionButton } from "@/components/shared/styles";
import { requestPasswordReset, resetPassword } from "@/lib/password-reset";

const inp = "h-11 w-full rounded-lg border bg-white px-3 text-sm";

export function PasswordResetForm({ token }: { token?: string }) {
  const [msg, setMsg] = useState(""), [err, setErr] = useState(""), [done, setDone] = useState(false), [pending, start] = useTransition();
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); const f = new FormData(e.currentTarget);
    start(async () => {
      const r = token ? await resetPassword(token, String(f.get("password"))) : await requestPasswordReset(String(f.get("email")));
      if (!r.ok) setErr(r.error);
      else { setDone(true); setMsg(token ? "Şifreniz güncellendi. Artık yeni şifrenizle giriş yapabilirsiniz." : "Bu e-posta ile kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi (1 saat geçerli)."); }
    });
  }
  if (done) return <p role="status" className="rounded-2xl border bg-emerald-50 p-6 text-sm font-semibold text-emerald-800">{msg}</p>;
  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border bg-white p-6 text-left shadow-sm">
      {token ? (
        <div><label htmlFor="np" className="mb-1 block text-sm font-bold text-navy">Yeni şifre (en az 8 karakter)</label><input id="np" name="password" type="password" required minLength={8} autoComplete="new-password" className={inp} /></div>
      ) : (
        <div><label htmlFor="em" className="mb-1 block text-sm font-bold text-navy">Üyelikte kullandığınız e-posta</label><input id="em" name="email" type="email" required autoComplete="email" className={inp} /></div>
      )}
      {err && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}
      <button disabled={pending} className={`${actionButton} w-full`}>{pending ? "Bekleyin…" : token ? "Şifreyi Güncelle" : "Sıfırlama Bağlantısı Gönder"}</button>
    </form>
  );
}
