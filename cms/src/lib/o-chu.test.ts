import assert from "node:assert/strict";
import { test } from "node:test";
import { daSua, dauVet, demO, diemKhop, dsOChu, duongTuLink, laLink, thayDoi, timCau, timTrongTrang } from "./o-chu.ts";

const TRANG = {
  o: ["seo", "dau_trang", "gioi_thieu", "khoi_tren"],
  mac_dinh: {
    tieu_de_seo: "Xem Tử vi online", h1: "Xem Tử vi online: năm nay bạn nên chú ý gì?", doan: ["Đoạn một.", "Đoạn hai."],
    hoi_dap: [{ hoi: "Có miễn phí không?", dap: "Có, miễn phí." }], tra_loi_nhanh: { hoi: "Lá số là gì?", dap: "Là bản đồ mười hai cung." },
    chu: { "hero.chao": { nhan: "Lời chào", mac_dinh: "Bạn là *số mấy?*", mac_dinh_en: "What is *your number?*" },
      "nut.nam": { nhan: "Nút năm", mac_dinh: "Xem năm {nam} của bạn" }, "co.chu": { nhan: "Cỡ chữ", mac_dinh: "vua", lua_chon: [] } },
    hinh: { "hero.hinh": { nhan: "Hình lớn" } },
  },
};

test("đếm ô: trang chưa sửa → 0 ô đã sửa; sửa một ô → 1", () => {
  const a = dsOChu(TRANG);
  assert.equal(a.filter(daSua).length, 0);
  const b = dsOChu({ ...TRANG, h1: "Tiêu đề mới", chu: { "nut.nam": "Mở năm {nam}" } });
  assert.deepEqual(b.filter(daSua).map((x) => x.o), ["h1", "chu:nut.nam"]);
  assert.equal(demO(a), demO(b));
});
test("ô trùng nguyên chữ gốc không tính là đã sửa (chép ra rồi để nguyên)", () => {
  const d = dsOChu({ ...TRANG, h1: TRANG.mac_dinh.h1, doan: [{ chu: "Đoạn một." }, { chu: "Đoạn hai." }] });
  assert.equal(d.filter(daSua).length, 0);
});
test("bấm vào chữ nhấn: phần tử trong chỉ là một mẩu, phần tử ngoài trùng cả câu → đúng ô", () => {
  assert.equal(timCau(dsOChu(TRANG), ["số mấy?", "Bạn là số mấy?"])[0]?.o.o, "chu:hero.chao");
});
test("chữ có {bien}: câu trên web đã điền giá trị vẫn tìm ra ô", () => {
  assert.equal(diemKhop("Xem năm 2027 của bạn", "Xem năm {nam} của bạn"), 90);
  assert.equal(diemKhop("Xem tháng 3 của bạn", "Xem năm {nam} của bạn"), 0);
  assert.equal(diemKhop("bất kỳ chữ gì", "{ten}"), 0);   // ô chỉ có biến không được khớp mọi câu
});
test("câu trong khối Trả lời nhanh: báo rõ chưa sửa được ở CMS", () => {
  const k = timCau(dsOChu(TRANG), ["Là bản đồ mười hai cung."])[0];
  assert.ok(k?.o.khongSua);
});
test("câu không có ở trang → rỗng; tìm theo nhãn vẫn ra", () => {
  assert.equal(timCau(dsOChu(TRANG), ["Sao Tử Vi đứng ở cung Ngọ của bạn"]).length, 0);
  assert.equal(timTrongTrang(dsOChu(TRANG), "nút năm")[0]?.o.o, "chu:nut.nam");
});
test("bản Anh: chỉ chữ trên trang, so với chữ gốc tiếng Anh", () => {
  const d = dsOChu({ ...TRANG, h1: "x" }, "en");
  assert.ok(d.every((x) => x.o.startsWith("chu:")));
  assert.equal(timCau(d, ["What is your number?"])[0]?.o.o, "chu:hero.chao");
});
test("thay đổi so với bản đang chạy: thêm, bỏ, đổi; khối so theo nội dung, không theo id", () => {
  const khoi = [{ id: "a", blockType: "van_ban", tieu_de: "Chào", noi_dung: "Nội dung" }];
  const cu = dsOChu({ ...TRANG, h1: "Cũ", tieu_de_seo: "SEO cũ", khoi_tren: khoi });
  const moi = dsOChu({ ...TRANG, h1: "Mới", chu: { "hero.chao": "Chào bạn" }, khoi_tren: [{ ...khoi[0], id: "b", blockName: null }] });
  const td = thayDoi(moi, cu);
  assert.deepEqual(td.map((x) => x.o).sort(), ["chu:hero.chao", "h1", "tieu_de_seo"]);
  const seo = td.find((x) => x.o === "tieu_de_seo")!;
  assert.deepEqual([seo.truoc, seo.sau], ["SEO cũ", "Xem Tử vi online"]);   // bỏ chữ CMS = về chữ gốc
  assert.equal(thayDoi(cu, cu).length, 0);
  assert.equal(thayDoi(dsOChu(TRANG), null).length, 0);
});
test("dấu vết bỏ qua null, thứ tự khoá, id", () => {
  assert.equal(dauVet([{ id: 1, b: "x", a: null }]), dauVet([{ a: "", b: "x", id: 2 }]));
});
test("dán link thay cho câu: nhận link site mình, bỏ query, từ chối site khác", () => {
  assert.equal(duongTuLink("https://hieuban.com/tu-vi/?utm=x#a"), "/tu-vi");
  assert.equal(duongTuLink("hieuban.com"), "/");
  assert.equal(duongTuLink("/nam/2027"), "/nam/2027");
  assert.equal(duongTuLink("https://vidu.vn/tu-vi"), null);
  assert.equal(duongTuLink("//vidu.vn/x"), null);
  assert.equal(laLink("Xem Tử vi online"), false);
});
