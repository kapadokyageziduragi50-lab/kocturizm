// Veritabanındaki (.data/app.db) turlardan, src/data/tours.ts içinde tanımlı OLMAYANLARI src/data/db-tours.json'a yazar.
// Böylece panelden veya betikle eklenen turlar git ile (push/pull) diğer bilgisayarlara da gider. Kullanım: node scripts/export-tours.mjs
// Sonra: git add src/data/db-tours.json && git commit && git push. Diğer taraf pull yapınca turlar site açılırken veritabanına eklenir.
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
const src = fs.readFileSync("src/data/tours.ts", "utf8");
const inCode = new Set([...src.matchAll(/^\s*slug:\s*"([^"]+)"/gm)].map((m) => m[1]));
const db = new DatabaseSync(".data/app.db");
const rows = db.prepare("SELECT slug, data, active FROM tours ORDER BY sort, rowid").all();
const prev = JSON.parse(fs.readFileSync("src/data/db-tours.json", "utf8"));
const out = new Map(prev.map((t) => [t.slug, t]));
for (const r of rows) {
  if (inCode.has(r.slug)) continue;
  if (!r.active) { out.delete(r.slug); continue; }
  const t = JSON.parse(r.data); delete t.tourCode; // kod her bilgisayarda kendi sırasıyla verilir
  out.set(r.slug, t);
}
fs.writeFileSync("src/data/db-tours.json", JSON.stringify([...out.values()], null, 2) + "\n");
console.log(`${out.size} tur yazıldı: ${[...out.keys()].join(", ") || "-"}`);
