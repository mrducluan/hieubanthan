import { test } from "node:test";
import assert from "node:assert/strict";
import { nguonGoiY } from "./goiYNguon.ts";
import { htmlSangKhoi } from "../lib/html-lexical.ts";

const than = (html: string) => ({ root: { children: htmlSangKhoi(html) as never[] } });

test("lấy link uy tín có sẵn trong bài khi mục Nguồn trống", () => {
  const ng = nguonGoiY({ noi_dung: than('<p>Theo <a href="https://ctext.org/book-of-changes">Kinh Dịch bản ctext</a> và <a href="https://vi.wikipedia.org/wiki/Kinh_D%E1%BB%8Bch">Wikipedia</a>.</p>') });
  assert.equal(ng.length, 2);
  assert.equal(new URL(ng[0]!.url).hostname, "ctext.org");
});

test("không bịa: link quảng cáo / nội bộ không thành nguồn; bài đã có nguồn thì để nguyên", () => {
  assert.deepEqual(nguonGoiY({ noi_dung: than('<p><a href="https://shop-vat-pham.vn/x">mua</a> <a href="/bat-tu">Bát tự</a></p>') }), []);
  assert.deepEqual(nguonGoiY({ nguon: [{ ten: "Tử Bình Chân Thuyên" }],
    noi_dung: than('<p><a href="https://ctext.org/x">ctext</a></p>') }), []);
});

test("bỏ link đối tác trao đổi (NotFair)", () => {
  assert.deepEqual(nguonGoiY({ notfair_lien_ket: ["https://en.wikipedia.org/wiki/X"],
    noi_dung: than('<p><a href="https://en.wikipedia.org/wiki/X">X</a></p>') }), []);
});
