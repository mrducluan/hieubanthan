import { test } from "node:test";
import assert from "node:assert/strict";
import { chonCauHoi, tomTuBanDo, tomTuBaoCao } from "./tom-dau.ts";

const BC = {
  phi: { sao: 69 },
  chuong: [
    { ma: "tong_quan", tieu_de: "Con người bạn", doan: ["x"],
      cau_mau: { cau: "Tôi hợp nghề gì?", tra_loi: "Bạn hợp việc cần tay nghề.", tu_chuong: "su_nghiep", ten_chuong: "Công việc", con: 26 },
      tuong_phan: { manh: { ma: "tinh_cam", ten: "Tình yêu", muc: "thuan", nhan_muc: "Thuận lợi", diem: "Hợp người thực tế." }, can_tam: null, nhan_manh: "Mảng mạnh nhất", nhan_tam: "Mảng cần để tâm nhất" } },
    { ma: "su_nghiep", tieu_de: "Công việc", khoa: true, moi_xem: { cau_tra_loi: [{ ma: "a", cau: "A?" }, { ma: "b", cau: "B?" }, { ma: "c", cau: "C?" }] } },
    { ma: "tien_bac", tieu_de: "Tiền bạc", khoa: true, moi_xem: { cau_tra_loi: [{ ma: "d", cau: "D?" }] } },
    { ma: "suc_khoe", tieu_de: "Sức khoẻ", khoa: true, moi_xem: {} },
  ],
  luu_y_mang: [
    { ma: "tien_bac", ten: "Tiền bạc", muc: "thuan", nhan_muc: "Thuận lợi", tu_chuong: "tien_bac", khoa: true },
    { ma: "la", ten: "Mức lạ", muc: "rat_xau", nhan_muc: "?", tu_chuong: "tong_quan" },
  ],
};

test("tomTuBaoCao: chỉ đọc trường engine đã trả; mức lạ không thành mức", () => {
  const t = tomTuBaoCao(BC);
  assert.equal(t.so_chuong, 4); assert.equal(t.so_khoa, 3); assert.equal(t.sao, 69);
  assert.deepEqual(t.mang.map((m) => [m.ma, m.muc, m.khoa]), [["tien_bac", "thuan", true], ["la", undefined, false]]);
  assert.equal(t.cau_mau.cau, "Tôi hợp nghề gì?");
  assert.equal(t.cau_hoi.length, 4);
  assert.deepEqual(t.tuong_phan.map((x) => x.nhan), ["Mảng mạnh nhất"]);
});

test("tomTuBaoCao: báo cáo rỗng / engine cũ → mọi phần rỗng, không ném lỗi", () => {
  for (const bc of [null, {}, { chuong: "x" }, { chuong: [{}] }]) {
    const t = tomTuBaoCao(bc);
    assert.equal(t.cau_mau, null); assert.deepEqual(t.mang, []); assert.deepEqual(t.cau_hoi, []); assert.equal(t.sao, 0);
  }
});

test("chonCauHoi: mỗi chương một câu trước, giữ thứ tự chương, không vượt n", () => {
  const ds = tomTuBaoCao(BC).cau_hoi;
  assert.deepEqual(chonCauHoi(ds, 3).map((c) => c.ma), ["a", "d", "b"]);
  assert.deepEqual(chonCauHoi(ds, 10).map((c) => c.ma), ["a", "d", "b", "c"]);
  assert.deepEqual(chonCauHoi([], 4), []);
  assert.deepEqual(chonCauHoi(ds, 3, { ma: "a", chuong: "su_nghiep" }).map((c) => c.ma), ["b", "d", "c"]);
});

test("tomTuBanDo: năm nay có lời, năm sau chỉ có mức + khoá; năm đã qua và năm chưa có mức bị bỏ", () => {
  const bd = { nguoi_lon: true, thoi_gian: { nam_xem: 2026,
    nam: [
      { nam: 2025, muc: "thuan", nhan_muc: "Thuận lợi" },
      { nam: 2026, muc: "can_bang", nhan_muc: "Cân bằng", y: "Năm 2026 nhịp đều.", nen_lam: "thử nhỏ", nen_tranh: "" },
      { nam: 2027, muc: "thuan", nhan_muc: "Thuận lợi", khoa: true, mang: "việc gấp" },
      { nam: 2040 },
    ],
    dai_van: [{ hien_tai: false, cau: "cũ" }, { hien_tai: true, cau: "Từ 2020 đến 2029.", muc: "can_bang" }] } };
  const t = tomTuBanDo(bd);
  assert.equal(t.nam_nay.y, "Năm 2026 nhịp đều.");
  assert.deepEqual(t.nam.map((n) => [n.nam, n.hien_tai, n.khoa]), [[2026, true, false], [2027, false, true]]);
  assert.equal(t.giai_doan.cau, "Từ 2020 đến 2029.");
  assert.equal(tomTuBanDo({}).nam_nay, null);
  assert.equal(tomTuBanDo({ nguoi_lon: false }).nguoi_lon, false);
});
