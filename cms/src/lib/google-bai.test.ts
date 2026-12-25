import assert from "node:assert/strict";
import { test } from "node:test";
import { chuTuKhoa, gomCau, nhanXet, soCuaBai, tomChiMuc, viecGoogle, viTriTrongBai, type BaoCaoGoogle, type ChiMuc, type CauTim, type TrangGoogle } from "./google-bai.ts";

const DEN = "2026-12-23";
const s = (hien: number, bam: number, vi_tri: number, cau: CauTim[] = [], truoc: TrangGoogle["truoc"] = null): TrangGoogle => ({ hien, bam, vi_tri, truoc, cau });
const c = (tu: string, hien: number, vi_tri = 5, x: Partial<CauTim> = {}): CauTim => ({ tu, hien, bam: 0, vi_tri, ...x });
const bai = (x = {}) => ({ slug: "so-7", ngon_ngu: "vi" as const, tu_khoa_chinh: "số chủ đạo 7", ngay_dang: "2026-09-01", ...x });
const ma = (b: ReturnType<typeof bai>, so: TrangGoogle | null, cm?: ChiMuc) => nhanXet(b, so, DEN, cm).map((x) => x.ma);

test("ít bấm: chỉ nói khi đủ số; số nhỏ thì nhận là còn ít", () => {
  assert.deepEqual(ma(bai(), s(400, 1, 6)), ["it_bam"]);
  assert.deepEqual(ma(bai(), s(400, 11, 6)), ["on"]);
  assert.deepEqual(ma(bai(), s(40, 0, 6)), ["it_so"]);
  assert.deepEqual(ma(bai(), s(300, 0, 45)), ["on"], "ở trang năm thì không ai bấm là bình thường, không đổ cho tiêu đề");
});
test("chưa hiện: bài mới thì chờ, bài cũ thì cần xem", () => {
  assert.deepEqual(ma(bai({ ngay_dang: "2026-12-15" }), null), ["it_so"]);
  assert.deepEqual(ma(bai(), null), ["chua_hien"]);
});
test("câu tìm khác từ khoá chính: gợi đổi; câu thuộc trang trụ thì chỉ đặt link", () => {
  const [x] = nhanXet(bai({ tu_khoa_chinh: "người hướng nội" }), s(80, 3, 5, [c("số chủ đạo 7 nữ", 40), c("người hướng nội", 5)]), DEN);
  assert.deepEqual([x!.ma, x!.tu], ["khac_tu", "số chủ đạo 7 nữ"]);
  const [y] = nhanXet(bai(), s(80, 3, 5, [c("tử vi", 40)]), DEN);
  assert.deepEqual([y!.ma, y!.tu, y!.duong], ["khac_tu", undefined, "/tu-vi"]);
  assert.deepEqual(ma(bai(), s(80, 3, 5, [c("so chu dao 7 la gi", 40)])), ["on"], "gõ không dấu, thêm chữ vẫn là đúng từ khoá");
  assert.equal(nhanXet(bai({ tu_khoa_chinh: "hướng nội" }), s(80, 3, 5, [c("con so 7", 40)]), DEN)[0]!.tu, undefined, "chữ không dấu không đem làm từ khoá");
  assert.deepEqual(ma(bai(), s(80, 3, 5, [c("hieuban", 60)])), ["on"], "tìm tên site không phải lệch từ khoá");
});
test("tụt lượt hiện kể cả khi mất hẳn; gần trang đầu; hai trang cùng hiện", () => {
  assert.deepEqual(ma(bai(), s(20, 0, 9, [], { hien: 100, bam: 4, vi_tri: 6 })), ["tut"]);
  assert.deepEqual(ma(bai(), s(0, 0, 0, [], { hien: 100, bam: 4, vi_tri: 6 })), ["tut"]);
  assert.deepEqual(ma(bai(), s(80, 1, 12, [c("số chủ đạo 7", 40, 11, { khac: { duong: "/than-so/y-nghia-so/so-7", hien: 30, vi_tri: 8 } })])), ["gan_trang_dau", "trang_khac"]);
});
test("câu có dấu và không dấu gộp làm một, giữ dạng có dấu, vị trí theo lượt hiện", () => {
  assert.deepEqual(gomCau([c("bat tu la gi", 30, 4), c("Bát tự là gì", 10, 8)]), [{ tu: "Bát tự là gì", hien: 40, bam: 0, vi_tri: 5 }]);
});
test("số của bài cộng cả đường dẫn cũ; đường cũ không bị coi là trang tranh nhau", () => {
  const bc: BaoCaoGoogle = { tu: "", den: DEN, trang: { "/blog/so-7": s(10, 1, 4, [c("a", 10, 4, { khac: { duong: "/blog/cu", hien: 30, vi_tri: 8 } })]), "/blog/cu": s(30, 0, 8, [], { hien: 5, bam: 0, vi_tri: 9 }) } };
  const r = soCuaBai(bc, { ...bai(), slug_cu: ["cu"] })!;
  assert.deepEqual([r.hien, r.bam, r.vi_tri, r.truoc?.hien, r.cau[0]!.khac], [40, 1, 7, 5, undefined]);
  assert.equal(soCuaBai(bc, bai({ ngon_ngu: "en" })), null);
});
test("câu tìm nằm ở đâu trong bài", () => {
  const b = { dau_de: ["Số chủ đạo 7 là gì", "Công việc hợp"], van: "Người số 7 thích yên tĩnh.\nHợp nghề nghiên cứu." };
  assert.deepEqual(["so chu dao 7", "thích yên tĩnh", "số 7 tình yêu"].map((t) => viTriTrongBai(t, b)), ["dau_de", "trong_bai", "chua"]);
  assert.equal(chuTuKhoa("bát tự", "vi", ["/blog/x"]), "/bat-tu");
});
test("bàn làm việc: mỗi bài một việc, nặng trước; bài có bản sửa chờ, noindex không vào", () => {
  const b = (id: number, x = {}) => ({ id, slug: `b${id}`, tieu_de: `Bài ${id}`, ngon_ngu: "vi" as const, dang_chay: true, nhap_cho: false, so_nguon: 1, tu_khoa_chinh: `từ khoá ${id}`, ngay_dang: "2026-09-01", ...x });
  const bc: BaoCaoGoogle = { tu: "", den: DEN, trang: { "/blog/b1": s(300, 0, 6, [c("từ khoá 1", 40, 9)]), "/blog/b2": s(900, 0, 6), "/blog/b3": s(900, 0, 6), "/blog/b4": s(900, 0, 6) } };
  const v = viecGoogle([b(1), b(2), b(3, { nhap_cho: true }), b(4, { noindex: true }), b(5)], bc);
  assert.deepEqual(v.map((x) => [x.ma, x.muc.map((m) => m.ten)]), [["gg_it_bam", ["Bài 2", "Bài 1"]], ["gg_chua_hien", ["Bài 5"]]]);
  assert.match(v[0]!.vi_sao, /tới 23\/12/);
});
test("IDX-1: bài không hiện lần nào → nói theo trạng thái lập chỉ mục Google trả", () => {
  const cm = (loai: "da_lap" | "tai_chua_lap" | "chua_tai" | "chuyen_huong", lan_tai: string | null = "2026-12-01T03:00:00Z") => ({ loai, chu: "Page with redirect", lan_tai, canonical_google: null });
  assert.deepEqual(ma(bai(), null, cm("tai_chua_lap")), ["tai_chua_lap"]);
  assert.deepEqual(ma(bai(), null, cm("chua_tai", null)), ["chua_tai"]);
  assert.deepEqual(ma(bai({ ngay_dang: "2026-12-15" }), null, cm("chua_tai", null)), ["it_so"]);   // bài mới: chưa tải là bình thường
  assert.deepEqual(ma(bai(), null, cm("da_lap")), ["lap_khong_hien"]);
  assert.deepEqual(ma(bai(), null, cm("chuyen_huong")), ["chi_muc_loi"]);
  assert.deepEqual(ma(bai(), s(900, 0, 6), cm("da_lap")), ["it_bam"]);   // bài đang có số: trạng thái chỉ mục không chen vào
  const b = (id: number) => ({ id, slug: `b${id}`, tieu_de: `Bài ${id}`, ngon_ngu: "vi" as const, dang_chay: true, nhap_cho: false, so_nguon: 1, tu_khoa_chinh: `k${id}`, ngay_dang: "2026-09-01" });
  const v = viecGoogle([b(1), b(2), b(3)], { tu: "", den: DEN, trang: {} }, { "/blog/b1": cm("tai_chua_lap"), "/blog/b2": cm("chua_tai", null) });
  assert.deepEqual(v.map((x) => [x.ma, x.so]), [["gg_tai_chua_lap", 1], ["gg_chua_tai", 1], ["gg_chua_hien", 1]]);
  assert.deepEqual(tomChiMuc({ a: cm("da_lap"), b: cm("chua_tai"), c: cm("chuyen_huong") }), { tong: 3, da_lap: 1, tai_chua_lap: 0, chua_tai: 1, khac: 1 });
  assert.equal(tomChiMuc({}), null);
});
