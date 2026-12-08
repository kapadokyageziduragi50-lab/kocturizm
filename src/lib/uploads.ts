import crypto from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

export const UPLOAD_DIR = () => path.join(process.cwd(), ".data", "uploads");
export const PHOTO_NAME = /^[0-9a-f]{16}\.webp$/;
export const MAX_PHOTOS_PER_TOUR = 12;
const MAX_BYTES = 8 * 1024 * 1024;

/** Yüklenen görseli doğrular (gerçek resim mi), 1600px WebP'ye çevirir, dosya adını döner. */
export async function saveUploadedPhoto(file: File): Promise<string> {
  if (file.size === 0) throw new Error("Boş dosya.");
  if (file.size > MAX_BYTES) throw new Error(`${file.name}: en fazla 8 MB olabilir.`);
  const buf = Buffer.from(await file.arrayBuffer());
  let out: Buffer;
  try { out = await sharp(buf).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(); }
  catch { throw new Error(`${file.name}: geçerli bir görsel değil (JPG, PNG, WebP).`); }
  mkdirSync(UPLOAD_DIR(), { recursive: true });
  const name = crypto.randomBytes(8).toString("hex") + ".webp";
  writeFileSync(path.join(UPLOAD_DIR(), name), out);
  return name;
}
export const removeUploadedPhoto = (name: string) => { if (PHOTO_NAME.test(name)) rmSync(path.join(UPLOAD_DIR(), name), { force: true }); };
export const readUploadedPhoto = (name: string) => { const f = path.join(UPLOAD_DIR(), name); return PHOTO_NAME.test(name) && existsSync(f) ? readFileSync(f) : null; };
