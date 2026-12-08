/** Sunucu açılınca günlük otomatik yedeği başlatır (AUTO_BACKUP=off ile kapatılır). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.AUTO_BACKUP === "off") return;
  const { runBackup } = await import("./lib/backup");
  const tick = () => { try { const r = runBackup(); if (r.created) console.log(`[yedek] ${r.file} oluşturuldu`); } catch (e) { console.error("[yedek] hata:", e instanceof Error ? e.message : e); } };
  setTimeout(tick, 15_000).unref();
  setInterval(tick, 6 * 3600_000).unref();
}
