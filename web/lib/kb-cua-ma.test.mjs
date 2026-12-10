import { test } from "node:test";
import assert from "node:assert/strict";
import { baoCaoTuanMd, tepKbCuaMa } from "./kb-cua-ma.ts";

test("mã hộp → tệp KB đúng mảng (sửa lỗi script cũ gán mọi mã lạ về Tử vi)", () => {
  assert.equal(tepKbCuaMa("doi_song", "ds.bt.su_nghiep.vap.x", "battu"), "battu_doi_song_kb.json");
  assert.equal(tepKbCuaMa("doi_song", "ds.cong_viec.hoi.nghe", "tuvi"), "tuvi_doi_song_kb.json");
  assert.equal(tepKbCuaMa("doi_song", "ds.tarot.tra_loi.x", "tarot"), "tarot_kb.json");
  assert.equal(tepKbCuaMa("phi_hoa", "mau.ky_xung.menh", "tuvi"), "tuvi_phi_hoa_kb.json");
  assert.equal(tepKbCuaMa("hai_nguoi", "hn.menh.hop.nguoi_yeu", "tuvi"), "tuvi_hai_nguoi_kb.json");
  assert.equal(tepKbCuaMa("la", "x.y", "tuvi"), null);
});

test("báo cáo tuần chỉ có mã + số, có đường sửa KB", () => {
  const md = baoCaoTuanMd([{ mau: "ds.bt.tien_bac.vap.a", loai: "doi_song", mang: "battu", tong: 120, ti_le_dung: 0.31, ly_do: "dưới 40% đúng" }], "2026-11-30");
  assert.match(md, /ds\.bt\.tien_bac\.vap\.a/);
  assert.match(md, /\/quan-tri\/tri-thuc\/battu_doi_song_kb/);
  assert.match(md, /31% đúng/);
});

test("TL-2: mã trợ lực cung trỏ về tệp KB trợ lực", () => {
  assert.equal(tepKbCuaMa("doi_song", "ds.tro_luc.menh.ta_huu.truc_tiep", "tuvi"), "tuvi_tro_luc_kb.json");
});

test("CT-NB: mã chiêm tinh trỏ đúng tệp KB", () => {
  assert.equal(tepKbCuaMa("doi_song", "ds.chiem_tinh.nha.kim_tinh.7", "chiem_tinh"), "chiem_tinh_hanh_tinh_nha_kb.json");
  assert.equal(tepKbCuaMa("doi_song", "ds.chiem_tinh.noi_bat.goc_sat.mat_troi.tho_tinh.tam_hop", "chiem_tinh"), "chiem_tinh_cap_goc_kb.json");
  assert.equal(tepKbCuaMa("doi_song", "ds.chiem_tinh.noi_bat.chu_tinh.mat_trang", "chiem_tinh"), "chiem_tinh_noi_bat_kb.json");
});
