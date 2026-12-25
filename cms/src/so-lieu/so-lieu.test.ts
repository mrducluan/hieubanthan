import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { docLexical, kiemRanhGioi } from "../kiem-dinh/kiem-dinh.ts";
import { chenSoLieu, choChen, goSoLieu, htmlSoLieu, KHO, locSoLieu, maTrongBai, timSoLieu, xepSoLieu } from "./index.ts";

const p = (text: string) => ({ type: "paragraph", children: [{ type: "text", text }] });
const h2 = (text: string) => ({ type: "heading", tag: "h2", children: [{ type: "text", text }] });
const bai = (...children: unknown[]) => ({ root: { type: "root", children } });
const dau = (b: Parameters<typeof xepSoLieu>[0]) => xepSoLieu({ nam: 2026, ...b }).filter((x) => x.diem > 0).map((x) => x.m.ma);

test("gợi ý đúng số liệu cho bài thật", () => {
  assert.equal(dau({ tieu_de: "Mệnh vô chính diệu là gì? Có xấu không", mang: "tu_vi" })[0], "vo-chinh-dieu");
  assert.equal(dau({ tieu_de: "Khuyết hành trong Bát tự và cách bù", mang: "bat_tu" })[0], "khuyet-hanh");
  assert.equal(dau({ tieu_de: "Tuổi làm nhà năm 2028", mang: "xem_ngay" })[0], "tuoi-lam-nha-2028");
  assert.equal(dau({ tieu_de: "Nhà hướng Tây hợp tuổi nào", mang: "phong_thuy" })[0], "huong-hop-bao-nhieu-nguoi");
  assert.equal(dau({ tieu_de: "How to read reversed tarot cards", mang: "tarot" })[0], "la-nguoc-trai-bai");
  assert.deepEqual(dau({ tieu_de: "Quy trình biên soạn của chúng tôi", mang: "chung" }), []);
});

test("mục của năm đã qua không được gợi ý; chữ bỏ dấu không khớp nhầm", () => {
  assert.ok(!dau({ tieu_de: "Tuổi làm nhà và Kim lâu", nam: 2028 }).includes("tuoi-lam-nha-2027"));
  assert.ok(!dau({ tieu_de: "Hương tay áo mùa thu" }).includes("huong-hop-bao-nhieu-nguoi"));
});

test("tìm trong bộ chọn không cần dấu", () => {
  assert.deepEqual(KHO.filter((m) => locSoLieu("vo chinh", m)).map((m) => m.ma), ["vo-chinh-dieu"]);
  assert.equal(KHO.filter((m) => locSoLieu("", m)).length, KHO.length);
});

test("chèn vào cuối mục nói đúng chuyện, gỡ ra thì như cũ", () => {
  const m = timSoLieu("khuyet-hanh")!;
  const nd = bai(p("Mở đầu"), h2("Bát tự là gì"), p("Tám chữ"), h2("Khuyết hành có sao không"), p("Nhiều người lo"), h2("Kết"), p("Hết"));
  assert.deepEqual(choChen(nd, m), { viTri: 5, muc: "Khuyết hành có sao không" });
  const moi = chenSoLieu(nd, m, "x1");
  assert.deepEqual(maTrongBai(moi), ["khuyet-hanh"]);
  assert.equal(nd.root.children.length, 7);
  assert.deepEqual(goSoLieu(moi, "khuyet-hanh").root.children, nd.root.children);
  assert.equal(choChen(bai(p("a"), h2("Khác"), p("b")), m).viTri, 1);       // không mục nào hợp → sau mở đầu
  assert.deepEqual(maTrongBai(chenSoLieu(null, m, "x")), ["khuyet-hanh"]);  // bài trống
});

test("HTML: chữ thoát, ba kiểu, hai ngôn ngữ, mã lạ → rỗng", () => {
  const vi = htmlSoLieu({ ma: "vo-chinh-dieu" }, "vi"), en = htmlSoLieu({ ma: "vo-chinh-dieu", kieu: "so" }, "en");
  assert.match(vi, /<strong>16,4%<\/strong>/); assert.match(vi, /<table>/); assert.match(vi, /hbt-w-35/); assert.match(vi, /href="\/tu-vi"/);
  assert.match(en, /16\.4%/); assert.ok(!en.includes("<table>")); assert.match(en, /href="\/en\/zi-wei-dou-shu"/);
  assert.ok(!htmlSoLieu({ ma: "vo-chinh-dieu", kieu: "bang" }, "vi").includes("hbt-so-lon"));
  assert.equal(htmlSoLieu({ ma: "<script>" }, "vi"), "");
});

test("mọi mục: link có trang thật ở hai ngôn ngữ, lời qua luật ranh giới", () => {
  const duong = (JSON.parse(readFileSync(new URL("../../../web/lib/duong-en.json", import.meta.url), "utf8")) as { trang: { en: string; mo: boolean }[] }).trang;
  for (const m of KHO) {
    assert.ok(duong.some((d) => d.en === m.link_en && d.mo), `${m.ma}: ${m.link_en} chưa mở`);
    for (const x of [m.vi, m.en]) assert.deepEqual(kiemRanhGioi([x.hoi, x.cau, x.cach, x.nhan].join(". ")).filter((k) => k.chan || k.muc_do === "loi"), [], m.ma);
  }
});

test("Kiểm định tính khối số liệu là một bảng", () => {
  assert.equal(docLexical(chenSoLieu(bai(p("a")), KHO[0]!, "i")).bang, 1);
});
