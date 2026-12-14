// BV-2 — phần thuần (không Payload) của việc viết lại 13 bài trụ: đọc tệp bài, đặt lại ảnh cũ vào thân bài mới. Tách khỏi
// blog-vi-tru.ts để test chạy bằng node --test (tao.ts nạp module không đuôi .ts).
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { htmlSangKhoi, type NutLexical } from "./html-lexical.ts";
import type { BaiKhoiTao } from "../bai-khoi-tao/bai.ts";

export const DAU_BV2 = "BV-2";
export const THU_MUC_TRU = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "bai-khoi-tao", "tru-dot-2");

export type BaiTru = BaiKhoiTao & {
  /** Con số trong bài không do engine tính (năm xuất bản sách / bài báo…) — test cho phép, phải ghi rõ ở đây. */
  so_ngoai_hop?: string[];
};

export const LO_TRU = {
  thuMuc: THU_MUC_TRU,
  nguonAnh: "Ban biên tập Hiểu Bản Thân vẽ minh hoạ (BV-2 bài trụ)",
  ghiChu: "BV-2: ban biên tập viết lại bài trụ theo giọng người làm nghề, số liệu lá số / con số / hướng / quẻ chạy bằng engine "
    + "Hiểu Bản Thân (hộp dữ kiện src/bai-khoi-tao/hop/tru-*.json). Chủ biên đọc lại, thêm Góc nhìn rồi bấm Xuất bản lại.",
  nhan: DAU_BV2,
};

export function docBaiTru(): BaiTru[] {
  if (!existsSync(THU_MUC_TRU)) return [];
  return readdirSync(THU_MUC_TRU).filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(readFileSync(path.join(THU_MUC_TRU, f), "utf8")) as BaiTru);
}

const GIU_CHO = /^\{\{anh:(\d+)\}\}$/;

const chuNut = (n: NutLexical): string => {
  const con = (n as { children?: NutLexical[] }).children ?? [];
  return [(n as { text?: string }).text ?? "", ...con.map(chuNut)].join("");
};

/** Ảnh "upload" trong thân bài cũ, theo thứ tự xuất hiện (ảnh nằm ở gốc hay lồng trong khối). */
export function anhCu(noiDung: unknown): NutLexical[] {
  const ra: NutLexical[] = [];
  const di = (n: NutLexical) => {
    if (n.type === "upload") { ra.push(n); return; }
    for (const c of (n as { children?: NutLexical[] }).children ?? []) di(c);
  };
  for (const n of ((noiDung as { root?: { children?: NutLexical[] } })?.root?.children ?? [])) di(n);
  return ra;
}

/** Thân bài mới: HTML → khối Lexical; đoạn {{anh:N}} thay bằng ảnh thứ N của thân cũ (không có thì bỏ đoạn). */
export function thanMoi(html: string, cu: NutLexical[]): { khoi: NutLexical[]; dung: number[] } {
  const dung: number[] = [];
  const khoi: NutLexical[] = [];
  for (const k of htmlSangKhoi(html)) {
    if (k.type === "__anh") continue;
    const m = k.type === "paragraph" ? GIU_CHO.exec(chuNut(k as NutLexical).trim()) : null;
    if (m) {
      const a = cu[Number(m[1]) - 1];
      if (a) { khoi.push(a); dung.push(Number(m[1])); }
      continue;
    }
    khoi.push(k as NutLexical);
  }
  return { khoi, dung };
}

