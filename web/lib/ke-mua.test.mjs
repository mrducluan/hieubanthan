import assert from "node:assert/strict";
import test from "node:test";
import { baiThuocMua, chonBaiKe, keMacDinh, keMuaHienTai, keTet, ngayVN } from "./ke-mua.ts";

test("kệ Tết mặc định: mở 1/12 năm trước tới mùng 10 Tết, ngoài khoảng thì không", () => {
  assert.equal(keMacDinh("2026-11-30"), null);
  assert.equal(keMacDinh("2026-12-01")?.ten, "Mùa Tết 2027");
  assert.equal(keMacDinh("2027-02-15")?.ten, "Mùa Tết 2027");      // Tết 6/2/2027 + 9 ngày
  assert.equal(keMacDinh("2027-02-16"), null);
  assert.equal(keMacDinh("2027-12-15")?.ten, "Mùa Tết 2028");
  assert.equal(keMacDinh("2028-02-05"), null);                      // Tết 26/1/2028 + 9 = 4/2
});

test("lối đi Tết: chỉ đường dẫn trong site, lì xì chỉ năm có trang", () => {
  const k27 = keTet(2027), k28 = keTet(2028);
  assert.ok(k27.lienKet.every((l) => l.duong.startsWith("/")));
  assert.ok(k27.lienKet.some((l) => l.duong === "/li-xi-tet-2027"));
  assert.ok(k27.lienKet.some((l) => l.duong === "/xem-ngay-tot/khai-truong-thang-2-2027"));
  assert.ok(!k28.lienKet.some((l) => l.duong.startsWith("/li-xi")));
  assert.ok(k28.lienKet.some((l) => l.duong === "/xem-ngay-tot/khai-truong-thang-1-2028"));
});

test("CMS: tắt / tự đặt / mặc định", () => {
  assert.equal(keMuaHienTai({ che_do: "tat" }, "2026-12-10"), null);
  assert.equal(keMuaHienTai(null, "2026-12-10")?.ten, "Mùa Tết 2027");
  const k = keMuaHienTai({
    che_do: "tu_dat", ten: "Valentine", tu_ngay: "2027-02-01T00:00:00.000Z", den_ngay: "2027-02-14T00:00:00.000Z",
    tu_khoa: "tình yêu, Hợp đôi", ghim: [{ slug: "a" }, 5],
    lien_ket: [{ nhan: "Hợp đôi", duong: "/hop-doi" }, { nhan: "Ngoài", duong: "https://x.com" }, { nhan: "Lạ", duong: "//x.com" }],
  }, "2027-02-10");
  assert.equal(k.ten, "Valentine");
  assert.deepEqual(k.tuKhoa, ["tinh yeu", "hop doi"]);
  assert.deepEqual(k.ghim, ["a"]);
  assert.deepEqual(k.lienKet, [{ nhan: "Hợp đôi", duong: "/hop-doi" }]);
  assert.equal(keMuaHienTai({ che_do: "tu_dat", ten: "X", tu_ngay: "2027-02-01T00:00:00Z", den_ngay: "2027-02-14T00:00:00Z" }, "2027-02-20"), null);
  assert.equal(keMuaHienTai({ che_do: "tu_dat", tu_ngay: "2027-02-01T00:00:00Z", den_ngay: "2027-02-14T00:00:00Z" }, "2027-02-10"), null);
});

test("ngày CMS đổi theo giờ Việt Nam", () => {
  // 17:00Z ngày 30/11 = 0:00 ngày 1/12 giờ Việt Nam
  const k = keMuaHienTai({ che_do: "tu_dat", ten: "X", tu_ngay: "2026-11-30T17:00:00.000Z", den_ngay: "2026-12-05T17:00:00.000Z" }, "2026-12-01");
  assert.equal(k.tu, "2026-12-01");
  assert.equal(ngayVN(new Date("2026-11-30T18:00:00Z")), "2026-12-01");
});

test("bài thuộc mùa: trọn từ, không dấu, ghim trước", () => {
  const k = keTet(2027);
  assert.ok(baiThuocMua({ slug: "x", tieuDe: "Tuổi xông đất 2027 hợp với ai?" }, k));
  assert.ok(baiThuocMua({ slug: "tam-tai-la-gi", tieuDe: "Hạn ba năm" }, k));
  assert.ok(!baiThuocMua({ slug: "chi-tiet", tieuDe: "Chi tiết số chủ đạo" }, k));     // "tiết" ≠ "tết"
  assert.ok(!baiThuocMua({ slug: "so-7", tieuDe: "Số chủ đạo 7" }, k));
  const ds = [
    { slug: "a", tieuDe: "Tam tai 2027", ngay: "2026-10-01" },
    { slug: "b", tieuDe: "Xông đất Tết", ngay: "2026-11-01" },
    { slug: "c", tieuDe: "Số 7", ngay: "2026-11-20" },
  ];
  assert.deepEqual(chonBaiKe(ds, k).map((b) => b.slug), ["b", "a"]);
  assert.deepEqual(chonBaiKe(ds, { ...k, ghim: ["c"] }).map((b) => b.slug), ["c", "b", "a"]);
});

test("mốc Tết: đếm ngày thật, sang Tết thì gọi mùng", async () => {
  const { dongMoc } = await import("./ke-mua.ts");
  const k = keTet(2027);
  assert.equal(dongMoc(k, "2026-12-01"), "Còn 67 ngày tới Tết (6/2/2027)");
  assert.equal(dongMoc(k, "2027-02-06"), "Hôm nay mùng 1 Tết");
  assert.equal(dongMoc(k, "2027-02-10"), "Mùng 5 Tết");
  assert.equal(dongMoc({ ...k, ngayTet: undefined }, "2026-12-01"), null);
});

test("kệ tự đặt tên 'Tết 2027' vẫn có mốc Tết; tên khác thì không", () => {
  const co = keMuaHienTai({ che_do: "tu_dat", ten: "Mùa Tết 2027", tu_ngay: "2026-11-01T00:00:00Z", den_ngay: "2027-03-01T00:00:00Z" }, "2026-12-10");
  assert.equal(co.ngayTet, "2027-02-06");
  assert.equal(co.namTet, 2027);
  const khong = keMuaHienTai({ che_do: "tu_dat", ten: "Valentine", tu_ngay: "2027-02-01T00:00:00Z", den_ngay: "2027-02-14T00:00:00Z" }, "2027-02-10");
  assert.equal(khong.ngayTet, undefined);
});
