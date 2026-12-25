import assert from "node:assert/strict";
import test from "node:test";
import { kiemDinhBai } from "../kiem-dinh/kiem-dinh.ts";
import { DAU_CAN_DOC, doiNam, slugBoNam, soatNgayAm, type Nut } from "./cap-nhat-nam.ts";
import { maTrongBai } from "./index.ts";

const chu = (text: string): Nut => ({ type: "text", text });
const p = (...c: (string | Nut)[]): Nut => ({ type: "paragraph", children: c.map((x) => (typeof x === "string" ? chu(x) : x)) });
const h2 = (t: string): Nut => ({ type: "heading", tag: "h2", children: [chu(t)] });
const bai = (...children: Nut[]) => ({ tieu_de: "Sinh con năm 2026 tháng nào đẹp?", noi_dung: { root: { type: "root", children } } });
const van = (n: Nut): string => (typeof n.text === "string" ? n.text : (n.children ?? []).map(van).join(""));
const sau = (kq: { data: Record<string, unknown> }) => ((kq.data.noi_dung as { root: Nut }).root.children ?? []).map(van);
const mot = (t: string, tu = 2026, den = 2027) => sau(doiNam(bai(p(t)), tu, den));

test("đổi năm, can chi, ngày Tết, khoảng ngày tháng âm theo đúng cách viết của bài", () => {
  assert.deepEqual(mot("Năm 2026 là năm Bính Ngọ, Tết rơi vào ngày 17 tháng 2 năm 2026."), ["Năm 2027 là năm Đinh Mùi, Tết rơi vào ngày 6 tháng 2 năm 2027."]);
  assert.deepEqual(mot("Tháng Giêng âm: 17/02–18/03/2026"), ["Tháng Giêng âm: 06/02–07/03/2027"]);
  assert.deepEqual(mot("Tháng Giêng âm: 17/2 đến 18/3/2026"), ["Tháng Giêng âm: 6/2 đến 7/3/2027"]);
  // năm mới vắt sang năm khác thì thêm số năm cho khỏi hiểu nhầm
  assert.deepEqual(mot("Tháng Chạp âm: 08/01–05/02/2027"), ["Tháng Chạp âm: 28/12/2027–25/01/2028"]);
  assert.deepEqual(mot("Lịch năm 2026–2027 cho 12.026 người"), ["Lịch năm 2027–2028 cho 12.026 người"]);
});

test("bài cũ ghi lệch một ngày: vẫn nhận ra tháng, dùng ngày đúng và đếm lại", () => {
  const kq = doiNam(bai(p("Tháng Tư âm: 16/05–13/06/2026")), 2026, 2027);
  assert.deepEqual(sau(kq), ["Tháng Tư âm: 06/05–04/06/2027"]);
  assert.equal(kq.lech_lich, 1);
  assert.deepEqual(kq.can_doc, []);
});

test("điều không chắc thì giữ nguyên và đánh dấu, không đoán", () => {
  for (const [t, ly] of [
    ["Người sinh 1990: năm 2026 là 2026 trừ 1990 cộng 1 = 37 tuổi", /năm 1990/],
    ["Năm âm 2026 kéo dài sang tháng 2/2027", /tháng 2\/2027/],
    ["Mùng 10 tháng 3 âm lịch năm 2026 là 26/04/2026", /26\/04\/2026/],
    ["Năm Ngọ hợp tuổi Dần, Tuất", /hợp tuổi .*Hợi/],
    ["Theo báo cáo 2026, giá tăng", /nguồn của năm 2026/],
  ] as const) {
    const [dau, doan] = mot(t);
    assert.ok(dau!.startsWith(DAU_CAN_DOC), t); assert.match(dau!, ly); assert.ok(doan, t);
  }
  assert.equal(mot("Người sinh 1990: năm 2026 là 2026 trừ 1990 cộng 1 = 37 tuổi")[1], "Người sinh 1990: năm 2026 là 2026 trừ 1990 cộng 1 = 37 tuổi");
  assert.match(mot("Năm âm 2026 kéo dài sang tháng 2/2027")[1]!, /tháng 2\/2027$/);
  assert.match(mot("Năm 2027 có 12 tháng âm", 2027, 2028)[0]!, /nhuận tháng 5/);
});

test("đoạn không dính tới năm: không đụng", () => {
  const nd = [p("Tử vi có 12 cung."), h2("Cung Mệnh"), p("Tỉ lệ 16,4% trên 311.196 lá số.")];
  assert.deepEqual((doiNam(bai(...nd), 2026, 2027).data.noi_dung as { root: Nut }).root.children, nd);
});

