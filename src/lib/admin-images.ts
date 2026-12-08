"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { getSetting, setSetting } from "./site-settings";
import { removeUploadedPhoto, saveUploadedPhoto } from "./uploads";

const IDS = ["yurtici", "yurtdisi", "kiralama", "bilet"];
const read = () => { try { return JSON.parse(getSetting("group_photos") ?? "{}") as Record<string, string>; } catch { return {}; } };

export async function uploadGroupPhoto(formData: FormData) {
  const a = await requirePerm("icerik");
  const id = String(formData.get("group") ?? ""), file = formData.get("file");
  const back = (q: string) => redirect(`/yonetim/gorseller?${q}`);
  if (!IDS.includes(id) || !(file instanceof File) || file.size === 0) return back("hata=" + encodeURIComponent("Grup ve görsel seçin."));
  let name: string;
  try { name = await saveUploadedPhoto(file); } catch (e) { return back("hata=" + encodeURIComponent((e as Error).message)); }
  const m = read();
  if (m[id]) removeUploadedPhoto(m[id]);
  m[id] = name;
  setSetting("group_photos", JSON.stringify(m));
  audit(a.username, "gorsel.grup", id);
  revalidatePath("/", "layout");
  back("kaydedildi=1");
}

export async function resetGroupPhoto(formData: FormData) {
  const a = await requirePerm("icerik");
  const id = String(formData.get("group") ?? "");
  const m = read();
  if (m[id]) { removeUploadedPhoto(m[id]); delete m[id]; setSetting("group_photos", JSON.stringify(m)); }
  audit(a.username, "gorsel.grup.sifirla", id);
  revalidatePath("/", "layout");
  redirect("/yonetim/gorseller?kaydedildi=1");
}
