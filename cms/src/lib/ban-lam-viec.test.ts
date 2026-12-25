import assert from "node:assert/strict";
import { test } from "node:test";
import { banDoTuKhoa, chuCuaTuKhoa, goiYTuKhoa, namCu, tuDungTen, tuKhoaBan, viecCanLam, type BaiTom } from "./ban-lam-viec.ts";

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

test("CMS-16: trang trụ giữ cả biến thể chỉ khác từ đệm / thứ tự; câu có thêm ý thì không", () => {
  for (const t of ["tử vi", "Xem Tử vi online miễn phí", "lá số tử vi trọn đời", "tử vi lá số"]) assert.equal(chuCuaTuKhoa(t, "vi"), "/tu-vi", t);
  for (const t of ["tử vi tuổi tý", "tử vi có đúng không", "sao cự môn ở mệnh"]) assert.equal(chuCuaTuKhoa(t, "vi"), null, t);
  assert.equal(chuCuaTuKhoa("free bazi calculator online", "en"), "/en/bazi"); assert.equal(chuCuaTuKhoa("bazi calculator", "vi"), null);
});
test("CMS-16: đổi từ khoá — từ chối khi trang trụ hoặc bài khác đang giữ, nói rõ ai; từ khoá của chính bài thì được", () => {
  const ds = [b(1, { tu_khoa_chinh: "cách gieo quẻ tại nhà" }), b(2), b(3, { ngon_ngu: "en", tu_khoa_chinh: "tu khoa 9" })];
  assert.match(tuKhoaBan("Xem tử vi online", 2, ds)!.loi, /\/tu-vi/);
  assert.match(tuKhoaBan("Cách Gieo Quẻ tại nhà", 2, ds)!.loi, /Bài số 1/);
  assert.equal(tuKhoaBan("cách gieo quẻ tại nhà", 1, ds), null); assert.equal(tuKhoaBan("từ khoá 9", 2, ds), null, "khác ngôn ngữ không tranh");
  assert.equal(tuKhoaBan("thần số học là gì", 5, [b(5, { slug: "than-so-hoc-la-gi" })]), null, "bài trụ giữ từ khoá của mình");
});
test("CMS-16: năm sắp cũ không bỏ sót “đầu tư 2026”, “tháng Tư 2026”; khoảng năm vẫn bỏ qua", () => {
  const n = new Date("2026-12-25T00:00:00Z");
  for (const t of ["Nên đầu tư 2026 thế nào", "Lịch âm tháng Tư 2026"]) assert.equal(namCu(t, n), 2026, t);
  for (const t of ["Vận 9 từ 2026 tới 2043", "Kéo dài đến năm 2026", "Người sinh năm 2026"]) assert.equal(namCu(t, n), null, t);
});
test("CMS-16: canonical về chính bài dù http, www hay dấu / cuối; bài có khối số liệu mất mã thành một việc", () => {
  for (const c of [null, "", "https://hieuban.com/blog/bai-1/", "http://www.hieuban.com/blog/bai-1", "/blog/bai-1"]) assert.ok(tuDungTen(b(1, { canonical: c })), String(c));
  assert.ok(!tuDungTen(b(1, { canonical: "/than-so" })));
  const v = viecCanLam([b(1, { so_lieu: ["khong-con-nua"] })], [], new Date("2026-12-25T00:00:00Z"));
  assert.match(v.find((x) => x.ma === "mat_khoi")!.muc[0]!.phu!, /khong-con-nua/);
  assert.ok(!v.some((x) => x.ma === "kho_nam_cu"));
  assert.ok(viecCanLam([], [], new Date("2030-12-25T00:00:00Z")).some((x) => x.ma === "kho_nam_cu"));
});
