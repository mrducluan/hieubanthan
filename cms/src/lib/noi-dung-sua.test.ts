import assert from "node:assert/strict";
import { test } from "node:test";
import { ngayNoiDungSua } from "./noi-dung-sua.ts";

const CU = { tieu_de: "A", noi_dung: { root: { children: [{ text: "x" }] } }, hoi_dap: [{ id: "1", cau_hoi: "h", tra_loi: "t" }], tu_khoa_chinh: "k",
  noi_dung_sua_luc: "2026-11-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z" };
const NAY = "2026-12-25T00:00:00.000Z";
test("bài mới → hôm nay", () => assert.equal(ngayNoiDungSua({ tieu_de: "A" }, null, NAY), NAY));
test("chỉ đổi trường phụ (từ khoá, ảnh, nguồn) → giữ ngày cũ", () => {
  assert.equal(ngayNoiDungSua({ tu_khoa_chinh: "khác", anh_bia: 5 }, CU, NAY), CU.noi_dung_sua_luc);
  assert.equal(ngayNoiDungSua({ hoi_dap: [{ id: "moi", cau_hoi: "h", tra_loi: "t" }] }, CU, NAY), CU.noi_dung_sua_luc);   // id dòng đổi, chữ không đổi
});
test("đổi thân bài, tiêu đề hoặc hỏi đáp → hôm nay", () => {
  assert.equal(ngayNoiDungSua({ noi_dung: { root: { children: [{ text: "y" }] } } }, CU, NAY), NAY);
  assert.equal(ngayNoiDungSua({ tieu_de: "B" }, CU, NAY), NAY);
  assert.equal(ngayNoiDungSua({ hoi_dap: [] }, CU, NAY), NAY);
});
test("bài cũ chưa có ngày riêng → lấy updatedAt khi chữ không đổi", () => {
  const { noi_dung_sua_luc: _, ...cu } = CU;
  assert.equal(ngayNoiDungSua({ tu_khoa_chinh: "z" }, cu, NAY), CU.updatedAt);
});
