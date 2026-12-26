import test from "node:test";
import assert from "node:assert/strict";
import { tenChao } from "./ten-chao.ts";

test("tên cuối trùng từ xưng hô thì chào bằng hai tiếng cuối", () => {
  assert.equal(tenChao({ ho_ten: "Trần Minh Anh" }), "Minh Anh");
  assert.equal(tenChao({ ho_ten: "Nguyễn Thị Em" }), "Thị Em");
  assert.equal(tenChao({ ho_ten: "  Lê   Ngọc  Bà " }), "Ngọc Bà");
});

test("tên thường giữ một tiếng cuối; tên một tiếng giữ nguyên", () => {
  assert.equal(tenChao({ ho_ten: "Nguyễn Đức Luân" }), "Luân");
  assert.equal(tenChao({ ho_ten: "Anh" }), "Anh");
});

test("tên phương Tây gọi tiếng đầu, tên Việt không dấu vẫn gọi tiếng cuối", async () => {
  const { tenGoiTu } = await import("./ten-chao.ts");
  for (const [ten, goi] of [["Emily Carter", "Emily"], ["José García", "José"], ["Hélène Roux", "Hélène"], ["Nguyen Van An", "An"],
    ["Đỗ Thu Hà", "Hà"], ["Tạ Bích Loan", "Loan"], ["Emily", "Emily"]]) assert.equal(tenGoiTu(ten), goi);
  assert.equal(tenChao({ ho_ten: "Emily Carter" }), "Emily");
});
