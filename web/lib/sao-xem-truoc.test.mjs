import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { LaSoVao } from "./la-so-vao.ts";
import {
  KHOA_CAT_RIENG_SAO2,
  KHOA_CONG_KHAI_SAO2,
  boTinhTrangKhoa,
  catLuanHoiChat,
  catXemTruoc,
  khoaLaBiCat,
  taoKhoaGiaoDichLuanGiai,
  xetQuyenDocHoi,
} from "./sao-xem-truoc.ts";

const GOC_BEN = {
  cau_tra_loi: "Đoạn trả lời chung…",
  luan_hoi: {
    ma: "ben",
    cau: "Tôi một đời vợ chồng hay dễ dang dở, ly dị?",
    tra_loi: "Lá số thuộc nhóm dễ hai lần đò.",
    giai_thich: "Giải thích chi tiết…",
    nhan: "hai_lan_do",
    sac: "can_chu_dong",
    ma_mau: "ds.tinh_cam.hoi.ben.hai_lan_do",
    phai: "nam_phai_viet",
    chuong: "tinh_cam",
    ten_chuong: "Tình yêu & hôn nhân",
    ghi_chu: "Ghi chú thế lá số…",
  },
};

test("SAO-2: khi báo cáo chưa mở khoá, catLuanHoiChat cắt sạch cả luan_hoi lẫn doi_song_lien_ket của chương khoá", () => {
  const kq = catLuanHoiChat(GOC_BEN, false);
  assert.deepEqual(kq.luan_hoi, {
    khoa: true,
    ma: "ben",
    cau: "Tôi một đời vợ chồng hay dễ dang dở, ly dị?",
    sac: "can_chu_dong",
    chuong: "tinh_cam",
    ten_chuong: "Tình yêu & hôn nhân",
  });
  const raw = JSON.stringify(kq);
  assert.equal(raw.includes("hai_lan_do"), false);
  assert.equal(raw.includes("hai lần đò"), false);

  const kqDs = catLuanHoiChat({
    cau_tra_loi: "…",
    doi_song_lien_ket: {
      chuong: "suc_khoe",
      ten_chuong: "Sức khoẻ & năng lượng",
      tieu_de_hop: "Nên chú ý giấc ngủ",
      ma_mau: "ds.bt.suc_khoe.than.yeu.khuyen",
      phai: "tu_binh",
    },
  }, false);
  assert.deepEqual(kqDs.doi_song_lien_ket, {
    khoa: true,
    chuong: "suc_khoe",
    ten_chuong: "Sức khoẻ & năng lượng",
  });
  assert.equal(JSON.stringify(kqDs).includes("ds.bt.suc_khoe"), false);
});

test("SAO-2: xetQuyenDocHoi phủ đủ mọi nhánh (tắt thu Sao, bản Anh, chủ sở hữu, hội viên, thiếu bí mật đóng an toàn, khách, chuong_mien_phi động)", () => {
  const nen = {
    coLaSo: true, mienPhiAnh: false, thuSaoBat: true, coPhien: true,
    chuSoHuu: false, hoiVien: false, coBiMat: true, daMoHomNay: false,
    moDun: "tuvi", soChuongMo: 1,
  };
  // Công tắc thu Sao TẮT (mặc định) -> mở hoàn toàn
  assert.equal(xetQuyenDocHoi({ ...nen, thuSaoBat: false }).daMoToanBo, true);
  // Bản tiếng Anh -> mở hoàn toàn
  assert.equal(xetQuyenDocHoi({ ...nen, mienPhiAnh: true }).daMoToanBo, true);
  // Chủ sở hữu / Hội viên năm (0028) / Đã mở hôm nay -> mở hoàn toàn
  assert.equal(xetQuyenDocHoi({ ...nen, chuSoHuu: true }).daMoToanBo, true);
  assert.equal(xetQuyenDocHoi({ ...nen, hoiVien: true }).daMoToanBo, true);
  assert.equal(xetQuyenDocHoi({ ...nen, daMoHomNay: true }).daMoToanBo, true);
  // Thiếu bí mật máy chủ khi thu Sao đang bật -> ĐÓNG an toàn (không lộ nhầm!)
  const thieuBiMat = xetQuyenDocHoi({ ...nen, coBiMat: false });
  assert.equal(thieuBiMat.daMoToanBo, false);
  // Khách chưa đăng nhập -> khoá chương sau, chỉ mở chương miễn phí
  const khach = xetQuyenDocHoi({ ...nen, coPhien: false });
  assert.equal(khach.daMoToanBo, false);
  assert.deepEqual([...(khach.chuongMo ?? [])], ["tong_quan"]);

  // Quản trị nâng chuong_mien_phi lên 3 (hoặc 2 + 1 chương quà tặng) ở Tử vi -> su_nghiep mở cho mọi câu trong chương đó!
  const mo3 = xetQuyenDocHoi({ ...nen, coPhien: false, soChuongMo: 3 });
  const gocSuNghiep = {
    cau_tra_loi: "…",
    luan_hoi: { ...GOC_BEN.luan_hoi, chuong: "su_nghiep", ma: "chu_hay_cong", nhan: "lam_chu", tra_loi: "Hợp làm chủ." },
  };
  assert.deepEqual(catLuanHoiChat(gocSuNghiep, mo3), gocSuNghiep);
});

