import assert from "node:assert/strict";
import test from "node:test";
import { kiemDinhBai } from "../kiem-dinh/kiem-dinh.ts";
import { DAU_CAN_DOC, doiNam, ghiChuNam, slugBoNam, soatNgayAm, type Nut } from "./cap-nhat-nam.ts";
import { maTrongBai } from "./index.ts";

const chu = (text: string): Nut => ({ type: "text", text });
const p = (...c: (string | Nut)[]): Nut => ({ type: "paragraph", children: c.map((x) => (typeof x === "string" ? chu(x) : x)) });
const h2 = (t: string): Nut => ({ type: "heading", tag: "h2", children: [chu(t)] });
const bai = (...children: Nut[]) => ({ tieu_de: "Sinh con năm 2026 tháng nào đẹp?", noi_dung: { root: { type: "root", children } } });
const van = (n: Nut): string => (typeof n.text === "string" ? n.text : (n.children ?? []).map(van).join(""));
const sau = (kq: { data: Record<string, unknown> }) => ((kq.data.noi_dung as { root: Nut }).root.children ?? []).map(van);
/** Bỏ dấu gom "N câu máy chỉ đổi số năm" ở đầu bài (có test riêng) để so từng câu cho gọn. */
const boGom = (ds: string[]) => ds.filter((x) => !/câu máy chỉ đổi số năm/.test(x));
const mot = (t: string, tu = 2026, den = 2027) => boGom(sau(doiNam(bai(p(t)), tu, den)));

