import assert from "node:assert/strict";
import { test } from "node:test";
import { banDoTuKhoa, goiYTuKhoa, namCu, viecCanLam, type BaiTom } from "./ban-lam-viec.ts";

const b = (id: number, x: Partial<BaiTom> = {}): BaiTom => ({ id, slug: `bai-${id}`, tieu_de: `Bài số ${id}`, ngon_ngu: "vi", dang_chay: true, nhap_cho: false,
  so_nguon: 1, tu_khoa_chinh: `từ khoá ${id}`, trang_thai_duyet: "da_duyet", ...x });

test("bản đồ: hai bài cùng từ khoá (khác hoa thường, dấu) là tranh nhau, lên đầu", () => {
  const d = banDoTuKhoa([b(1), b(2, { tu_khoa_chinh: "Cách gieo quẻ" }), b(3, { tu_khoa_chinh: "cách gieo quẻ " })]);
  assert.deepEqual([d[0]!.tranh, d[0]!.bai.length, d[1]!.tranh], [true, 2, false]);
});
test("tên môn trần thuộc trang trụ; bài trụ trong sổ không tự tranh với mình", () => {
  assert.equal(banDoTuKhoa([b(1, { tu_khoa_chinh: "Tử vi" })])[0]!.chu, "/tu-vi");
  const tru = banDoTuKhoa([b(1, { slug: "than-so-hoc-la-gi", tu_khoa_chinh: "thần số học là gì" })])[0]!;
  assert.deepEqual([tru.chu, tru.tranh], [null, false]);
});
test("nháp, noindex, canonical trỏ nơi khác không tính; hai ngôn ngữ tách nhau", () => {
  const d = banDoTuKhoa([b(1, { tu_khoa_chinh: "tu khoa thu nghiem" }), b(2, { tu_khoa_chinh: "tu khoa thu nghiem", noindex: true }), b(3, { tu_khoa_chinh: "tu khoa thu nghiem", dang_chay: false }),
    b(4, { tu_khoa_chinh: "tu khoa thu nghiem", canonical: "/than-so/y-nghia-so/so-7" }), b(5, { tu_khoa_chinh: "tu khoa thu nghiem", ngon_ngu: "en" })]);
  assert.deepEqual(d.map((x) => [x.ngon_ngu, x.bai.length, x.tranh]).sort(), [["en", 1, false], ["vi", 1, false]]);
});
test("gợi ý từ khoá lấy từ đầu tiêu đề; đã có bài khác giữ thì không gợi", () => {
  assert.equal(goiYTuKhoa("Cách xem tử vi: 7 bước cho người mới"), "cách xem tử vi");
  assert.equal(goiYTuKhoa("AI Tử Vi Là Gì: cách đọc"), "AI tử vi là gì");
  assert.equal(goiYTuKhoa("Tử vi"), null);
  const d = banDoTuKhoa([b(1, { tieu_de: "Sao Thái Dương hãm địa: nghĩa là gì", tu_khoa_chinh: "tử vi" }), b(2, { tieu_de: "Sao Cự Môn ở Mệnh: tốt không", tu_khoa_chinh: "tử vi" }), b(3, { tu_khoa_chinh: "sao Cự Môn ở Mệnh" })]);
  assert.deepEqual(d[0]!.bai.map((x) => x.goi_y), ["sao thái dương hãm địa", null]);
});
test("năm sắp cũ: từ tháng 11 nhắc năm nay; bỏ năm sinh, khoảng năm, năm tới", () => {
  const t12 = new Date("2026-12-25T00:00:00Z"), t3 = new Date("2026-03-01T00:00:00Z");
  assert.equal(namCu("Tuổi xông đất 2026 cho gia chủ", t12), 2026);
  assert.equal(namCu("Tuổi xông đất 2026 cho gia chủ", t3), null);
  assert.equal(namCu("Xem ngày tốt năm 2025", t3), 2025);
  for (const s of ["Sinh năm 2025 mệnh gì", "Vận 9 (2024–2043) là gì", "Tết 2027 mua gì", "Born in 2025"]) assert.equal(namCu(s, t12), null, s);
});
test("việc cần làm: đếm đúng nhóm, nhóm rỗng không hiện, tối đa 5 dòng mỗi nhóm", () => {
  const ds = [b(1, { dang_chay: false, trang_thai_duyet: "cho_duyet" }), b(2, { nhap_cho: true }), b(3, { nguon_goc: "rankyak", trang_thai_duyet: "cho_duyet" }),
    ...Array.from({ length: 7 }, (_, i) => b(10 + i, { so_nguon: 0 }))];
  const v = Object.fromEntries(viecCanLam(ds, [{ ten: "Tử vi", mo: "/x", nhap: 2 }, { ten: "Bát tự", mo: "/y", nhap: 0 }], new Date("2026-06-01")).map((x) => [x.ma, x]));
  assert.deepEqual(Object.keys(v).sort(), ["ban_sua_cho", "gui_duyet", "may_dang", "thieu_nguon", "trang_cho"]);
  assert.deepEqual([v.gui_duyet!.so, v.may_dang!.so, v.thieu_nguon!.so, v.thieu_nguon!.muc.length], [1, 1, 7, 5]);
});
test("CMS-14: bài sắp cũ có nút soạn bản năm mới; đang có bản nháp thì thôi; khối số liệu năm cũ cũng tính", () => {
  const cu = (ds: BaiTom[], ngay: string) => viecCanLam(ds, [], new Date(ngay)).find((v) => v.ma === "nam_cu")?.muc ?? [];
  const m = cu([b(1, { tieu_de: "Tết năm 2026" }), b(2, { tieu_de: "Lịch năm 2026", nhap_cho: true })], "2026-12-25");
  assert.deepEqual(m.map((x) => x.soan_nam), [{ id: 1, den: 2027 }]);
  assert.deepEqual(cu([b(3, { so_lieu: ["tuoi-lam-nha-2027", "vo-chinh-dieu"] })], "2027-11-02").map((x) => x.soan_nam?.den), [2028]);
  assert.deepEqual(cu([b(3, { so_lieu: ["tuoi-lam-nha-2027"] })], "2027-10-30"), []);
});
test("CMS-14: bài ghi lệch ngày tháng âm; bài nên chèn số liệu (đã nêu con số thì không gợi)", () => {
  const v = (ds: BaiTom[], ma: string) => viecCanLam(ds, [], new Date("2026-12-25")).find((x) => x.ma === ma)?.muc ?? [];
  assert.match(v([b(1, { than: "Tháng Tư âm lịch: 16/05–13/06/2026" })], "ngay_am")[0]!.phu!, /17\/5\/2026–14\/6\/2026/);
  const vcd = { tieu_de: "Mệnh vô chính diệu là gì", mang: "tu_vi" };
  assert.match(v([b(1, vcd)], "nen_chen")[0]!.phu!, /16,4%/);
  assert.equal(v([b(1, { ...vcd, so_lieu: ["vo-chinh-dieu"] }), b(2, { ...vcd, mo_dau: "Khoảng 16,4% lá số" })], "nen_chen").length, 0);
});