test("SAO-2: khoá giao dịch HMAC qua đúng schema LaSoVao thực tế giữa /luan-giai và /hoi khớp từng byte", () => {
  const tuClient = {
    birth_date: "1990-05-15",
    birth_time: "08:30",
    gender: "nam",
    noi_sinh: "ha-noi",
    do_tin_gio: "exact",
    luu_nguyet: "dau_quan_thai_tue",
  };
  const parsedBaoCao = LaSoVao.parse({ ...tuClient, tinh_trang: "co_doi" });
  const parsedHoi = LaSoVao.parse(tuClient);
  const kBaoCao = taoKhoaGiaoDichLuanGiai("secret_key_16_chars_min", "tuvi", boTinhTrangKhoa({ la_so: parsedBaoCao }), "2026-11-26");
  const kHoi = taoKhoaGiaoDichLuanGiai("secret_key_16_chars_min", "tuvi", boTinhTrangKhoa({ la_so: parsedHoi }), "2026-11-26");
  assert.equal(kBaoCao, kHoi);
  // HC-2: khai thêm con cái + công việc (hoặc đổi tình trạng) trong ngày vẫn cùng khoá → không trừ Sao lần hai.
  const parsedKhai = LaSoVao.parse({ ...tuClient, tinh_trang: "ket_hon", con_cai: "con_nho", cong_viec: "kinh_doanh" });
  assert.equal(taoKhoaGiaoDichLuanGiai("secret_key_16_chars_min", "tuvi", boTinhTrangKhoa({ la_so: parsedKhai }), "2026-11-26"), kHoi);
  assert.throws(() => LaSoVao.parse({ ...tuClient, con_cai: "ba_con" }));
});

test("SAO-2 (Chặng 1): catXemTruoc cắt chi tiết ung_dung_co_dien khi chương nguồn còn khoá và mở khi đủ chương", () => {
  const bcDay = {
    chuong: [
      { ma: "tong_quan", tieu_de: "Con người bạn", doan: ["Đoạn 1"] },
      { ma: "ngu_hanh", tieu_de: "Năng lượng", doan: ["Đoạn 2"] },
    ],
    ung_dung_co_dien: {
      ma: "battu_co_dien",
      tieu_de: "Ứng dụng Ngũ hành bổ khuyết từ Tứ Trụ",
      nguyen_tac_uu_tien: "Nguyên tắc…",
      tom_tat_dung_than: "Cả hai cách cùng cần hành Thủy.",
      hanh_ung_dung: [{ hanh_ma: "Thủy", ten_hanh: "Thủy", mau_sac: "Xanh lam", chat_lieu: "Kính", phuong_vi: "Bắc", khung_gio: "19:00", thoi_quen: [] }],
    },
  };
  const cat1 = catXemTruoc(bcDay, 1);
  assert.deepEqual(cat1.ung_dung_co_dien, {
    khoa: true,
    ma: "battu_co_dien",
    tieu_de: "Ứng dụng Ngũ hành bổ khuyết từ Tứ Trụ",
    nguyen_tac_uu_tien: "Nguyên tắc…",
  });
  assert.equal(JSON.stringify(cat1).includes("Xanh lam"), false);

  const cat2 = catXemTruoc(bcDay, 2);
  assert.deepEqual(cat2.ung_dung_co_dien, bcDay.ung_dung_co_dien);
});