test("link: trang năm của site đổi theo, link nguồn ngoài thì nhắc thay; ảnh nói năm cũ cũng nhắc", () => {
  const link = (url: string): Nut => ({ type: "link", fields: { url }, children: [chu("lịch")] });
  const kq = doiNam(bai(p("Xem ", link("/lich-am/2026")), p("Nguồn ", link("https://hko.gov.hk/2026e.pdf")), { type: "upload", value: 7 }), 2026, 2027, { "7": "Bảng lịch 2026" });
  const c = (kq.data.noi_dung as { root: Nut }).root.children!;
  assert.equal(c[0]!.children![1]!.fields!.url, "/lich-am/2027");
  assert.match(van(c[1]!), /hko\.gov\.hk/); assert.equal(c[2]!.children![1]!.fields!.url, "https://hko.gov.hk/2026e.pdf");
  assert.match(van(c[3]!), /ảnh dưới đây/);
});

test("khối số liệu theo năm chuyển sang năm mới", () => {
  const kq = doiNam(bai({ type: "block", fields: { blockType: "so_lieu", ma: "tuoi-lam-nha-2027" } }), 2027, 2028);
  assert.deepEqual(maTrongBai(kq.data.noi_dung), ["tuoi-lam-nha-2028"]);
});

test("tiêu đề, SEO, từ khoá, hỏi đáp đổi theo; bài gốc không bị sửa", () => {
  const b = { ...bai(p("2026")), tu_khoa_chinh: "sinh con năm 2026", the: ["năm 2026", "tử vi"], meta: { title: "Sinh con 2026", description: null, image: 4 },
    hoi_dap: [{ id: "a", cau_hoi: "Năm 2026 mệnh gì?", tra_loi: "Năm Bính Ngọ." }], nguon: [{ ten: "Lịch 2026", url: null }] };
  const goc = structuredClone(b), kq = doiNam(b, 2026, 2027);
  assert.deepEqual(b, goc);
  assert.equal(kq.data.tieu_de, "Sinh con năm 2027 tháng nào đẹp?"); assert.deepEqual(kq.data.the, ["năm 2027", "tử vi"]);
  assert.deepEqual(kq.data.meta, { title: "Sinh con 2027", description: "", image: 4 });
  assert.deepEqual(kq.data.hoi_dap, [{ id: "a", cau_hoi: "Năm 2027 mệnh gì?", tra_loi: "Năm Đinh Mùi." }]);
  assert.ok(kq.can_doc.some((x) => x.cho === "Nguồn tham khảo"));
});

test("bài tiếng Anh", () => {
  const kq = doiNam({ ...bai(p("Tet 2027 is February 6, 2027, the Fire Goat year."), p("Goats are calm.")), ngon_ngu: "en" }, 2027, 2028);
  const [a, dau] = sau(kq);
  assert.equal(a, "Tet 2028 is January 26, 2028, the Earth Monkey year."); assert.match(dau!, /Goat/);
});

test("đường dẫn bỏ năm; quá ngắn thì giữ", () => {
  assert.equal(slugBoNam("sinh-con-nam-2026-thang-nao-dep", 2026), "sinh-con-thang-nao-dep");
  assert.equal(slugBoNam("tuoi-xong-dat-2026", 2026), "tuoi-xong-dat");
  assert.equal(slugBoNam("tet-2026", 2026), "tet-2026");
});

test("còn dấu thì Kiểm định chặn xuất bản; xoá dấu thì thôi", () => {
  const chan = (t: string) => kiemDinhBai({ ...bai(p(t)) } as never).loi_chan.some((m) => m.ma === "can_doc_nam");
  assert.ok(chan(mot("Năm Ngọ hợp tuổi Dần")[0]!)); assert.ok(!chan("Năm Mùi hợp tuổi Mão"));
});

test("soát ngày tháng âm: chỉ ra khoảng lệch, không đụng khoảng đúng hay khoảng thường", () => {
  assert.deepEqual(soatNgayAm("Tháng Tư âm lịch 16/05–13/06/2026"), [{ viet: "16/05–13/06/2026", dung: "17/5/2026–14/6/2026" }]);
  assert.deepEqual(soatNgayAm("Tháng Tư âm lịch 17/05–14/06/2026, khuyến mãi 1/5–7/5/2026"), []);
  assert.deepEqual(soatNgayAm("Đợt học 16/05–13/06/2026"), []);
});
