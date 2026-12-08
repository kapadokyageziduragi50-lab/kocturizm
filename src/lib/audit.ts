import { all, run } from "./db";

export interface AuditRow { id: number; at: string; actor: string; action: string; target: string | null; detail: string | null }

/** Yönetim işlem kaydı. Kişisel veri (kimlik no, parola) detaya yazılmaz. */
export function audit(actor: string, action: string, target?: string | null, detail?: string | null) {
  try { run("INSERT INTO audit_log (actor, action, target, detail) VALUES (?,?,?,?)", actor.slice(0, 60), action.slice(0, 60), target?.slice(0, 120) ?? null, detail?.slice(0, 300) ?? null); }
  catch (e) { console.error("[audit] yazılamadı:", e instanceof Error ? e.message : e); }
}
export const recentAudit = (limit = 300, actor?: string) =>
  actor ? all<AuditRow>("SELECT * FROM audit_log WHERE actor = ? ORDER BY id DESC LIMIT ?", actor, limit) : all<AuditRow>("SELECT * FROM audit_log ORDER BY id DESC LIMIT ?", limit);
