import { test } from "node:test";
import assert from "node:assert/strict";
import { gomTheoMang, gomTheoTuan, locDongDenHan, nhomThanhMa, phanTram, soSanhKy } from "./bo-nao.ts";

const d = (tuan, nguon, khoa, so, dat = 0, them = 0) => ({ tuan, nguon, khoa, so, dat, them });
const DONG = [
  d("2026-12-21", "phieu", "bt|vi", 10, 7), d("2026-12-21", "phieu", "bt|en", 2, 1), d("2026-12-21", "phieu", "su_nghiep|vi", 4, 1),
  d("2026-12-21", "phieu", "phi_hoa|vi", 3, 3), d("2026-12-21", "phieu_sau", "phongthuy", 2, 1, 2),
  d("2026-12-21", "hoi", "tuvi", 20, 15, 2), d("2026-12-21", "gop_y_thanso", "pitago", 5, 4), d("2026-12-21", "he_thong", "chup", 7),
  d("2026-12-14", "phieu", "tarot|vi", 6, 2), d("2026-12-14", "hoi", "thanso", 8, 8), d("2026-12-14", "he_thong", "chup", 2),
  d("2026-12-07", "he_thong", "chup", 0),
];
// Cùng luật với mangCuaMa (lib/kiem-chung.ts) — bản rút gọn cho test.
const mangCua = (loai, mau) => (loai !== "doi_song" ? "tuvi" : ({ bt: "battu", tarot: "tarot", phongthuy: "phongthuy" })[mau.split(".")[1]] ?? "tuvi");

test("gom theo tuần: tuần mới nhất trước, cộng mọi khoá của cùng nguồn", () => {
  const t = gomTheoTuan(DONG);
  assert.deepEqual(t.map((x) => x.tuan), ["2026-12-21", "2026-12-14", "2026-12-07"]);
  assert.deepEqual([t[0].phieu, t[0].phieu_dung], [19, 12]);
  assert.deepEqual([t[0].phieu_sau, t[0].sau_tot_hon, t[0].sau_da_lam], [2, 1, 2]);
  assert.deepEqual([t[0].hoi, t[0].hoi_du, t[0].hoi_khong_huu_ich], [20, 15, 2]);
  assert.deepEqual([t[0].gop_y, t[0].gop_y_dung], [5, 4]);
});

test("tuần đã chụp mà không có tín hiệu vẫn hiện với số 0 (phân biệt với tuần chưa chụp)", () => {
  const t = gomTheoTuan(DONG).at(-1);
  assert.equal(t.tuan, "2026-12-07");
  assert.equal(t.phieu + t.hoi + t.gop_y + t.phieu_sau, 0);
});

test("dòng hỏng (ngày sai khuôn, số âm, số không phải số) không làm lệch tổng", () => {
  const t = gomTheoTuan([d("hôm qua", "phieu", "bt|vi", 9, 9), d("2026-12-21", "phieu", "bt|vi", -3, "x"), d("2026-12-21", "phieu", "bt|vi", 2.9, 1)]);
  assert.equal(t.length, 1);
  assert.deepEqual([t[0].phieu, t[0].phieu_dung], [2, 1]);
});

test("nhóm mã → (loại, mã mẫu) để hỏi mangCuaMa", () => {
  assert.deepEqual(nhomThanhMa("bt|vi"), { loai: "doi_song", mau: "ds.bt.x" });
  assert.deepEqual(nhomThanhMa("phi_hoa|en"), { loai: "phi_hoa", mau: "" });
  assert.deepEqual(nhomThanhMa("su_nghiep"), { loai: "doi_song", mau: "ds.su_nghiep.x" });
});

test("gom theo mảng: gộp ngôn ngữ, góp ý thần số về Thần số, chỉ lấy số tuần gần nhất", () => {
  const m = gomTheoMang(DONG, mangCua, 1);
  const theo = Object.fromEntries(m.map((x) => [x.mang, x]));
  assert.deepEqual([theo.battu.phieu, theo.battu.phieu_dung], [12, 8]);
  assert.deepEqual([theo.tuvi.phieu, theo.tuvi.phieu_dung, theo.tuvi.hoi, theo.tuvi.hoi_du], [7, 4, 20, 15]);
  assert.deepEqual([theo.thanso.phieu, theo.thanso.phieu_dung], [5, 4]);
  assert.equal(theo.tarot, undefined);                    // tuần 14/12 nằm ngoài 1 tuần gần nhất
  assert.equal(m[0].mang, "tuvi");                        // nhiều tín hiệu nhất đứng đầu
  assert.equal(gomTheoMang(DONG, mangCua, 2).find((x) => x.mang === "tarot").phieu, 6);
});

test("so sánh kỳ: kỳ này và kỳ liền trước; chưa đủ tuần thì báo", () => {
  const t = gomTheoTuan(DONG);
  const s = soSanhKy(t, 1);
  assert.equal(s.nay.phieu, 19);
  assert.equal(s.truoc.phieu, 6);
  assert.equal(s.du_ky_truoc, true);
  assert.equal(soSanhKy(t, 4).du_ky_truoc, false);
  assert.equal(soSanhKy([], 4).nay.phieu, 0);
});

test("phần trăm: mẫu số 0 không ra NaN", () => {
  assert.equal(phanTram(1, 0), "—");
  assert.equal(phanTram(12, 19), "63%");
});

test("BN-4: lọc dòng sổ kết quả đến hạn — bỏ dòng thiếu số, số âm, số lẻ; không mang trường lạ", () => {
  const ra = locDongDenHan([
    { id: 3, truoc_nguoi: 10, truoc_kd: 4, sau_nguoi: 9, sau_kd: 1, ma: "x", nhom: "ds.bt.a" },
    { id: 4, truoc_nguoi: 10, truoc_kd: 4, sau_nguoi: null, sau_kd: 1 },
    { id: 5, truoc_nguoi: -1, truoc_kd: 0, sau_nguoi: 2, sau_kd: 0 },
    { id: 0, truoc_nguoi: 1, truoc_kd: 0, sau_nguoi: 2, sau_kd: 0 },
    { id: 6, truoc_nguoi: 1.5, truoc_kd: 0, sau_nguoi: 2, sau_kd: 0 },
    null,
  ]);
  assert.deepEqual(ra, [{ id: 3, truoc_nguoi: 10, truoc_kd: 4, sau_nguoi: 9, sau_kd: 1 }]);
  assert.deepEqual(locDongDenHan("x"), []);
  assert.equal(locDongDenHan(Array.from({ length: 300 }, (_, i) => ({ id: i + 1, truoc_nguoi: 1, truoc_kd: 0, sau_nguoi: 1, sau_kd: 0 }))).length, 200);
});