test("đổi năm, can chi, ngày Tết, khoảng ngày tháng âm theo đúng cách viết của bài", () => {
  assert.deepEqual(mot("Năm 2026 là năm Bính Ngọ, Tết rơi vào ngày 17 tháng 2 năm 2026."), ["Năm 2027 là năm Đinh Mùi, Tết rơi vào ngày 6 tháng 2 năm 2027."]);
  assert.deepEqual(mot("Tháng Giêng âm: 17/02–18/03/2026"), ["Tháng Giêng âm: 06/02–07/03/2027"]);
  assert.deepEqual(mot("Tháng Giêng âm: 17/2 đến 18/3/2026"), ["Tháng Giêng âm: 6/2 đến 7/3/2027"]);
  // năm mới vắt sang năm khác thì thêm số năm cho khỏi hiểu nhầm
  assert.deepEqual(mot("Tháng Chạp âm: 08/01–05/02/2027"), ["Tháng Chạp âm: 28/12/2027–25/01/2028"]);
  assert.deepEqual(mot("Lịch năm 2026–2027, mã 12.026"), ["Lịch năm 2027–2028, mã 12.026"]);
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

const dung = (t: string, kq: string, tu = 2026, den = 2027) => assert.deepEqual(mot(t, tu, den), [kq], t);
const danhDau = (t: string, ly: RegExp, conLai: string = t) => { const r = mot(t); assert.equal(r.length, 2, `phải có dấu: ${t} → ${r}`); assert.match(r[0]!, ly); assert.equal(r[1], conLai); };

test("ngày không kèm năm: có chữ Tết / âm lịch sát bên thì đổi đúng, không thì đánh dấu — không bao giờ giữ ngày cũ trong câu đã đổi năm", () => {
  dung("Tết Bính Ngọ 2026 rơi vào 17/2.", "Tết Đinh Mùi 2027 rơi vào 6/2.");
  dung("Mùng 1 Tết là thứ Ba, 17/2/2026.", "Mùng 1 Tết là thứ Bảy, 6/2/2027.");
  dung("Tết 2026: 17-2-2026 (thứ Ba)", "Tết 2027: 6-2-2027 (thứ Bảy)");
  dung("Mùng 1 Tết Bính Ngọ: 2026-02-17", "Mùng 1 Tết Đinh Mùi: 2027-02-06");
  danhDau("Năm 2026, tiết Lập xuân vào 4/2.", /“4\/2”/, "Năm 2027, tiết Lập xuân vào 4/2.");
  danhDau("Năm 2026 có hội thảo ngày 17/2.", /nếu là đầu hay cuối tháng âm thì năm 2027 là 6\/2\/2027/, "Năm 2027 có hội thảo ngày 17/2.");
  danhDau("Tết rơi vào giữa tháng 2 năm 2026", /tháng 2 năm 2026/, "Tết rơi vào giữa tháng 2 năm 2026");
  danhDau("Khai mạc 17/2/26", /17\/2\/26/);
});

test("ngày âm, ngày lễ cố định, phân số, số thập phân: không phải mốc phải tính lại", () => {
  dung("Năm 2026, mùng 10 tháng 3 âm lịch là Giỗ Tổ.", "Năm 2027, mùng 10 tháng 3 âm lịch là Giỗ Tổ.");
  dung("Rằm tháng 7 âm 2026", "Rằm tháng 7 âm 2027");
  dung("Năm 2026 nghỉ 30/4 và 1/5", "Năm 2027 nghỉ 30/4 và 1/5");
  dung("Quốc khánh 2/9/2026", "Quốc khánh 2/9/2027");
  dung("Năm 2026 có 7/12 tháng đẹp", "Năm 2027 có 7/12 tháng đẹp");
  // "17.2" trùng ngày Tết nhưng là số thập phân
  assert.equal(mot("Tháng Giêng âm 17/2 đến 18/3/2026, mức 17.2 điểm").at(-1), "Tháng Giêng âm 6/2 đến 7/3/2027, mức 17.2 điểm");
});

test("nhắc cả năm kế tiếp, số liệu, nguồn, câu trích: giữ NGUYÊN VĂN và đánh dấu", () => {
  danhDau("Hết năm 2026, sang năm 2027 bé mang tuổi Mùi.", /nhắc cả 2026 và 2027/);
  danhDau("Năm 2027 sẽ khác.", /nhắc riêng năm 2027/);
  danhDau("Theo Tổng cục Thống kê, năm 2026 có 1,5 triệu trẻ ra đời.", /số liệu hoặc nguồn của năm 2026/);
  danhDau("Năm 2026 lạm phát 4,2%.", /số liệu/);
  danhDau("Theo Bloomberg, 2026 là năm khó.", /nguồn/);
  const q = sau(doiNam(bai({ ...p("Năm 2026 tôi sinh con."), type: "quote" }), 2026, 2027));
  assert.match(q[0]!, /câu trích/); assert.equal(q[1], "Năm 2026 tôi sinh con.");
  dung("Theo lịch âm, năm 2026 có 12 tháng.", "Theo lịch âm, năm 2027 có 12 tháng.");   // "theo" của phép tính, không phải nguồn
});

test("số tuổi và chữ của link ngoài", () => {
  danhDau("Năm 2026, người tuổi Tý bước sang 31 tuổi.", /số tuổi/, "Năm 2027, người tuổi Tý bước sang 31 tuổi.");
  dung("Năm 2026, người từ 16 tuổi trở lên", "Năm 2027, người từ 16 tuổi trở lên");
  const link = (url: string): Nut => ({ type: "link", fields: { url }, children: [chu("lịch nghỉ Tết 2026")] });
  const r = sau(doiNam(bai(p("Xem ", link("https://chinhphu.vn/abc-123"))), 2026, 2027));
  assert.match(r[0]!, /chinhphu\.vn/); assert.equal(r[1], "Xem lịch nghỉ Tết 2026");
  assert.deepEqual(boGom(sau(doiNam(bai(p("Xem ", link("/lich-am/2026"))), 2026, 2027))), ["Xem lịch nghỉ Tết 2027"]);
});

test("bảng: xét từng dòng, dấu nói đúng dòng nào; ô ngày đứng một mình chỉ đổi khi cả bảng là mốc tháng âm", () => {
  const dong = (...o: string[]): Nut => ({ type: "tablerow", children: o.map((x) => ({ type: "tablecell", children: [p(x)] })) });
  const bang = (...d: Nut[]): Nut => ({ type: "table", children: d });
  const o = (n: Nut) => n.children!.map((r) => r.children!.map(van));
  const kq = doiNam(bai(bang(dong("Tháng âm", "Từ", "Đến"), dong("Giêng", "17/2", "18/3"), dong("Hai", "19/3", "16/4"))), 2026, 2027);
  assert.deepEqual(kq.can_doc, []);
  assert.deepEqual(o((kq.data.noi_dung as { root: Nut }).root.children![0]!), [["Tháng âm", "Từ", "Đến"], ["Giêng", "6/2", "7/3"], ["Hai", "8/3", "6/4"]]);
  const k2 = doiNam(bai(bang(dong("Tháng âm", "Ngày cưới đẹp 2026"), dong("Giêng", "18/3"), dong("Hai", "2/4"))), 2026, 2027);
  assert.match(k2.can_doc[0]!.ly_do, /dòng “.*18\/3/);
  assert.equal(o((k2.data.noi_dung as { root: Nut }).root.children!.at(-1)!)[1]![1], "18/3");
});

test("ô ngắn (tiêu đề, mô tả SEO) có chỗ ngờ → vẫn có dấu ở đầu bài để chặn xuất bản", () => {
  const b = { ...bai(p("Tử vi có 12 cung.")), tieu_de: "Tết 2026 và Tết 2027 khác gì?" }, kq = doiNam(b, 2026, 2027);
  assert.equal(kq.data.tieu_de, b.tieu_de); assert.match(sau(kq)[0]!, /Tiêu đề: nhắc cả 2026 và 2027/);
});

test("tiếng Anh: ngày kiểu Anh, thứ trong tuần", () => {
  const en = (t: string) => boGom(sau(doiNam({ ...bai(p(t)), ngon_ngu: "en" }, 2026, 2027)));
  assert.deepEqual(en("Tet falls on Tuesday, 17 February 2026."), ["Tet falls on Saturday, 6 February 2027."]);
  assert.equal(en("The 2026 show opens on 3 March.").length, 2);
  assert.equal(en("In 2026 a survey found 40% agreed.")[1], "In 2026 a survey found 40% agreed.");
});

test("ghi chú duyệt: chỗ cần đọc đứng trước, có bảng trước → sau, luôn vừa ô 2000 ký tự", () => {
  const kq = doiNam(bai(p("Năm 2026 là Bính Ngọ. Năm 2026 đẹp."), p("Sang 2027 thì khác.")), 2026, 2027), g = ghiChuNam(kq, 2026, 2027);
  assert.match(g, /Cần đọc lại 2 chỗ/); assert.match(g, /- 2026 → 2027 \(\d+ lần\)/); assert.match(g, /- Bính Ngọ → Đinh Mùi/);
  const dai = ghiChuNam({ da_doi: 500, lech_lich: 3, can_doc: Array.from({ length: 90 }, (_, i) => ({ cho: `Mục ${i}`, ly_do: "x".repeat(300) })), bang: Array.from({ length: 300 }, (_, i) => ({ truoc: `${i}/1`, sau: `${i}/2`, lan: 1 })) }, 2026, 2027);
  assert.ok(dai.length <= 2000, String(dai.length)); assert.match(dai, /Đã đổi \(trước → sau\)/); assert.match(dai, /… và \d+ chỗ nữa/);
});

test("đoạn không dính tới năm: không đụng", () => {
  const nd = [p("Tử vi có 12 cung."), h2("Cung Mệnh"), p("Tỉ lệ 16,4% trên 311.196 lá số.")];
  assert.deepEqual((doiNam(bai(...nd), 2026, 2027).data.noi_dung as { root: Nut }).root.children, nd);
});

test("link: trang năm của site đổi theo, link nguồn ngoài thì nhắc thay; ảnh nói năm cũ cũng nhắc", () => {
  const link = (url: string): Nut => ({ type: "link", fields: { url }, children: [chu("lịch")] });
  const kq = doiNam(bai(p("Xem ", link("/lich-am/2026")), p("Nguồn ", link("https://hko.gov.hk/2026e.pdf")), { type: "upload", value: 7 }), 2026, 2027, { "7": "Bảng lịch 2026" });
  const c = (kq.data.noi_dung as { root: Nut }).root.children!.filter((n) => boGom([van(n)]).length);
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
  const [a, dau] = boGom(sau(kq));
  assert.equal(a, "Tet 2028 is January 26, 2028, the Earth Monkey year."); assert.match(dau!, /Goat/);
});

test("đường dẫn bỏ năm; quá ngắn thì giữ", () => {
  assert.equal(slugBoNam("sinh-con-nam-2026-thang-nao-dep", 2026), "sinh-con-thang-nao-dep");
  assert.equal(slugBoNam("tuoi-xong-dat-2026", 2026), "tuoi-xong-dat");
  assert.equal(slugBoNam("tet-2026", 2026), "tet-2026");
  assert.equal(slugBoNam("lich-am-2026-co-nhuan-khong", 2026), "lich-am-2027-co-nhuan-khong");   // bỏ năm thì câu hỏi mất nghĩa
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

// ─── CMS-16: câu do lượt phản biện độc lập tìm ra ───────────────────────────────────────────────────────────────────

test("bất biến: câu nào bị đổi năm cũng có dấu (tại chỗ hoặc dấu gom đầu bài) → không lên web khi chưa ai đọc", () => {
  const ds = ["Năm 2026 là năm đẹp để bắt đầu.", "2026 nên giữ nhịp đều.", "Bạn có thể thử vào năm Bính Ngọ.", "Năm nay hợp để học thêm."];
  for (const t of ds) { const r = sau(doiNam(bai(p(t)), 2026, 2027)); assert.ok(r[0]!.startsWith(DAU_CAN_DOC), t); }
  const kq = doiNam(bai(...ds.map((t) => p(t))), 2026, 2027), r = sau(kq);
  assert.equal(r.filter((x) => x.startsWith(DAU_CAN_DOC)).length, 1, "gom vào MỘT dấu"); assert.match(r[0]!, /4 câu máy chỉ đổi số năm/); assert.match(r[0]!, /“Năm 2027 là năm đẹp để bắt đầu\.”/);
  assert.ok(kiemDinhBai({ ...bai(...((kq.data.noi_dung as { root: Nut }).root.children!)) } as never).loi_chan.some((m) => m.ma === "can_doc_nam"));
});

test("câu đổi năm là thành sai: phải có dấu TẠI CHỖ", () => {
  const taiCho = (t: string, tu = 2026, den = 2027) => { const r = mot(t, tu, den); assert.ok(r[0]!.startsWith(DAU_CAN_DOC), `thiếu dấu tại chỗ: ${t} → ${r}`); };
  for (const t of ["Tết 2026 là thứ Ba.", "Giáng sinh 2026 rơi vào thứ Sáu", "Quốc khánh 2026 là thứ Tư", "Hết năm Bính Ngọ là tới năm Đinh Mùi.", "Tháng Giêng năm Bính Ngọ là tháng Canh Dần.",
    "Người sinh trước Tết 2026 vẫn mang tuổi Ất Tỵ.", "2026 sao Ngũ Hoàng tới hướng Nam.", "Năm 2026 Thái Tuế ở phương Nam.", "Năm thế giới 2026 là năm số 1.", "Năm cá nhân 2026 = 5+9+2+0+2+6.",
    "Bé trai sinh 2026 cung phi Khảm.", "2026 hợp với tuổi Dần và Tuất.", "Tuổi Tý năm 2026 xung Thái Tuế.", "2026 là năm giữa của Tam tai.", "Tháng 6 âm 2026 đủ 30 ngày.", "Tết 2026 sau lễ Tình nhân 3 ngày.",
    "Tết 2026 rơi vào ngày mười bảy tháng hai.", "Tết là 17 tháng Hai 2026.", "Tết: 17 / 2 / 2026", "20/11/2026 là ngày 12 tháng 10 âm", "Hội thảo diễn ra 1/6/2026",
    "Luật 91/2025/QH15 có hiệu lực từ 2026.", "World Cup 2026 đá ở Mỹ.", "Bài đăng lần đầu năm 2026.", "Chuyên gia A nói: “Năm 2026 là năm khó”.", "Sau Tết, ngày 19/3/2026 công ty khởi công.", "Nghỉ Tết xong, 17/4 em cưới."]) taiCho(t);
  for (const t of ["Năm 2027 không nhuận.", "Năm 2027 có 365 ngày.", "Năm 2027 can Đinh thuộc Hoả.", "Tết 2027 sau Lập xuân.", "Năm 2027 có mười hai tháng âm."]) taiCho(t, 2027, 2028);
  // các câu "Sau Tết …" không được đổi ngày như thể đó là ngày đầu tháng âm
  assert.match(mot("Sau Tết, ngày 19/3/2026 công ty khởi công.")[1]!, /19\/3\/2026/);
  assert.match(mot("World Cup 2026 đá ở Mỹ.")[1]!, /2026/);
});

test("thứ và ngày nằm ở hai đoạn chữ khác nhau (ngày in đậm) hoặc hai ô bảng: vẫn nhắc", () => {
  const r = boGom(sau(doiNam(bai(p("Tết 2026 rơi vào thứ Ba, ", chu("17/2/2026"))), 2026, 2027)));
  assert.match(r[0]!, /thứ trong tuần/);
});

test("mục dưới tiêu đề có năm: câu không nhắc năm nhưng nói điều riêng của năm cũng được nhắc", () => {
  const r = boGom(sau(doiNam(bai(h2("Tuổi hợp năm 2026"), p("Tuổi Dần: tam hợp."), p("Người sinh 1990 bước sang 37 tuổi.")), 2026, 2027)));
  assert.equal(r.filter((x) => x.startsWith(DAU_CAN_DOC)).length, 2, r.join("\n"));
});

test("can chi viết hoa, viết thường, gạch nối", () => {
  dung("BÍNH NGỌ 2026", "ĐINH MÙI 2027"); dung("tết bính ngọ", "tết đinh mùi"); dung("Bính-Ngọ", "Đinh-Mùi");
});

test("link: chỉ cụm trang có mọi năm mới đổi; bài blog, trang chiến dịch, trang một ngày thì giữ và nhắc", () => {
  const link = (url: string): Nut => ({ type: "link", fields: { url }, children: [chu("xem")] });
  const url = (u: string) => { const kq = doiNam(bai(p("Mời ", link(u))), 2026, 2027), c = (kq.data.noi_dung as { root: Nut }).root.children!; return [c.at(-1)!.children![1]!.fields!.url, c.length > 1]; };
  for (const [u, m] of [["/nam/2026/tuoi-1990", "/nam/2027/tuoi-1990"], ["/xem-ngay-tot/cuoi-hoi-thang-3-2026", "/xem-ngay-tot/cuoi-hoi-thang-3-2027"], ["https://hieuban.com/lich-am/2026", "https://hieuban.com/lich-am/2027"]]) assert.deepEqual(url(u!), [m, false], u);
  for (const u of ["/blog/tuoi-xong-dat-2026", "/li-xi-tet-2026", "/xem-ngay-tot/2026-02-17"]) assert.deepEqual(url(u), [u, true], u);
});

test("không báo ngờ quá tay: số hiệu văn bản, số thứ tự, số điện thoại", () => {
  for (const t of ["Nghị định 12/2026/NĐ-CP quy định rõ.", "Đây là ngày thứ 48 của hành trình.", "Gọi 0912.2026.99 để hỏi.", "Tử vi có 12 cung và 14 chính tinh."]) assert.deepEqual(sau(doiNam(bai(p(t)), 2026, 2027)), [t], t);
});

test("bảng: dòng có số ngày của tháng thì nhắc; Mùng 1 đúng ngay cả khi bảng có ngày khác", () => {
  const dong = (...o: string[]): Nut => ({ type: "tablerow", children: o.map((x) => ({ type: "tablecell", children: [p(x)] })) });
  const kq = doiNam(bai({ type: "table", children: [dong("Tháng âm", "Khoảng ngày", "Số ngày"), dong("Hai", "19/3–16/4/2026", "29")] }), 2026, 2027);
  assert.match(kq.can_doc[0]!.ly_do, /số ngày của tháng/);
  const k2 = doiNam(bai({ type: "table", children: [dong("Ngày Tết", "Dương lịch"), dong("Mùng 1", "17/2"), dong("Mùng 2", "18/2")] }), 2026, 2027);
  const o = (k2.data.noi_dung as { root: Nut }).root.children!.at(-1)!.children!.map((r) => van(r.children![1]!));
  assert.deepEqual(o, ["Dương lịch", "6/2", "18/2"]); assert.match(k2.can_doc[0]!.ly_do, /Mùng 2/);
});