test("SAO-2 v2.0 (Default-Deny Allowlist): chặn 100% khoá cấp gốc lạ khi báo cáo khoá và khớp toàn bộ mẫu golden thật", () => {
  // Guard B1: tiêm một trường mới chưa khai báo vào báo cáo đang khoá → bắt buộc bị cắt sạch (Default-Deny)
  const bcCoTruongLa = {
    mo_dun: "tuvi",
    phien_ban: "doi_song_1",
    chuong: [
      { ma: "tong_quan", tieu_de: "Mở", doan: ["Đoạn 1"] },
      { ma: "su_nghiep", tieu_de: "Khoá", doan: ["Bí mật 99 Sao"] },
    ],
    truong_moi_quen_cat: { bi_mat: "NỘI_DUNG_CHƯƠNG_SAU_LỘ_NHẦM" },
  };
  const catKhoa = catXemTruoc(bcCoTruongLa, 1);
  assert.equal("truong_moi_quen_cat" in catKhoa, false);
  assert.equal(JSON.stringify(catKhoa).includes("NỘI_DUNG_CHƯƠNG_SAU_LỘ_NHẦM"), false);

  // Khi mở trọn bài (mienPhi >= số chương) thì không cắt
  const catMo = catXemTruoc(bcCoTruongLa, 2);
  assert.deepEqual(catMo.truong_moi_quen_cat, { bi_mat: "NỘI_DUNG_CHƯƠNG_SAU_LỘ_NHẦM" });

  // Guard A + B2: quét trực tiếp toàn bộ báo cáo của 5 mô-đun có cổng Sao trong kho golden thật (`mau.json.gz` + `thoi_gian_toi.json`)
  // để bảo đảm KHÔNG MỘT KHOÁ HỢP LỆ NÀO của Engine bị bỏ sót hoặc rớt mất ngoài ý muốn.
  const thuMucGolden = path.resolve(import.meta.dirname, "../../engine/fixtures/golden/dau_ra_vi");
  const mauGz = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(thuMucGolden, "mau.json.gz"))).toString("utf8"));

  // Hàm đối chiếu hành vi cũ (Denylist) trên mẫu hợp lệ để chứng minh Allowlist v2.0 khớp 100% byte trên mọi trường hợp lệ
  const catKieuCu = (bc, mienPhi) => {
    const n = Math.max(0, Math.min(mienPhi, bc.chuong.length));
    const khoa = bc.chuong.slice(n).map((c) => ({
      ma: c.ma, tieu_de: c.tieu_de, khoa: true,
      moi_xem: c.moi_xem ?? { diem_nhan: "", cau_hoi: "Chương này nói gì về chính bạn?", so_doan: c.doan.length, phut_doc: 1 },
    }));
    const out = { ...bc, chuong: [...bc.chuong.slice(0, n), ...khoa], so_khoa: khoa.length };
    if (khoa.length) {
      const mo = new Set(bc.chuong.slice(0, n).map((c) => c.ma));
      if (Array.isArray(bc.cot_loi)) out.cot_loi = bc.cot_loi.filter((h) => typeof h.tu_chuong === "string" && mo.has(h.tu_chuong));
      if ("thoi_gian_bieu" in bc && !mo.has("cuoc_doi")) delete out.thoi_gian_bieu;
      if (Array.isArray(bc.luu_y_mang)) {
        out.luu_y_mang = bc.luu_y_mang.map((r) => typeof r.tu_chuong === "string" && mo.has(r.tu_chuong) ? r
          : { ma: r.ma, ten: r.ten, muc: r.muc, nhan_muc: r.nhan_muc, tu_chuong: r.tu_chuong, khoa: true });
      }
      if (Array.isArray(bc.nguoi_quanh)) {
        out.nguoi_quanh = bc.nguoi_quanh.map((r) => typeof r.tu_chuong === "string" && mo.has(r.tu_chuong) ? r
          : { ma: r.ma, ten: r.ten, muc: r.muc, nhan_muc: r.nhan_muc, tu_chuong: r.tu_chuong, khoa: true });
      }
      // UI-D2: khối "Năm … của bạn" — mảng của chương khoá chỉ còn tên.
      if (bc.nam_cua_ban) {
        const nb = bc.nam_cua_ban;
        out.nam_cua_ban = { nam: nb.nam, sap_toi: nb.sap_toi, con_ngay: nb.con_ngay, muc: nb.muc, nhan_muc: nb.nhan_muc,
          mang: nb.mang.map((r) => (mo.has(r.chuong) ? r : { chuong: r.chuong, ten: r.ten, khoa: true })) };
      }
      // RS-5 PR 3: từ điển thuật ngữ của bài chỉ giữ mục chương mở dùng tới.
      if (bc.thuat_ngu_bai) {
        const can = new Set(bc.chuong.slice(0, n).flatMap((c) => (Array.isArray(c.thuat_ngu) ? c.thuat_ngu.filter((x) => typeof x === "string") : [])));
        out.thuat_ngu_bai = Object.fromEntries(Object.entries(bc.thuat_ngu_bai).filter(([ma]) => can.has(ma)));
      }
      if (bc.ung_dung_co_dien && typeof bc.ung_dung_co_dien === "object") {
        const u = bc.ung_dung_co_dien;
        const canMo = u.ma === "battu_co_dien" ? "ngu_hanh" : u.ma === "tuvi_co_dien" ? "su_nghiep" : null;
        if (!canMo || !mo.has(canMo)) out.ung_dung_co_dien = { khoa: true, ma: u.ma, tieu_de: u.tieu_de, nguyen_tac_uu_tien: u.nguyen_tac_uu_tien };
      }
    }
    return out;
  };

  const tienToCoSao = ["tuvi.luan_giai", "battu.luan_giai", "thanso.ban_do", "chan_dung."];
  const demTheoNhom = Object.fromEntries(tienToCoSao.map((p) => [p, 0]));
  const kiemMau = (tenMau, obj, nhom) => {
    if (!obj || typeof obj !== "object" || !Array.isArray(obj.chuong)) return;
    if (nhom) demTheoNhom[nhom] += 1;
    for (const k of Object.keys(obj)) {
      assert.equal(
        KHOA_CONG_KHAI_SAO2.has(k) || KHOA_CAT_RIENG_SAO2.has(k),
        true,
        `Mẫu ${tenMau} sinh khoá cấp gốc mới "${k}" chưa phân loại vào KHOA_CONG_KHAI_SAO2 hoặc KHOA_CAT_RIENG_SAO2 trong sao-xem-truoc.ts!`,
      );
    }
    assert.deepEqual(catXemTruoc(obj, 1), catKieuCu(obj, 1), `Lệch hành vi trên mẫu hợp lệ ${tenMau}`);
  };

  for (const [k, raw] of Object.entries(mauGz)) {
    const nhom = tienToCoSao.find((p) => k.startsWith(p));
    if (nhom) kiemMau(k, JSON.parse(raw), nhom);
  }
  for (const [p, so] of Object.entries(demTheoNhom)) {
    assert.equal(so >= 1, true, `Thiếu mẫu kiểm chứng cho nhóm ${p}`);
  }

  // Kiểm thêm các trường có điều kiện (gio_tam, vai_doc/loi_vai_doc, và báo cáo thoi_gian_toi)
  const mauThoiGianVaDieuKien = {
    phien_ban: "doi_song_1", mo_dun: "thoi_gian_toi", nam: 2027, cac_nam: [2026, 2027], nam_toi: true,
    ngay_xem: "2026-11-26", thieu: [], gio_tam: "Chưa rõ giờ sinh…", vai_doc: "cha_me", loi_vai_doc: "Dành cho cha mẹ…",
    nguon: "Tử vi · Bát tự", trang_thai: "nhap_ai", dien_dat: "mau", ket: "Kết…",
    cot_loi: [{ tieu_de: "Mở", tu_chuong: "ba_thang" }, { tieu_de: "Khoá", tu_chuong: "muoi_hai_thang" }],
    chuong: [{ ma: "ba_thang", tieu_de: "3 tháng", doan: ["A"] }, { ma: "muoi_hai_thang", tieu_de: "12 tháng", doan: ["B"] }],
  };
  kiemMau("thoi_gian_toi_va_dieu_kien", mauThoiGianVaDieuKien, null);

  // Mẫu THẬT của engine cho mô-đun `thoi_gian` (golden dau_ra_vi chỉ lưu băm, không có nguyên văn) — `thoi-gian-toi-mau.json.gz`
  // được engine/tests/test_ky_luat_v2.py so khoá cấp gốc với đầu ra engine hiện hành (không để mẫu cũ đi).
  const thoiGianThat = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(import.meta.dirname, "thoi-gian-toi-mau.json.gz"))).toString("utf8"));
  assert.equal(thoiGianThat.mo_dun, "thoi_gian");
  assert.equal(thoiGianThat.chuong.length >= 3, true);
  kiemMau("thoi_gian_toi.that", thoiGianThat, null);
  const catTg = catXemTruoc(thoiGianThat, 1);
  assert.equal(catTg.so_khoa, thoiGianThat.chuong.length - 1);
  assert.equal(JSON.stringify(catTg).includes(thoiGianThat.chuong[1].doan[0]), false);
});

