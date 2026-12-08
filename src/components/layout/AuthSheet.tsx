"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { actionButton } from "@/components/shared/styles";
import { loginUser, registerUser } from "@/lib/actions";
import { cn } from "@/lib/utils";

const input = "h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-action focus:ring-4 focus:ring-action/15";

export function AuthSheet({ open, onOpenChange, onAuth }: { open: boolean; onOpenChange: (o: boolean) => void; onAuth: (name: string) => void }) {
  const [mode, setMode] = useState<"giris" | "uye">("giris");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")), password = String(f.get("password")), name = String(f.get("name") ?? "");
    setError("");
    start(async () => {
      const r = mode === "giris" ? await loginUser({ email, password }) : await registerUser({ name, email, password });
      if (r.ok) { onAuth(r.name); onOpenChange(false); } else setError(r.error);
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-6">
        <SheetTitle className="text-xl font-extrabold text-navy">{mode === "giris" ? "Giriş Yap" : "Üye Ol"}</SheetTitle>
        <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
          {(["giris", "uye"] as const).map((m) => (
            <button key={m} type="button" onClick={() => { setMode(m); setError(""); }} className={cn("h-10 flex-1 rounded-lg", mode === m ? "bg-white text-navy shadow" : "text-slate-600")}>{m === "giris" ? "Giriş Yap" : "Üye Ol"}</button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-3">
          {mode === "uye" && (<div><label htmlFor="ad" className="mb-1 block text-xs font-bold text-slate-500">Ad Soyad</label><input id="ad" name="name" required minLength={3} className={input} autoComplete="name" /></div>)}
          <div><label htmlFor="eposta" className="mb-1 block text-xs font-bold text-slate-500">E-posta</label><input id="eposta" name="email" type="email" required className={input} autoComplete="email" /></div>
          <div><label htmlFor="sifre" className="mb-1 block text-xs font-bold text-slate-500">Şifre {mode === "uye" && "(en az 8 karakter)"}</label><input id="sifre" name="password" type="password" required minLength={mode === "uye" ? 8 : 1} className={input} autoComplete={mode === "giris" ? "current-password" : "new-password"} /></div>
          {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}
          <button type="submit" disabled={pending} className={cn(actionButton, "w-full")}>{pending ? "Bekleyin…" : mode === "giris" ? "Giriş Yap" : "Üye Ol"}</button>
          {mode === "giris" && <Link href="/sifre-sifirla" className="block text-center text-sm font-semibold text-navy underline">Şifremi unuttum</Link>}
        </form>
      </SheetContent>
    </Sheet>
  );
}
