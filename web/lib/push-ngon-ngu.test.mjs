// EN-1C (0044) — Web Push theo ngôn ngữ thiết bị: bản "vi" giữ ĐÚNG từng chữ như trước, bản "en" không còn nhãn tiếng Việt,
// thứ tự ưu tiên mốc không đổi, đường dẫn chỉ sang "/en/…" khi trang đã mở bản Anh (lib/duong-en.json).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ghepThongBao, goiThongBao } from "./web-push.ts";

const doc = (ten) => readFileSync(new URL(ten, import.meta.url), "utf8");
const BANG = JSON.parse(doc("./duong-en.json")).trang;
/** Cùng luật với `duongTheo("en", …)` của lib/duong-en.ts (tiền tố dài nhất, chỉ mục `mo`; query / #neo giữ nguyên) — tệp ấy
 *  nạp JSON kiểu bundler nên `node --test` không nạp thẳng được; cron.ts truyền hàm thật (kiểm ở ca cuối). */
const doiTheo = (bang) => (d) => {
  const i = d.search(/[?#]/), p = i < 0 ? d : d.slice(0, i), sau = i < 0 ? "" : d.slice(i);
  const c = [...bang].sort((a, b) => b.vi.length - a.vi.length).find((x) => p === x.vi || (!x.la && x.vi !== "/" && p.startsWith(x.vi + "/")));
  return c && c.mo ? c.en + p.slice(c.vi.length) + sau : d;
};
const DOI = doiTheo(BANG);
const DAU_VIET = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

const SN = { moc_lich: [{ ma: "tiet.255", nhom: ["giao_tiet"], tieu_de: "Hôm nay giao tiết Đại tuyết", noi_dung: "Sang tháng Tý theo tiết khí — xem tháng này nhà bạn hợp làm gì.", duong: "/hom-nay#thang-nay-nha" }],
  theo_ngay_sinh: { "12-05": { so_ngay: 1, tieu_de: "Sáng nay của bạn · Ngày cá nhân 1", noi_dung: "Câu 1?", thang_moi: { so: 4, tieu_de: "Tháng cá nhân 4", noi_dung: "Tháng 4." } } } };
// Chữ engine trả ở bản Anh (chép từ POST /v1/push/sang-nay + /v1/push/tuan với `x-ngon-ngu: en`, ngày 2026-12-07).
const SN_EN = { moc_lich: [{ ma: "tiet.255", nhom: ["giao_tiet"], tieu_de: "Solar term transition today: Major Snow", noi_dung: "Entering the Zi solar-term month — see what suits your home this month.", duong: "/hom-nay#thang-nay-nha" }],
  theo_ngay_sinh: { "12-05": { so_ngay: 1, tieu_de: "Your morning · Personal Day 1", noi_dung: "Is there something you have been putting off today where the first step alone would be enough?",
    thang_moi: { so: 4, tieu_de: "Personal Month 4", noi_dung: "A month for steady groundwork." } } } };
const TUAN_EN = { tieu_de: "Your week", noi_dung: "A week for familiar tasks. Open it to see the rhythm of your seven days.", duong: "/hom-nay#tuan-nay" };
const NHA_EN = { noi_dung: "For a North-facing home, the Zi month at the front door reads as balanced.", duong: "/hom-nay#thang-nay-nha" };
const N = { nhac: [], sang_nay: false, moc_lich: [], ngay_sinh: null };
const KM = { loi: "Giờ thuận hôm nay (Kỳ Môn): Mão 5–7h về phía Đông; Mùi 13–15h về phía Tây." };
const NGAY = "2026-12-07";

test("bản vi: đúng y chuỗi trước 0044 (không tham số ngôn ngữ = \"vi\"; không có trường lang)", () => {
  const anh = (l, so) => `/og/thong-bao?loai=${l}&d=${NGAY}${so ? `&so=${so}` : ""}`;
  assert.deepEqual(goiThongBao([], NGAY), { title: "Mốc bạn đã đánh dấu", body: "Mốc bạn đã đánh dấu cho hôm nay — nhịp gợi ý, không phải dự báo.",
    url: "/hom-nay#nhac-hom-nay", tag: `nhac-${NGAY}`, loai: "moc", image: anh("moc") });
  assert.equal(goiThongBao([{ nhan: "Ký hợp đồng", duong: "/thoi-gian-toi" }, { nhan: "Dọn nhà", duong: null }], NGAY).title, "Dọn nhà · +1 mốc");
  const mot = ghepThongBao({ ...N, nhac: [{ nhan: "Ký hợp đồng", duong: "/thoi-gian-toi" }] }, SN, NGAY, KM);
  assert.deepEqual(mot, { title: "Ký hợp đồng", body: `Mốc bạn đã đánh dấu cho hôm nay — nhịp gợi ý, không phải dự báo.\n${KM.loi}`,
    url: "/thoi-gian-toi", tag: `nhac-${NGAY}`, loai: "moc", image: anh("moc") });
  const haiSang = ghepThongBao({ ...N, nhac: [{ nhan: "A", duong: null }, { nhan: "B", duong: null }], sang_nay: true, ngay_sinh: "12-05" }, SN, NGAY, KM);
  assert.equal(haiSang.title, "A · +1 mốc");
  assert.equal(haiSang.body, `Mốc bạn đã đánh dấu cho hôm nay · Ngày cá nhân 1: Câu 1?\n${KM.loi}`);
  const moc = ghepThongBao({ ...N, sang_nay: true, ngay_sinh: "12-05", moc_lich: ["giao_tiet", "thang_ca_nhan", "tuan_cua_toi"],
    tuan_cua_toi: { tieu_de: "Tuần này của bạn", noi_dung: "Tuần.", duong: "/hom-nay#tuan-nay" }, nha_tiet: { noi_dung: "Nhà hướng Bắc.", duong: "/hom-nay#thang-nay-nha" } }, SN, NGAY);
  assert.deepEqual(moc, { title: "Hôm nay giao tiết Đại tuyết · +2 mốc", body: "Nhà hướng Bắc. · Ngày cá nhân 1: Câu 1?",
    url: "/hom-nay#thang-nay-nha", tag: `nhac-${NGAY}`, loai: "tiet", image: anh("tiet") });
  assert.deepEqual(ghepThongBao({ ...N, sang_nay: true, ngay_sinh: "12-05" }, { ...SN, moc_lich: [] }, NGAY),
    { title: "Sáng nay của bạn · Ngày cá nhân 1", body: "Câu 1?", url: "/hom-nay#the-hom-nay", tag: `nhac-${NGAY}`, loai: "ngay", image: anh("ngay", 1) });
  // Truyền rõ "vi" + hàm đổi đường → vẫn y như không truyền (hàm đổi chỉ dùng cho bản en).
  assert.deepEqual(ghepThongBao({ ...N, sang_nay: true, ngay_sinh: "12-05" }, SN, NGAY, KM, "vi", DOI), ghepThongBao({ ...N, sang_nay: true, ngay_sinh: "12-05" }, SN, NGAY, KM));
});

test("bản en: không còn chữ tiếng Việt có dấu ở title / body; nhãn cố định tiếng Anh; mang lang = en", () => {
  const ca = [
    goiThongBao([], NGAY, "en", DOI),
    ghepThongBao({ ...N, nhac: [{ nhan: "Sign the lease", duong: null }, { nhan: "Move desk", duong: null }] }, SN_EN, NGAY, KM, "en", DOI),
    ghepThongBao({ ...N, nhac: [{ nhan: "Sign the lease", duong: null }], sang_nay: true, ngay_sinh: "12-05" }, SN_EN, NGAY, KM, "en", DOI),
    ghepThongBao({ ...N, sang_nay: true, ngay_sinh: "12-05", moc_lich: ["giao_tiet", "thang_ca_nhan", "tuan_cua_toi"], tuan_cua_toi: TUAN_EN, nha_tiet: NHA_EN }, SN_EN, NGAY, null, "en", DOI),
    ghepThongBao({ ...N, ngay_sinh: "12-05", moc_lich: ["thang_ca_nhan"] }, { ...SN_EN, moc_lich: [] }, "2026-12-01", null, "en", DOI),
    ghepThongBao({ ...N, sang_nay: true, ngay_sinh: "12-05" }, { ...SN_EN, moc_lich: [] }, NGAY, null, "en", DOI),
  ];
  for (const g of ca) {
    assert.ok(g, "phải có gói");
    assert.ok(!DAU_VIET.test(g.title), g.title);
    assert.ok(!DAU_VIET.test(g.body), g.body);
    assert.equal(g.lang, "en");
    assert.match(g.image, /^\/og\/thong-bao\?[a-z0-9=&_-]{1,80}$/);   // mẫu sw.js nhận
  }
  assert.equal(ca[1].title, "Move desk · +1 more");
  assert.equal(ca[2].body, "A date you marked for today · Personal Day 1: Is there something you have been putting off today where the first step alone would be enough?");
  assert.equal(ca[3].title, "Solar term transition today: Major Snow · +2 more");
  assert.ok(ca[3].body.endsWith(" · Personal Day 1: Is there something you have been putting off today where the first step alone would be enough?"));
});

test("bản en: KHÔNG nối dòng Kỳ Môn (engine chỉ có bản Việt — POST /v1/push/ky-mon với x-ngon-ngu: en vẫn trả tiếng Việt)", () => {
  const g = ghepThongBao({ ...N, nhac: [{ nhan: "Sign the lease", duong: null }] }, null, NGAY, KM, "en", DOI);
  assert.ok(!g.body.includes("Kỳ Môn") && !g.body.includes("\n"), g.body);
  assert.ok(ghepThongBao({ ...N, nhac: [{ nhan: "Ký", duong: null }] }, null, NGAY, KM).body.endsWith(KM.loi));
});

test("thứ tự ưu tiên không đổi theo ngôn ngữ: mốc tự đánh dấu > mốc lịch (hai lá số > tháng cá nhân > tuần) > sáng nay", () => {
  const day = { ...N, sang_nay: true, ngay_sinh: "12-05", moc_lich: ["giao_tiet", "thang_hai_la_so", "thang_ca_nhan", "tuan_cua_toi"],
    thang_hai_la_so: { tieu_de: "T", noi_dung: "x", duong: "/thoi-gian-toi", cung: true } };
  for (const [nn, sn, tuan] of [["vi", SN, { tieu_de: "Tuần này của bạn", noi_dung: "Tuần.", duong: "/hom-nay#tuan-nay" }], ["en", SN_EN, TUAN_EN]]) {
    const a = (n, s = sn) => ghepThongBao({ ...n, tuan_cua_toi: tuan }, s, NGAY, null, nn, DOI);
    assert.equal(a({ ...day, nhac: [{ nhan: "X", duong: null }] }).loai, "moc");
    assert.equal(a(day).loai, "tiet");
    assert.equal(a(day, { ...sn, moc_lich: [] }).loai, "hai_la_so");
    assert.equal(a({ ...day, thang_hai_la_so: null }, { ...sn, moc_lich: [] }).loai, "thang");
    assert.equal(a({ ...day, thang_hai_la_so: null, moc_lich: ["tuan_cua_toi"] }, { ...sn, moc_lich: [] }).loai, "tuan");
    assert.equal(a({ ...day, moc_lich: [] }).loai, "ngay");
    assert.equal(a({ ...N }), null);
  }
});

test("đường dẫn bản en: chỉ sang /en/… khi trang đã mở trong duong-en.json; chưa mở / không truyền hàm đổi → giữ đường bản Việt", () => {
  const homNay = BANG.find((x) => x.vi === "/hom-nay");
  assert.ok(homNay, "bảng phải có /hom-nay");
  const sang = (doi) => ghepThongBao({ ...N, sang_nay: true, ngay_sinh: "12-05" }, { ...SN_EN, moc_lich: [] }, NGAY, null, "en", doi).url;
  // Theo bảng thật: mở thì ra bản Anh, chưa mở thì giữ nguyên — không bao giờ trỏ vào trang chưa có.
  assert.equal(sang(DOI), homNay.mo ? `${homNay.en}#the-hom-nay` : "/hom-nay#the-hom-nay");
  assert.equal(goiThongBao([], NGAY, "en", DOI).url, homNay.mo ? `${homNay.en}#nhac-hom-nay` : "/hom-nay#nhac-hom-nay");
  // Bảng giả: Hôm nay CHƯA mở → mọi thông báo en trỏ đường bản Việt.
  const DONG = doiTheo(BANG.map((x) => ({ ...x, mo: false })));
  assert.equal(sang(DONG), "/hom-nay#the-hom-nay");
  assert.equal(goiThongBao([{ nhan: "Plan", duong: "/thoi-gian-toi" }], NGAY, "en", DONG).url, "/thoi-gian-toi");
  assert.equal(ghepThongBao({ ...N, moc_lich: ["tuan_cua_toi"], tuan_cua_toi: TUAN_EN }, null, NGAY, null, "en", DONG).url, "/hom-nay#tuan-nay");
  // Không truyền hàm đổi → giữ đường bản Việt; hàm đổi trả đường ngoài site → giữ đường bản Việt.
  assert.equal(ghepThongBao({ ...N, sang_nay: true, ngay_sinh: "12-05" }, { ...SN_EN, moc_lich: [] }, NGAY, null, "en").url, "/hom-nay#the-hom-nay");
  assert.equal(sang(() => "https://x.example/"), "/hom-nay#the-hom-nay");
  assert.equal(sang(() => "//x.example/"), "/hom-nay#the-hom-nay");
  // Trang không có trong bảng (vd đường engine trả lạ) → giữ nguyên.
  assert.equal(goiThongBao([{ nhan: "Plan", duong: "/trang-khong-co-trong-bang" }], NGAY, "en", DOI).url, "/trang-khong-co-trong-bang");
});

test("nơi gọi: cron + gửi thử dùng duongTheo(\"en\", …) thật; Kỳ Môn chỉ hỏi cho nhóm vi; trình duyệt lùi về bản 3 tham số", () => {
  const cron = doc("./cron.ts"), thu = doc("../app/api/push/thu/route.ts"), td = doc("./web-push-trinh-duyet.ts");
  assert.match(cron, /duongTheo\("en", d\)/);
  assert.match(cron, /nhom\.vi\.filter\(\(h\) => h\.nhac\?\.length\)/);   // KM-TZ: nhóm vi, mỗi múi giờ một lời gọi
  assert.match(thu, /duongTheo\("en", "\/hom-nay"\)/);
  assert.match(td, /p_ngon_ngu: nn/);
  assert.match(td, /PGRST202/);
});