test("SAO-2: ung_dung_co_dien có `ma` lạ (vd phongthuy_co_dien, mã mới) MẶC ĐỊNH KHOÁ — không lộ khi còn chương khoá", () => {
  const bc = {
    chuong: [
      { ma: "tong_quan", tieu_de: "Mở", doan: ["Đoạn 1"] },
      { ma: "su_nghiep", tieu_de: "Khoá", doan: ["Đoạn 2"] },
      { ma: "ngu_hanh", tieu_de: "Khoá 2", doan: ["Đoạn 3"] },
    ],
    ung_dung_co_dien: {
      ma: "phongthuy_co_dien", tieu_de: "Ứng dụng Phong thuỷ", nguyen_tac_uu_tien: "NT…",
      khu_vuc_van_9: [{ ten_phep: "BÍ_MẬT_CHI_TIẾT" }],
    },
  };
  for (const mienPhi of [1, 2]) {
    const cat = catXemTruoc(bc, mienPhi);
    assert.deepEqual(cat.ung_dung_co_dien, { khoa: true, ma: "phongthuy_co_dien", tieu_de: "Ứng dụng Phong thuỷ", nguyen_tac_uu_tien: "NT…" });
    assert.equal(JSON.stringify(cat).includes("BÍ_MẬT_CHI_TIẾT"), false);
  }
  // Mở trọn bài (không còn chương khoá) thì giữ nguyên.
  assert.deepEqual(catXemTruoc(bc, 3).ung_dung_co_dien, bc.ung_dung_co_dien);
  // Mã đã biết vẫn đi theo chương nguồn của nó.
  const bt = { chuong: bc.chuong, ung_dung_co_dien: { ...bc.ung_dung_co_dien, ma: "battu_co_dien" } };
  assert.equal((catXemTruoc(bt, 2).ung_dung_co_dien).khoa, true);          // ngu_hanh còn khoá
  assert.equal((catXemTruoc({ chuong: [bc.chuong[0], bc.chuong[2], bc.chuong[1]], ung_dung_co_dien: bt.ung_dung_co_dien }, 2).ung_dung_co_dien).khoa, undefined);
});

