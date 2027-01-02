// SEO-TP (2027-01-02) — khoá bộ tiêu đề + mô tả trang trụ: vừa khung Google (≤ 60 / ≤ 150 ký tự), từ khoá đứng đầu, không lặp
// cụm giữa các trang (SEO-1), không dùng cụm không ai tìm. Đọc thẳng chữ trong mã nguồn (so-trang.ts có import "@/…" nên không nạp được).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chuTieuDe, DS_TRANG_TRU, laTrangTru } from "./tieu-de-seo.ts";

const doc = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const so = doc("./so-trang.ts"), kt = doc("./kien-thuc.ts"), nt = doc("./chu/nam-tuoi.ts");
const ds = [];   // { duong, t, d }
for (const k of so.split(/\n {2}\{ duong: "/).slice(1)) {
  const duong = k.slice(0, k.indexOf('"'));
  const t = /tieu_de_seo: "([^"]*)"/.exec(k)?.[1], d = /mo_ta_seo: "([^"]*)"/.exec(k)?.[1];
  if (t) ds.push({ duong, t, d });
}
const ND = { ND_XEM_NGAY: ["../app/xem-ngay-tot/noi-dung.ts"], ND_DOI_LICH: ["../app/doi-lich-am-duong/noi-dung.ts"],
  ND_THOI_GIAN_TOI: ["../app/thoi-gian-toi/noi-dung.ts"], ND_CHAN_DUNG: ["../app/chan-dung/noi-dung.ts"],
  ND_LAM_NHA: ["../app/xem-tuoi-lam-nha/noi-dung.ts"], ND_XONG_DAT: ["../app/xem-tuoi-lam-nha/noi-dung.ts"],
  ND_HAN_NAM: ["../app/xem-tuoi-lam-nha/noi-dung.ts"], ND_SAO_HAN: ["../app/xem-tuoi-lam-nha/noi-dung.ts"] };
for (const m of so.matchAll(/^ {2}tuNd\((\w+), "([^"]*)"/gm)) {
  const s = doc(ND[m[1]][0]); const k = s.slice(s.indexOf(`export const ${m[1]}`));
  ds.push({ duong: /duong: "([^"]*)"/.exec(k)[1], t: m[2], d: /moTa: "([^"]*)"/.exec(k)[1] });
}
for (const m of kt.matchAll(/seo: \{ tieu_de: "([^"]*)",\s*mo_ta: "([^"]*)" \}/g)) ds.push({ duong: "/than-so/y-nghia-so", t: m[1], d: m[2] });
for (const k of ["nam", "sc", "ch", "shn", "lnn", "xdn"]) ds.push({ duong: "/nam/2027",
  t: new RegExp(`"${k}\\.seo_tieu_de": m\\("([^"]*)"`).exec(nt)[1], d: new RegExp(`"${k}\\.seo_mo_ta": m\\("([^"]*)"`).exec(nt)[1] });
const tru = ds.filter((x) => laTrangTru(x.duong)).map((x) => ({ ...x, t: x.t.replaceAll("{nam}", "2027"), d: x.d?.replaceAll("{nam}", "2027") }));
const chuan = (s) => s.toLowerCase().normalize("NFC");

test("đủ bộ trang trụ được đọc", () => { assert.ok(tru.length >= 50, String(tru.length)); assert.ok(DS_TRANG_TRU.length >= 50); });

test("tiêu đề trang trụ ≤ 60 ký tự kể cả hậu tố ngắn · Hieuban, không mang cụm Hiểu Bản Thân", () => {
  const dai = tru.map((x) => chuTieuDe(x.t, x.duong)).filter((t) => t.length > 60 || !t.endsWith(" · Hieuban") || t.includes("Hiểu Bản Thân"));
  assert.deepEqual(dai, []);
});

test("mô tả trang trụ 90–150 ký tự (không bị cắt …)", () => {
  assert.deepEqual(tru.filter((x) => x.d && (x.d.length < 90 || x.d.length > 150)).map((x) => `${x.d.length} ${x.t}`), []);
});

test("không hai trang trụ trùng tiêu đề hay trùng 4 chữ đầu (SEO-1)", () => {
  const dau = new Map();
  for (const x of tru) {
    const k = chuan(x.t).split(/[\s:,?]+/).slice(0, 4).join(" ");
    assert.ok(!dau.has(k), `"${x.t}" trùng đầu với "${dau.get(k)}"`);
    dau.set(k, x.t);
  }
});

test("trang chỉ tay không dùng cụm không ai tìm; trang trụ chính mở bằng từ khoá", () => {
  const t = Object.fromEntries(tru.map((x) => [x.duong, x.t]));
  assert.doesNotMatch(chuan(t["/chi-tay"]), /sách tướng|phương tây/);
  for (const [d, k] of [["/tu-vi", "lập lá số tử vi"], ["/bat-tu", "xem bát tự"], ["/chi-tay", "xem chỉ tay"], ["/chiem-tinh", "bản đồ sao"],
    ["/lich-am", "lịch âm hôm nay"], ["/hop-doi", "thần số học tình yêu"], ["/tarot", "xem tarot online"], ["/nhan-tuong", "xem tướng mặt"]])
    assert.ok(chuan(t[d]).startsWith(k), `${d}: ${t[d]}`);
});

test("trang lá giữ hậu tố cũ", () => {
  assert.ok(!laTrangTru("/tu-vi/sao-o-cung/tu-vi-cung-menh")); assert.ok(!laTrangTru("/nam/2027/tuoi-1990")); assert.ok(laTrangTru("/nam/2027/sinh-con"));
  assert.match(chuTieuDe("Sao Tử Vi ở cung Mệnh"), / · Hiểu Bản Thân$/);
});
