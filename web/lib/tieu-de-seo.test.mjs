import { test } from "node:test";
import assert from "node:assert/strict";
import { botVe, chuTieuDe, tieuDeSeo } from "./tieu-de-seo.ts";

const MAU = [
  "Liêm Trinh ở cung Tử Nữ: ý nghĩa, sáng hãm, sao đi cùng",
  "Thái Dương ở cung Thiên Di: ý nghĩa, sáng hãm, sao đi cùng",
  "Bát tự là gì? Cách lập lá số tứ trụ online và đọc từng trụ",
  "Bazi bát tự là gì? Cách lập tứ trụ miễn phí và đọc lá số",
  "Cách đo hướng nhà bằng la bàn và điện thoại trong 4 bước",
  "Xem Tử vi online: lập lá số Tử vi miễn phí",
  "Một tiêu đề rất dài không có dấu phẩy nào để bỏ vế nên phải cắt ở ranh giới từ cho vừa",
  "Thiên Cơ ở cung Tài Bạch: ý nghĩa, sáng hãm, sao đi cùng, năm can hoá Lộc Quyền Khoa Kỵ",
];

test("<title> không bao giờ trùng nguyên văn H1 và ≤ 70 ký tự", () => {
  for (const h1 of MAU) {
    const t = chuTieuDe(h1);
    assert.notEqual(t, h1, h1);
    assert.ok(t.length <= 70, `${t.length}: ${t}`);
  }
});

test("tiêu đề ngắn giữ hậu tố dài; 55–60 ký tự dùng hậu tố ngắn và giữ đủ chữ", () => {
  assert.equal(tieuDeSeo("Xem Tử vi online: lập lá số Tử vi miễn phí"), "Xem Tử vi online: lập lá số Tử vi miễn phí");
  assert.deepEqual(tieuDeSeo(MAU[0]), { absolute: MAU[0] + " · Hieuban" });
});

test("tiêu đề dài bỏ vế cuối thay vì cắt giữa chữ", () => {
  const t = chuTieuDe(MAU[7]);
  assert.match(t, / · Hieuban$/);
  assert.ok(!t.includes("…"), t);
});

test("botVe (dùng cho bản Anh): bỏ vế cuối, không cắt quá ngắn", () => {
  assert.equal(botVe("The Fool tarot card meaning: upright, reversed, love and work", 60), "The Fool tarot card meaning: upright, reversed");
  assert.equal(botVe("Một câu liền không dấu phẩy nào dài hơn giới hạn cho phép rất nhiều chữ", 30), null);
});
