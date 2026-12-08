import { getAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { csvCell, listCustomers } from "@/lib/customers";
import { formatRecordDate } from "@/lib/passenger-export";
import { can } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const adm = await getAdmin();
  if (!adm) return new Response("Yetkisiz", { status: 401 });
  if (!can(adm.role, "musteri")) return new Response("Bu işlem için yetkiniz yok", { status: 403 });
  const q = new URL(req.url).searchParams.get("q") ?? "";
  const rows = listCustomers(q);
  audit(adm.username, "musteri.disa_aktar", q || "tümü", `${rows.length} kayıt`);
  const head = ["Ad Soyad", "Telefon", "E-posta", "Rezervasyon", "Aktif", "Yolcu", "Tahsil Edilen (TL)", "İlk İşlem", "Son İşlem", "Üye"];
  const lines = [head.map(csvCell).join(";"), ...rows.map((c) => [c.name, c.phone, c.emails.join(", "), c.reservations, c.active, c.passengers, c.paidTry, formatRecordDate(c.first), formatRecordDate(c.last), c.member ? "Evet" : "Hayır"].map(csvCell).join(";"))];
  return new Response("﻿" + lines.join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="musteriler-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
}
