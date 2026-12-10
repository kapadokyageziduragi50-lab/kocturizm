import { crc32 } from "node:zlib";

/**
 * Bağımlılıksız, en sade Word (.docx) üretici: paragraf listesinden OOXML belge yazar ve sıkıştırmasız ZIP'e koyar.
 * Word, LibreOffice, Google Dokümanlar ve telefon Word/Office uygulamaları açar.
 */
export type Para =
  | { kind: "title" | "h1" | "h2" | "p" | "bullet" | "small"; text: string; bold?: boolean; color?: string }
  /** Ortalanmış PNG görsel (ör. logo); genişlik cm cinsinden, yükseklik orana göre. */
  | { kind: "image"; png: Buffer; widthPx: number; heightPx: number; widthCm: number; alt: string };

const EMU_PER_CM = 360000;
function image(x: Extract<Para, { kind: "image" }>, n: number) {
  const cx = Math.round(x.widthCm * EMU_PER_CM), cy = Math.round((cx * x.heightPx) / x.widthPx);
  return `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="160"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Resim ${n}" descr="${esc(x.alt)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="resim${n}.png" descr="${esc(x.alt)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

const STYLE: Record<Exclude<Para["kind"], "image">, { size: number; bold?: boolean; color?: string; after: number; before?: number }> = {
  title: { size: 36, bold: true, color: "0B2A5B", after: 120 },
  h1: { size: 28, bold: true, color: "0B2A5B", after: 80, before: 240 },
  h2: { size: 24, bold: true, color: "0B2A5B", after: 60, before: 160 },
  p: { size: 22, after: 100 },
  bullet: { size: 22, after: 40 },
  small: { size: 18, color: "64748B", after: 60 },
};

function paragraph(x: Exclude<Para, { kind: "image" }>) {
  const s = STYLE[x.kind];
  const color = x.color ?? s.color;
  const rPr = `<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>${x.bold ?? s.bold ? "<w:b/>" : ""}${color ? `<w:color w:val="${color}"/>` : ""}<w:sz w:val="${s.size}"/><w:szCs w:val="${s.size}"/></w:rPr>`;
  const ind = x.kind === "bullet" ? `<w:ind w:left="360" w:hanging="240"/>` : "";
  const text = x.kind === "bullet" ? `• ${x.text}` : x.text;
  // Satır sonları <w:br/> ile korunur
  const runs = text.split("\n").map((line, i) => `${i ? "<w:br/>" : ""}<w:t xml:space="preserve">${esc(line)}</w:t>`).join("");
  return `<w:p><w:pPr><w:spacing w:before="${s.before ?? 0}" w:after="${s.after}"/>${ind}</w:pPr><w:r>${rPr}${runs}</w:r></w:p>`;
}

function documentXml(paras: Para[]) {
  let n = 0;
  const body = paras.map((x) => (x.kind === "image" ? image(x, ++n) : paragraph(x))).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}

const FILES = (doc: string, title: string, images: Buffer[]): [string, string | Buffer][] => [
  ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
  ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
  ["docProps/core.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(title)}</dc:title><dc:language>tr-TR</dc:language></cp:coreProperties>`],
  ["word/document.xml", doc],
  ["word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${images.map((_, i) => `<Relationship Id="rImg${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/resim${i + 1}.png"/>`).join("")}</Relationships>`],
  ...images.map((b, i): [string, Buffer] => [`word/media/resim${i + 1}.png`, b]),
];

/** Sıkıştırmasız (stored) ZIP arşivi. */
function zip(files: [string, string | Buffer][]): Buffer {
  const locals: Buffer[] = [], centrals: Buffer[] = [];
  let offset = 0;
  for (const [name, content] of files) {
    const data = typeof content === "string" ? Buffer.from(content, "utf8") : content, fn = Buffer.from(name, "utf8"), crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(0, 8);
    local.writeUInt32LE(0, 10); local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(fn.length, 26); local.writeUInt16LE(0, 28);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x0800, 8); central.writeUInt16LE(0, 10);
    central.writeUInt32LE(0, 12); central.writeUInt32LE(crc, 16); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(fn.length, 28); central.writeUInt16LE(0, 30); central.writeUInt16LE(0, 32); central.writeUInt16LE(0, 34); central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38); central.writeUInt32LE(offset, 42);
    locals.push(local, fn, data); centrals.push(central, fn);
    offset += local.length + fn.length + data.length;
  }
  const cd = Buffer.concat(centrals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

export const buildDocx = (title: string, paras: Para[]) =>
  zip(FILES(documentXml(paras), title, paras.flatMap((x) => (x.kind === "image" ? [x.png] : []))));
export const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