test("SAO-2: khoaLaBiCat liệt kê khoá cấp gốc chưa phân loại (Default-Deny im lặng → có tín hiệu để báo)", () => {
  assert.deepEqual(khoaLaBiCat({ chuong: [], mo_dun: "tuvi", cot_loi: [], ung_dung_co_dien: {} }), []);
  assert.deepEqual(khoaLaBiCat({ chuong: [], mo_dun: "tuvi", truong_moi_a: 1, truong_moi_b: { x: 1 } }).sort(), ["truong_moi_a", "truong_moi_b"]);
});

test("SAO-2: khối gỡ nút giữ phần KB chung nhưng cắt phần mượn chương khi chương còn khoá", () => {
  const goc = {
    cau_tra_loi: "…",
    go_nut_doi_song: {
      ma: "sau_do_vo", tieu_de: "Nhịp phục hồi", goc_nhin_hai_mat: "Góc nhìn chung", viec_thuc_te: ["Việc chung"],
      tu_chuong: "tinh_cam", du_kien_la_so: "Lời riêng từ chương Tình cảm", viec_la_so: ["Năm 2028: nhịp thuận"],
    },
  };
  const khoa = catLuanHoiChat(goc, { daMoToanBo: false, chuongMo: new Set(["tong_quan"]) });
  const gn = khoa.go_nut_doi_song;
  assert.equal(gn.khoa, true);
  assert.equal(gn.du_kien_la_so, undefined);
  assert.equal(gn.viec_la_so, undefined);
  assert.deepEqual(gn.viec_thuc_te, ["Việc chung"]);
  assert.ok(!JSON.stringify(khoa).includes("Lời riêng từ chương"));
  // Chương đã mở / đã mua cả báo cáo → giữ nguyên.
  assert.deepEqual(catLuanHoiChat(goc, { daMoToanBo: false, chuongMo: new Set(["tong_quan", "tinh_cam"]) }), goc);
  assert.deepEqual(catLuanHoiChat(goc, true), goc);
  // Giải oan đọc lá số (miễn phí), không mang tu_chuong → không cắt.
  const oan = { go_nut_doi_song: { ma: "go_loi_phan_doa", tieu_de: "t", goc_nhin_hai_mat: "g", viec_thuc_te: [], du_kien_la_so: "Địa Không ở Tài Bạch" } };
  assert.deepEqual(catLuanHoiChat(oan, { daMoToanBo: false, chuongMo: new Set(["tong_quan"]) }), oan);
});

