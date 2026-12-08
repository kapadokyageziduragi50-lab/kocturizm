import * as XLSX from "xlsx";
import type { ReservationRow } from "./db";
import { COLUMNS, COLUMN_WIDTHS, toRecords } from "./passenger-export";

/** Yolcu listesinden sütun genişlikleri ayarlı, filtreli, tek sayfalık .xlsx üretir. */
export function buildWorkbook(rows: ReservationRow[]) {
  const records = rows.flatMap(toRecords);
  const ws = XLSX.utils.json_to_sheet(records, { header: [...COLUMNS] });
  ws["!cols"] = COLUMNS.map((c) => ({ wch: COLUMN_WIDTHS[c] }));
  const lastRow = records.length + 1;
  ws["!autofilter"] = { ref: `A1:${String.fromCharCode(64 + COLUMNS.length)}${lastRow}` };
  ws["!freeze"] = { xSplit: 0, ySplit: 1 };
  // Toplam Tutar sütunu: sayı + 2 ondalık (para birimi ayrı sütunda); diğer değerler metin kalır (telefon/TC başındaki sıfır/büyük sayı bozulmaz)
  const amountCol = COLUMNS.indexOf("Toplam Tutar");
  for (let r = 1; r < lastRow; r++) {
    const cell = ws[XLSX.utils.encode_cell({ r, c: amountCol })];
    if (cell) cell.z = "#,##0.00";
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Yolcular");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
