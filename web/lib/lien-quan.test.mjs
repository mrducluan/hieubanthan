import assert from "node:assert/strict";
import test from "node:test";
import { baiCungChuDe } from "./lien-quan.ts";

test("cùng chủ đề: giữ bài cùng môn và bài khác môn thật sự gần nghĩa, bỏ bài khác môn lạc đề", () => {
  const goc = { slug: "goc", mang: "tarot", vecto: { "lá ngược": 6, "trải bài": 4, "cách đọc": 1 } };
  const ds = [
    goc,
    { slug: "lac-de", mang: "tu_vi", vecto: { "lá số": 9, "cung mệnh": 8, "cách đọc": 1 } },
    { slug: "khong-vecto", mang: "tu_vi", vecto: null },
    { slug: "gan-nghia", mang: "kinh_dich", vecto: { "trải bài": 4, "gieo quẻ": 4 } },
    { slug: "cung-mon", mang: "tarot", vecto: null },
  ];
  assert.deepEqual(baiCungChuDe(goc, ds).map((b) => b.slug), ["gan-nghia", "cung-mon"]);
});
