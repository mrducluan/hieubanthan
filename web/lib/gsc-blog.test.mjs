import assert from "node:assert/strict";
import { test } from "node:test";
import { chonMuc, duongCua, gomBlog } from "./gsc-blog.ts";

const S = "https://hieuban.com";
const p = (url, impressions, clicks, position) => ({ keys: [S + url], impressions, clicks, position });
const c = (q, url, impressions, clicks, position) => ({ keys: [q, S + url], impressions, clicks, position });
const KY = { tu: "2026-11-26", den: "2026-12-23" };

test("đường dẫn: giải mã chữ có dấu, bỏ gạch cuối, nhận ra neo", () => {
  assert.deepEqual(duongCua(`${S}/blog/b%C3%A0i/#muc-1`), { duong: "/blog/bài", neo: true });
  assert.equal(duongCua("không phải url"), null);
});
test("chỉ lấy bài blog; trang chuyên đề, phân trang, công cụ không vào", () => {
  const r = gomBlog([p("/blog/a", 10, 1, 5), p("/en/blog/b", 4, 0, 9), p("/blog", 9, 0, 3), p("/blog/mang/tu-vi", 9, 0, 3), p("/en/blog/topic/bazi", 1, 0, 3), p("/tu-vi", 99, 9, 1)], [], [], KY);
  assert.deepEqual(Object.keys(r.trang), ["/blog/a", "/en/blog/b"]);
});
test("neo cùng trang: cộng lượt bấm, không cộng lượt hiện hai lần; vị trí theo trọng số", () => {
  const r = gomBlog([p("/blog/a", 100, 2, 6), p("/blog/a#x", 60, 1, 6), p("/blog/a/", 100, 0, 10)], [p("/blog/a", 50, 5, 4)], [], KY);
  assert.deepEqual({ ...r.trang["/blog/a"], cau: 0 }, { hien: 200, bam: 3, vi_tri: 8, truoc: { hien: 50, bam: 5, vi_tri: 4 }, cau: 0 });
});
test("câu tìm: xếp theo lượt hiện, nêu trang khác của site cùng hiện", () => {
  const r = gomBlog([p("/blog/a", 100, 2, 6)], [], [c("x", "/blog/a", 5, 0, 9), c("y", "/blog/a", 30, 1, 7), c("y", "/tu-vi", 40, 0, 12), c("y", "/nam", 3, 0, 40)], KY);
  assert.deepEqual(r.trang["/blog/a"].cau, [{ tu: "y", hien: 30, bam: 1, vi_tri: 7, khac: { duong: "/tu-vi", hien: 40, vi_tri: 12 } }, { tu: "x", hien: 5, bam: 0, vi_tri: 9 }]);
});
test("bài kỳ trước có, kỳ này mất hẳn vẫn nằm trong báo cáo", () => {
  assert.equal(gomBlog([], [p("/blog/a", 80, 3, 5)], [], KY).trang["/blog/a"].hien, 0);
});
test("chọn mục Search Console: đặt nhầm địa chỉ thì lấy mục tên miền có quyền; không có quyền mục nào thì null", () => {
  const D = "sc-domain:hieuban.com", U = "https://hieuban.com/", co = (...x) => x.map((siteUrl) => ({ siteUrl, permissionLevel: "siteRestrictedUser" }));
  assert.equal(chonMuc(co(D), U), D);
  assert.equal(chonMuc(co(D, U), U), U, "mục đã đặt mà có quyền thì giữ");
  assert.equal(chonMuc(co(U), D), U);
  assert.equal(chonMuc(co("sc-domain:vidu.vn"), D), null);
  assert.equal(chonMuc([{ siteUrl: D, permissionLevel: "siteUnverifiedUser" }], D), null);
});