test("CD-C: chương khoá không mang khối cach_doc xuống trình duyệt; chương mở giữ nguyên", () => {
  const the = [{ phai: "duong_bay", nhan: "Đường bay", phai_phieu: "phi_tinh_luong", tieu_de: "T", loi: "LỜI_BÍ_MẬT_CHƯƠNG_KHOÁ",
    nguon: "N", ma_mau: "ds.su_nghiep.cd.pt.quan_loc.ky.no_boc" }];
  const bc = {
    chuong: [
      { ma: "tong_quan", tieu_de: "Con người bạn", doan: ["Đ1"], cach_doc: { the: [{ ...the[0], loi: "lời chương mở", ma_mau: "ds.tong_quan.cd.pt.menh.loc.phu_mau" }], gap_nhau: null } },
      { ma: "su_nghiep", tieu_de: "Công việc", doan: ["Đ2"], cach_doc: { the, gap_nhau: "Các cách đọc ở đây cùng dặn chú ý." } },
    ],
  };
  const cat = catXemTruoc(bc, 1);
  assert.equal(JSON.stringify(cat).includes("LỜI_BÍ_MẬT_CHƯƠNG_KHOÁ"), false);
  assert.equal(cat.chuong[1].cach_doc, undefined);
  assert.deepEqual(cat.chuong[0].cach_doc, bc.chuong[0].cach_doc);
});

