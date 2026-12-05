// RS-5 — tách một câu lẫn Việt – Hán thành đoạn, để chỉ phần chữ Hán mang `lang="zh-Hant"`. Hàm thuần, có test.
// Chữ Hán = khối CJK (cơ bản, mở rộng A, tương thích, mở rộng B–F `\u{20000}-\u{2ffff}`) cùng dấu câu CJK kề / giữa chúng
// (「」『』《》，。、；：！？﹐ ·) — dấu câu đứng một mình (không kề chữ Hán) vẫn thuộc đoạn Việt.
const HAN = "\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff\\u{20000}-\\u{2ffff}";
const DAU = "\\u3000-\\u303f\\uff01-\\uff0f\\uff1a-\\uff1f\\ufe10-\\ufe1f\\ufe30-\\ufe4f\\ufe50-\\ufe6b";
const KHOI = new RegExp(`[${DAU}]*[${HAN}](?:[${HAN}${DAU}]*[${HAN}])?[${DAU}]*`, "gu");

export interface DoanChu { chu: string; han: boolean }

export function tachHan(s: string): DoanChu[] {
  const ra: DoanChu[] = [];
  let truoc = 0;
  for (const m of s.matchAll(KHOI)) {
    const i = m.index ?? 0;
    if (i > truoc) ra.push({ chu: s.slice(truoc, i), han: false });
    ra.push({ chu: m[0], han: true });
    truoc = i + m[0].length;
  }
  if (truoc < s.length) ra.push({ chu: s.slice(truoc), han: false });
  return ra;
}

export const coHan = (s: string) => new RegExp(`[${HAN}]`, "u").test(s);
