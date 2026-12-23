import test from "node:test";
import assert from "node:assert/strict";
import { docMoc, gopNhom, nhomCuaMa, soTruocSau, taoMoc, wilson, xepVietLai } from "./trong-tai.ts";

const d = (mau, dung, chua_dung, loai = "doi_song") => ({ loai, mau, dung, chua_dung });

test("Wilson: khớp số tính tay, nằm trong 0..1", () => {
  const [a, b] = wilson(10, 20);
  assert.ok(Math.abs(a - 0.2993) < 1e-3 && Math.abs(b - 0.7007) < 1e-3);
  assert.deepEqual(wilson(0, 0), [0, 1]);
  assert.equal(wilson(0, 5)[0], 0);
});

test("ít phiếu mà tỉ lệ thấp đứng SAU nhiều phiếu tỉ lệ thấp; ≥ một nửa đúng thì không vào danh sách", () => {
  const x = xepVietLai([d("ds.a.x", 2, 8), d("ds.a.y", 45, 105), d("ds.a.z", 80, 20), d("ds.a.it", 0, 4)]);
  assert.deepEqual(x.map((r) => r.mau), ["ds.a.y", "ds.a.x"]);
  assert.equal(x[0].muc, "chac");
  assert.equal(x[1].muc, "nghi");
});

test("gộp nhóm theo mảng + chương", () => {
  assert.equal(nhomCuaMa("doi_song", "ds.bt.suc_khoe.kham.khuyen"), "ds.bt.suc_khoe");
  assert.equal(nhomCuaMa("doi_song", "ds.tinh_cam.hoi.ben.hai_lan_do"), "ds.tinh_cam");
  assert.equal(nhomCuaMa("phi_hoa", "loc.menh"), "phi_hoa");
  assert.deepEqual(gopNhom([d("ds.a.x", 1, 2), d("ds.a.y", 3, 4)]), [{ loai: "nhom", mau: "ds.a", dung: 4, chua_dung: 6 }]);
});

test("so trước – sau: chỉ tính phiếu mới từ mốc, không kết luận khi thiếu phiếu", () => {
  const moc = taoMoc([d("ds.a.x", 40, 60), d("ds.a.y", 50, 50), d("ds.a.z", 5, 5), d("ds.a.w", 40, 40)], "2026-12-23");
  const kq = Object.fromEntries(soTruocSau(moc, [d("ds.a.x", 110, 90), d("ds.a.y", 60, 100), d("ds.a.z", 6, 6), d("ds.a.w", 39, 40), d("ds.moi", 9, 9)]).map((r) => [r.mau, r]));
  assert.equal(kq["ds.a.x"].ket_luan, "tot_hon");
  assert.equal(kq["ds.a.x"].n_sau, 100);
  assert.equal(kq["ds.a.y"].ket_luan, "kem_hon");
  assert.equal(kq["ds.a.z"].ket_luan, "thieu_phieu");
  assert.equal(kq["ds.a.w"], undefined);      // người đổi ý, không có phiếu mới
  assert.equal(kq["ds.moi"], undefined);      // chưa có mốc để so
});

test("tệp mốc: đọc lại đúng, sai khuôn thì từ chối", () => {
  const m = taoMoc([d("ds.a.x", 1, 2)], "2026-12-23");
  assert.deepEqual(docMoc(JSON.stringify(m)), m);
  for (const s of ["", "{}", '{"phien_ban":1,"ngay":"hôm nay","phieu":[]}', '{"phien_ban":1,"ngay":"2026-12-23","phieu":[{"loai":"a","mau":"b","dung":-1,"chua_dung":0}]}']) assert.equal(docMoc(s), null);
});