test("RS-5 PR 3: từ điển thuật ngữ của bài — chương khoá không lộ tên thuật ngữ; mở trọn giữ đủ", () => {
  const bc = {
    mo_dun: "tuvi", phien_ban: "doi_song_1",
    chuong: [
      { ma: "tong_quan", tieu_de: "Mở", doan: ["a"], thuat_ngu: ["mieu"] },
      { ma: "tinh_cam", tieu_de: "Khoá", doan: ["b"], thuat_ngu: ["hoa_ky", "mieu"] },
    ],
    thuat_ngu_bai: { mieu: { ma: "mieu", ten: "Miếu" }, hoa_ky: { ma: "hoa_ky", ten: "Hoá Kỵ" } },
  };
  const khoa = catXemTruoc(bc, 1);
  assert.deepEqual(Object.keys(khoa.thuat_ngu_bai), ["mieu"]);
  assert.equal(JSON.stringify(khoa).includes("Hoá Kỵ"), false);
  assert.deepEqual(Object.keys(catXemTruoc(bc, 2).thuat_ngu_bai).sort(), ["hoa_ky", "mieu"]);
});

test("UI-D2: khối Năm của bạn — mảng thuộc chương khoá không lộ mức, lời, việc", () => {
  const bc = {
    mo_dun: "tuvi",
    chuong: [{ ma: "tong_quan", tieu_de: "Mở", doan: [] }, { ma: "su_nghiep", tieu_de: "Việc", doan: [] }, { ma: "tien_bac", tieu_de: "Tiền", doan: [] }],
    nam_cua_ban: { nam: 2027, sap_toi: true, con_ngay: 44, muc: "can_bang", nhan_muc: "Cân bằng", truong_la: "LỘ",
      mang: [{ chuong: "su_nghiep", ten: "Việc", muc: "thuan", nhan_muc: "Thuận lợi", y: "LỜI_VIỆC" },
        { chuong: "tien_bac", ten: "Tiền", muc: "can_chu_dong", nhan_muc: "Cần lưu ý", y: "LỜI_TIỀN", viec: "VIỆC_TIỀN" }] },
  };
  const khoa = catXemTruoc(bc, 1);
  assert.deepEqual(khoa.nam_cua_ban.mang, [{ chuong: "su_nghiep", ten: "Việc", khoa: true }, { chuong: "tien_bac", ten: "Tiền", khoa: true }]);
  assert.equal(khoa.nam_cua_ban.muc, "can_bang");
  assert.equal(/LỜI_|VIỆC_TIỀN|LỘ/.test(JSON.stringify(khoa)), false);
  const mo2 = catXemTruoc(bc, 2);
  assert.equal(mo2.nam_cua_ban.mang[0].y, "LỜI_VIỆC");
  assert.equal(mo2.nam_cua_ban.mang[1].khoa, true);
  assert.equal(catXemTruoc(bc, 3).nam_cua_ban.mang[1].viec, "VIỆC_TIỀN");
});

test("MP-3c: mùa Tết khối Năm của bạn mở trọn mức + lời + việc, không lộ gì khác của chương khoá", () => {
  const bc = {
    mo_dun: "tuvi",
    chuong: [{ ma: "tong_quan", tieu_de: "Mở", doan: [] }, { ma: "tien_bac", tieu_de: "Tiền", doan: ["ĐOẠN_KHOÁ"], hop: [{ noi_dung: "HỘP_KHOÁ" }] }],
    nam_cua_ban: { nam: 2027, sap_toi: true, con_ngay: 44, muc: "can_bang", nhan_muc: "Cân bằng",
      mang: [{ chuong: "tien_bac", ten: "Tiền", muc: "can_chu_dong", nhan_muc: "Cần lưu ý", y: "LỜI_TIỀN", viec: "VIỆC_TIỀN", truong_la: "LỘ" }] },
  };
  const tet = catXemTruoc(bc, 1, { moNamCuaBan: true });
  assert.deepEqual(tet.nam_cua_ban.mang, [{ chuong: "tien_bac", ten: "Tiền", muc: "can_chu_dong", nhan_muc: "Cần lưu ý", y: "LỜI_TIỀN", viec: "VIỆC_TIỀN", chuong_khoa: true }]);
  assert.equal(tet.nam_cua_ban.mua_tet, true);
  assert.equal(/ĐOẠN_KHOÁ|HỘP_KHOÁ|LỘ/.test(JSON.stringify(tet)), false);
  assert.equal(catXemTruoc(bc, 1).nam_cua_ban.mang[0].khoa, true);       // ngoài mùa: vẫn khoá
});

