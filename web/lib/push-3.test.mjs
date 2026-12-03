import { test } from "node:test";
import assert from "node:assert/strict";
import { banNhacSau, gopNhacSau } from "./nhac-sau.ts";
import { ghepThongBao } from "./web-push.ts";

test("Ý2: hàng nhắc chỉ hộp chưa hỏi, cũ nhất trước, nhãn sạch ký tự điều khiển, ≤ 8 hộp", () => {
  const ds = [
    { mau: "ds.b", nhan: "B\nmới", ngay: "2026-11-10" },
    { mau: "ds.a", nhan: "A", ngay: "2026-10-01", loai_hoi: "que" },
    { mau: "ds.c", nhan: "C", ngay: "2026-09-01", da_hoi: true },
  ];
  const r = banNhacSau(ds);
  assert.deepEqual(r.map((x) => x.mau), ["ds.a", "ds.b"]);
  assert.equal(r[0].loai_hoi, "que");
  assert.equal(r[1].loai_hoi, "hop");
  assert.equal(r[1].nhan, "B mới");
  assert.equal(banNhacSau(Array.from({ length: 20 }, (_, i) => ({ mau: `ds.x${i}`, nhan: "x", ngay: "2026-10-01" }))).length, 8);
});

test("Ý2: gộp giữ danh sách 'đã nhắc' của hộp còn chờ, bỏ hộp đã trả lời", () => {
  const ds = [{ mau: "ds.a", nhan: "A", loai_hoi: "hop", ngay: "2026-10-01" }];
  assert.deepEqual(gopNhacSau(ds, { ds: [], nhac: ["ds.a", "ds.z"] }).nhac, ["ds.a"]);
  assert.deepEqual(gopNhacSau(ds, null).nhac, []);
});

test("Ý4: mốc tự đánh dấu + giờ thuận Kỳ Môn → nối một dòng; chữ lạ / không có → như cũ", () => {
  const N = { nhac: [{ nhan: "Ký hợp đồng", duong: null }], sang_nay: false, moc_lich: [], ngay_sinh: null };
  const km = { loi: "Giờ thuận hôm nay (Kỳ Môn): Thìn 7–9h về phía Đông; Mùi 13–15h về phía Tây." };
  const co = ghepThongBao(N, null, "2026-12-03", km);
  assert.ok(co.body.endsWith(`\n${km.loi}`), co.body);
  assert.equal(co.loai, "moc");
  const khong = ghepThongBao(N, null, "2026-12-03", null);
  assert.ok(!khong.body.includes("Kỳ Môn"));
  assert.ok(!ghepThongBao(N, null, "2026-12-03", { loi: "<b>quảng cáo</b> http://x" }).body.includes("http"));
  // Không có mốc tự đánh dấu → không nối (giờ thuận chỉ cho ngày có việc đã đánh dấu).
  const sn = { moc_lich: [], theo_ngay_sinh: { "12-05": { so_ngay: 6, tieu_de: "Sáng nay", noi_dung: "Câu 6", thang_moi: null } } };
  const sang = ghepThongBao({ ...N, nhac: [], sang_nay: true, ngay_sinh: "12-05" }, sn, "2026-12-03", km);
  assert.ok(!sang.body.includes("Kỳ Môn"));
});
