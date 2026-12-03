import { test } from "node:test";
import assert from "node:assert/strict";
import { huongDanNenTang, loiGuiThu, nenTang } from "./push-chan-doan.ts";
import { laBanMoi, nenTuTaiLai } from "./cap-nhat-app.ts";
import { anhThongBao, chuanChuThe, conLuotThu, ghepThongBao, goiThongBao, nhomMayChu } from "./web-push.ts";

test("VAPID subject: thiếu mailto: thì tự thêm (Apple trả 403 BadJwtToken nếu thiếu); giá trị lạ → mặc định", () => {
  assert.equal(chuanChuThe("contact@hieuban.com"), "mailto:contact@hieuban.com");
  assert.equal(chuanChuThe(" mailto:a@b.vn "), "mailto:a@b.vn");
  assert.equal(chuanChuThe("https://hieuban.com"), "https://hieuban.com");
  for (const v of [undefined, "", "http://x.com", "abc"]) assert.equal(chuanChuThe(v), "mailto:contact@hieuban.com");
});

test("ảnh banner: chỉ loại + số hợp lệ + ngày; số lạ bỏ; đường dẫn khớp mẫu sw.js nhận", () => {
  const MAU_SW = /^\/og\/thong-bao\?[a-z0-9=&_-]{1,80}$/;
  for (const [l, so] of [["ngay", 7], ["thang", 11], ["tuan", null], ["thu", 99]]) {
    const u = anhThongBao(l, "2026-12-03", so);
    assert.match(u, MAU_SW, u);
  }
  assert.ok(anhThongBao("thang", "2026-12-03", 11).includes("so=11"));
  assert.ok(!anhThongBao("ngay", "2026-12-03", 99).includes("so="));
  assert.ok(!anhThongBao("ngay", "x<script>", 3).includes("script"));
});

test("gói thông báo mang loại + ảnh đúng mốc", () => {
  const sn = { moc_lich: [{ ma: "tiet.345", nhom: ["giao_tiet"], tieu_de: "Hôm nay giao tiết", noi_dung: "Sang tháng mới", duong: "/hom-nay" }],
    theo_ngay_sinh: { "12-05": { so_ngay: 6, tieu_de: "Sáng nay", noi_dung: "Câu 6", thang_moi: { so: 4, tieu_de: "Tháng 4", noi_dung: "x" } } } };
  const N = { nhac: [], sang_nay: false, moc_lich: [], ngay_sinh: null };
  assert.equal(goiThongBao([{ nhan: "Mốc", duong: null }], "2026-12-03").loai, "moc");
  const sang = ghepThongBao({ ...N, sang_nay: true, ngay_sinh: "12-05" }, sn, "2026-12-03");
  assert.equal(sang.loai, "ngay"); assert.ok(sang.image.includes("so=6"));
  assert.equal(ghepThongBao({ ...N, moc_lich: ["giao_tiet"] }, sn, "2026-12-03").loai, "tiet");
  const th = ghepThongBao({ ...N, moc_lich: ["thang_ca_nhan"], ngay_sinh: "12-05" }, { ...sn, moc_lich: [] }, "2026-12-01");
  assert.equal(th.loai, "thang"); assert.ok(th.image.includes("so=4"));
});

test("gửi thử: 3 lần / 10 phút / tài khoản", () => {
  const kho = new Map();
  assert.ok(conLuotThu("u", 0, kho) && conLuotThu("u", 1000, kho) && conLuotThu("u", 2000, kho));
  assert.equal(conLuotThu("u", 3000, kho), false);
  assert.equal(conLuotThu("v", 3000, kho), true);
  assert.equal(conLuotThu("u", 10 * 60_000 + 1, kho), true);
});

test("nhóm máy chủ push không lộ endpoint", () => {
  assert.equal(nhomMayChu("https://fcm.googleapis.com/fcm/send/x"), "google");
  assert.equal(nhomMayChu("https://web.push.apple.com/Q"), "apple");
  assert.equal(nhomMayChu("https://updates.push.services.mozilla.com/wpush/v2/x"), "mozilla");
});

test("lời kết quả gửi thử: 0 thiết bị, 403, 410, ok", () => {
  assert.equal(loiGuiThu({ thiet_bi: 0, ket_qua: [] }).tot, false);
  const r = loiGuiThu({ thiet_bi: 3, ket_qua: [{ kq: "ok", ma: 201, may: "google" }, { kq: "loi", ma: 403, may: "apple" }, { kq: "het_han", ma: 410, may: "google", xoa: true }] });
  assert.equal(r.tot, true); assert.match(r.tong, /1\/3/);
  assert.match(r.dong[1], /Tắt rồi Bật/); assert.match(r.dong[2], /đã xoá/);
  assert.equal(loiGuiThu({ loi: "Cần đăng nhập." }).tong, "Cần đăng nhập.");
});

test("nền tảng + hướng dẫn: iPadOS (MacIntel + chạm) là iOS; mỗi nền tảng có bước", () => {
  assert.equal(nenTang("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "MacIntel", 5), "ios");
  assert.equal(nenTang("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "MacIntel", 0), "mac");
  assert.equal(nenTang("Mozilla/5.0 (Linux; Android 14)"), "android");
  assert.equal(nenTang("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "windows");
  for (const n of ["ios", "android", "mac", "windows", "khac"]) assert.ok(huongDanNenTang(n, false).length >= 1);
  assert.match(huongDanNenTang("ios", false)[0], /màn hình chính/);
});

test("app tự cập nhật: chỉ khi có bản mới, đang là app, ở nền ≥ 10 phút, không đang gõ", () => {
  assert.equal(nenTuTaiLai({ banMoi: true, app: true, nenMs: 11 * 60_000, dangGo: false }), true);
  assert.equal(nenTuTaiLai({ banMoi: true, app: true, nenMs: 60_000, dangGo: false }), false);
  assert.equal(nenTuTaiLai({ banMoi: true, app: false, nenMs: 11 * 60_000, dangGo: false }), false);
  assert.equal(nenTuTaiLai({ banMoi: true, app: true, nenMs: 11 * 60_000, dangGo: true }), false);
  assert.equal(laBanMoi("abc", "def"), true);
  for (const v of ["abc", "dev", "", null, 3]) assert.equal(laBanMoi("abc", v), false);
  assert.equal(laBanMoi("dev", "def"), false);
});
