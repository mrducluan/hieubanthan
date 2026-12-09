// Chụp giao diện THẬT của hieuban.com cho lô v32–37 (web + engine chạy trên máy).
//   GOC=http://localhost:3032 node chup-ui.mjs [mã video…]   → ui/<tên>.png + ui/ui.json (kích thước ảnh, vùng cần khoanh, px ảnh)
// Hồ sơ nạp sẵn là NHÂN VẬT MINH HOẠ Hoàng Nam (QUY-TAC-VIDEO.md). Mọi yêu cầu ra ngoài máy bị chặn (không đo lường).
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(new URL("../../web/package.json", import.meta.url))("@playwright/test");
const HS = { v: 1, ho_ten: "Hoàng Nam", ngay: 3, thang: 4, nam: 1989, gio: "15:20", gioi_tinh: "nam", noi_sinh: "da-nang", do_tin_gio: "exact", tao_luc: "2026-12-06T00:00:00.000Z" };
// mỗi video một nhân vật (QUY-TAC-VIDEO.md mục 1): chạy một mã video mỗi lần thì dùng hồ sơ của mã đó
const HS_THEO = {
  v37: { v: 1, ho_ten: "Quốc Huy", ngay: 8, thang: 6, nam: 1994, gio: "10:40", gioi_tinh: "nam", noi_sinh: "hai-phong", do_tin_gio: "exact", tao_luc: "2026-12-08T00:00:00.000Z" },
  v36: { v: 1, ho_ten: "Minh Khoa", ngay: 21, thang: 11, nam: 1997, gio: "08:30", gioi_tinh: "nam", noi_sinh: "tp-ho-chi-minh", do_tin_gio: "exact", tao_luc: "2026-12-08T00:00:00.000Z" },
  v35: { v: 1, ho_ten: "Bảo Ngọc", ngay: 16, thang: 9, nam: 1999, gio: "06:45", gioi_tinh: "nu", noi_sinh: "can-tho", do_tin_gio: "exact", tao_luc: "2026-12-08T00:00:00.000Z" },
};
const TY = 3, GOC = process.env.GOC || "http://localhost:3032";
const chon = process.argv.slice(2);
const UI_TEP = path.join(DIR, "ui", "ui.json");
fs.mkdirSync(path.join(DIR, "ui"), { recursive: true });
const ra = fs.existsSync(UI_TEP) ? JSON.parse(fs.readFileSync(UI_TEP, "utf8")) : {};

const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 400, height: 900 }, deviceScaleFactor: TY, isMobile: true, hasTouch: true, locale: "vi-VN", timezoneId: "Asia/Ho_Chi_Minh", reducedMotion: "reduce" });
await c.route("**/*", r => (/^(http:\/\/(localhost|127\.0\.0\.1)|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort()));
const HS_DUNG = HS_THEO[process.argv[2]] ?? HS;
await c.addInitScript(h => { localStorage.setItem("hbt.hoso.v1", JSON.stringify(h)); localStorage.setItem("hbt.dong_y.v1", "1"); }, HS_DUNG);
const t = await c.newPage();

async function mo(duong) {
  await t.goto(GOC + duong, { waitUntil: "networkidle", timeout: 180000 });
  for (let y = 0; y < 30000; y += 800) { await t.evaluate(yy => window.scrollTo(0, yy), y); await t.waitForTimeout(150); if (y > await t.evaluate(() => document.body.scrollHeight)) break; }
  await t.waitForTimeout(1500);
  await t.addStyleTag({ content: "html,body,*{scroll-behavior:auto!important;animation:none!important;transition:none!important} .fixed,.sticky,[class*=\":sticky\"],[class*=\":fixed\"]{visibility:hidden!important} .fixed *,.sticky *{visibility:hidden!important} nextjs-portal{display:none!important}" });
}
const rect = loc => loc.first().evaluate(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + window.scrollY, w: r.width, h: r.height }; });
// Chụp một ĐOẠN trang theo toạ độ trang (vùng con cùng hệ toạ độ nên không lệch)
async function doan(ten, dau, { cuoi, cao, vung = {}, le = 12, rong = false } = {}) {
  try {
    await dau.first().scrollIntoViewIfNeeded({ timeout: 8000 }); await t.waitForTimeout(700);
    const a = await rect(dau); const e = cuoi ? await rect(cuoi) : a;
    const x = rong ? 0 : Math.max(0, a.x - le), y = a.y - le, w = rong ? 400 : Math.min(400 - x, a.w + 2 * le);
    const h = cao ?? (e.y + e.h - a.y + 2 * le);
    await t.screenshot({ path: path.join(DIR, "ui", `${ten}.png`), fullPage: true, clip: { x, y, width: w, height: h }, animations: "disabled" });
    const o = {};
    for (const [k, loc] of Object.entries(vung)) {
      if (!(await loc.count())) { console.log("  thiếu vùng", ten, k); continue; }
      const r = await rect(loc);
      o[k] = { x: Math.round((r.x - x) * TY), y: Math.round((r.y - y) * TY), w: Math.round(r.w * TY), h: Math.round(r.h * TY) };
    }
    ra[ten] = { w: Math.round(w * TY), h: Math.round(h * TY), vung: o };
    console.log(ten, ra[ten].w, ra[ten].h, Object.keys(o).join(","));
  } catch (e) { console.log("LỖI", ten, e.message.slice(0, 120)); }
}
const chu = s => t.getByText(s, { exact: false }).first();
const can = (v) => !chon.length || chon.includes(v);

// ---------------- v32 · Sao hạn ----------------
if (can("v32")) {
  await mo("/xem-sao-han/2027");
  // bảng hẹp trên điện thoại: cho chữ xuống dòng để thấy đủ 4 cột
  await t.addStyleTag({ content: "table,tr,td,th{white-space:normal!important;min-width:0!important}table{width:100%!important;table-layout:fixed}" });
  const hang = nam => t.locator("tr", { hasText: `${nam} ` }).first();
  await doan("v32-dau", t.locator("h1").first(), { cuoi: chu("Trả lời nhanh").locator("xpath=following::*[1]"), le: 14 });
  await doan("v32-bang", hang(1982), { cuoi: hang(2001), vung: { r89: hang(1989), nam: hang(1989).locator("td").nth(2), r88: hang(1988), r90: hang(1990) }, le: 6 });
  const the = ten => t.locator("h3,h4,strong,b,dt", { hasText: new RegExp(`^\\s*${ten}\\s*$`) }).first().locator('xpath=ancestor::*[self::li or self::article or self::div][1]');
  await doan("v32-thuy", the("Thuỷ Diệu"), { cuoi: the("Thái Dương"), vung: { nghia: chu("lời ăn tiếng nói và chuyện đi lại"), noi: chu("Chuyện quan trọng nói trực tiếp"), soi: chu("Lời nào bạn hứa gần đây") }, le: 10 });
  await doan("v32-han", chu("Tám hạn đi kèm"), { cuoi: chu("Diêm Vương: Tục xưa"), vung: { thien: chu("Thiên Tinh: Tục xưa") }, le: 12 });

  await mo("/thoi-gian-toi");
  await doan("v32-hai-la", chu("Tử vi và Bát tự cùng nhắc đi chậm").locator('xpath=ancestor::*[contains(@class,"rounded")][1]'), { cuoi: chu("góc Tây Bắc trong nhà hợp bạn nhất").locator('xpath=ancestor::*[contains(@class,"rounded")][1]'), vung: { tieu: chu("Tử vi và Bát tự cùng nhắc đi chậm"), nen: chu("giấy tờ, tiền bạc kiểm hai lần") }, le: 10 });
  const KH = () => t.locator("section", { has: t.getByText("bạn định làm gì", { exact: false }) }).first();
  await KH().getByRole("button", { name: "Ký hợp đồng, bàn lương", exact: true }).click(); await t.waitForTimeout(4000);
  const k = KH();
  const thang = m => k.getByRole("button", { name: new RegExp(`^\\s*${m}/2027`) });
  // dải 12 tháng là thanh cuộn ngang: cho xuống dòng để cả 12 ô (đúng các ô của giao diện) hiện trong một khung dọc
  await thang(3).first().evaluate(el => { const ol = el.closest("ol"); Object.assign(ol.style, { flexWrap: "wrap", minWidth: "0", width: "100%", rowGap: "10px" }); Object.assign(ol.parentElement.style, { overflow: "visible" }); });
  await t.waitForTimeout(400);
  await doan("v32-ky", k, {
    vung: {
      chip: k.getByRole("button", { name: "Ký hợp đồng, bàn lương", exact: true }),
      tom: k.getByText("chốt việc lớn trong 12 tháng tới", { exact: false }),
      t2: thang(2), t3: thang(3), t4: thang(4), t5: thang(5), t6: thang(6), t7: thang(7), t9: thang(9), t10: thang(10),
      nen: k.getByText("Nên làm trước", { exact: false }).locator("xpath=.."),
      ranh: k.getByText("không phải lời khuyên pháp lý", { exact: false }),
    }, le: 8,
  });
}

// ---------------- v33 · Tuổi làm nhà ----------------
if (can("v33")) {
  await mo("/xem-tuoi-lam-nha/2027/tuoi-1989");
  await t.addStyleTag({ content: "table,tr,td,th{white-space:normal!important;min-width:0!important}table{width:100%!important;table-layout:fixed}" });
  const hang = nam => t.locator("tr", { hasText: `${nam} ` }).first();
  await doan("v33-dau", t.locator("h1").first(), { cuoi: chu("Năm gần nhất không phạm").locator("xpath=.."), vung: { co_dau: chu("với cưới hỏi, Kim lâu chỉ xét tuổi cô dâu"), tra: chu("Năm gần nhất không phạm") }, le: 14 });
  await doan("v33-tom", chu("Tuổi Kỷ Tỵ (1989) · năm Đinh Mùi (2027)"), { rong: true, cuoi: chu("mượn tuổi"), vung: {
    tuoi: chu("39 tuổi mụ"), kim: t.getByText("Kim lâu Thê", { exact: true }).first(), hoang: chu("Hoang ốc: Lục Hoang Ốc"), tam: chu("Không Tam tai"),
    thuan: chu("Năm thuận gần nhất").locator("xpath=.."), muon: chu("mượn tuổi") }, le: 14 });
  await doan("v33-bang", chu("làm nhà 10 năm tới"), { cuoi: chu("không thuộc ba điều kiêng chính"), vung: { r27: hang(2027), r28: hang(2028) }, le: 10 });
}

// ---------------- v34 · Ngày tốt mở hàng ----------------
if (can("v34")) {
  await mo("/xem-ngay-tot/khai-truong-thang-2-2027");
  const dong = s => t.locator("li", { hasText: s }).first();
  await doan("v34-thang", t.locator("h1").first(), { rong: true, cuoi: chu("Ngày có việc này trong mục Nên"), vung: {
    tra: chu("có 4 ngày tốt cho khai trương"), ds: dong("01/02/2027 (25/12").locator("xpath=.."), d14: dong("14/02/2027 (9/1"), d01: dong("01/02/2027 (25/12") }, le: 12 });
  await mo("/xem-ngay-tot/2027-02-11");
  await doan("v34-m6", chu("Ngày 11/02/2027 có hợp cưới hỏi"), { rong: true, cuoi: chu("Một việc chỉ tính là ngày tốt khi"), vung: {
    kt: chu("Sách ghi kiêng Khai trương.").locator("xpath=..") }, le: 12 });
  await doan("v34-m6dau", t.locator("h1").first(), { rong: true, cuoi: chu("Sách lịch ghi nên"), vung: { tra: chu("khai trương (sách ghi kiêng Khai trương)") }, le: 12 });
  await mo("/xem-ngay-tot/2027-02-14");
  const gio = chu("Giờ hoàng đạo ngày 14/02/2027").locator("xpath=ancestor::*[contains(@class,'rounded')][1]");
  await doan("v34-m9", chu("Chủ nhật · 14/02/2027"), { rong: true, cuoi: chu("Chặt, tỉa cây"), vung: {
    ngay: chu("9 tháng 1 âm lịch"), hd: chu("Ngày Hoàng đạo · Thanh Long"), truc: chu("Khai — mở ra").locator("xpath=.."), tuoi: chu("Tuổi bạn Kỷ Tỵ"),
    mao: gio.getByText("05:00–06:59").locator("xpath=.."), ngo: gio.getByText("11:00–12:59").locator("xpath=..") }, le: 12 });
}

// ---------------- v35 · Năm cá nhân 2027 ----------------
if (can("v35")) {
  await mo("/than-so");
  const the = s => chu(s).locator("xpath=ancestor::*[contains(@class,'rounded')][1]");
  const cs = t.locator("section", { has: t.getByText("Các giai đoạn trong đời bạn") }).first();
  const theS = s => cs.getByText(s, { exact: false }).first().locator("xpath=ancestor::*[contains(@class,'rounded')][1]");
  await doan("v35-dai", cs.getByRole("tab", { name: "Dải đời", exact: true }), { rong: true, cuoi: theS("Giai đoạn sự nghiệp và vật chất"), vung: {
    g3: theS("Giai đoạn nội tâm và chiều sâu"), g1: theS("Giai đoạn sự nghiệp và vật chất"), hien: cs.getByText("27 tuổi", { exact: true }).first() }, le: 12 });
  await t.getByRole("tab", { name: "Năm cá nhân", exact: true }).first().click(); await t.waitForTimeout(1500);
  await doan("v35-nam", the("2026 — Năm gặt hái"), { rong: true, cuoi: the("2028 — Năm khởi đầu"), vung: {
    n26: the("2026 — Năm gặt hái"), n27: the("2027 — Năm hoàn tất"), n27t: chu("Khép chu kỳ, buông bỏ"), n27n: chu("Hoàn tất việc dở").locator("xpath=.."), n28: the("2028 — Năm khởi đầu") }, le: 12 });
  await doan("v35-cach", chu("Năm cá nhân trong thần số học tính như thế nào?"), { rong: true, cuoi: chu("đổi vào ngày 1/1 dương lịch"), vung: {
    cau: chu("Cộng rút gọn ngày sinh"), moc: chu("đổi vào ngày 1/1 dương lịch") }, le: 14 });
}

// ---------------- v36 · Ra mắt nhà người ấy (Khoa 1997 + Trang 2001) ----------------
if (can("v36")) {
  await mo("/tu-vi");
  const sec = t.locator("#hop-tham");
  await sec.scrollIntoViewIfNeeded(); await sec.getByRole("button").first().click(); await t.waitForTimeout(1500);
  await sec.getByRole("button", { name: "Người yêu", exact: true }).click();
  await sec.getByLabel("Ngày sinh người ấy").fill("05"); await sec.getByLabel("Tháng sinh người ấy").fill("03"); await sec.getByLabel("Năm sinh người ấy").fill("2001");
  await t.fill("#ht-gio", "19:15"); await t.selectOption("#ht-gioi-tinh", "nu"); await t.selectOption("#ht-noi-sinh", "ha-noi");
  await sec.getByRole("button", { name: "Xem độ hợp" }).click(); await t.waitForTimeout(8000);
  await t.addStyleTag({ content: "html,body,*{animation:none!important;transition:none!important}" });
  const sx = s => sec.getByText(s, { exact: false }).first();
  const o = s => sx(s).locator("xpath=ancestor::*[contains(@class,'rounded')][1]");
  const dong2 = s => sx(s).locator("xpath=ancestor::*[.//text()[contains(.,'Vì sao nói vậy')]][1]");
  await doan("v36-diem", sx("Người yêu · người ấy sinh năm"), { rong: true, cuoi: o("Lá số Tử vi chạm nhau"), vung: {
    diem: sx("Hợp nếu hiểu nhau").locator("xpath=ancestor::*[.//*[normalize-space()='67']][1]"), muc: sx("Hợp nếu hiểu nhau"),
    menh: dong2("Bản mệnh năm sinh"), cg: dong2("Con giáp"), cn: dong2("Cách nghĩ, cách quyết"), cho: dong2("Chỗ ở, không gian chung") }, le: 12 });
  await doan("v36-va", o("Dễ tranh hướng đi"), { rong: true, cuoi: sx("Ba việc nên làm cùng nhau").locator("xpath=.."), vung: {
    tranh: o("Dễ tranh hướng đi"), meo: sx("lần này theo em"), ba: sx("Ba việc nên làm cùng nhau").locator("xpath=..") }, le: 12 });

  await mo("/hop-doi");
  await t.getByRole("button", { name: "Người yêu", exact: true }).first().click().catch(() => {});
  await t.fill("#ten-kia", "Thu Trang");
  await t.getByLabel("Ngày sinh người ấy").fill("05"); await t.getByLabel("Tháng sinh người ấy").fill("03"); await t.getByLabel("Năm sinh người ấy").fill("2001");
  await t.getByRole("button", { name: "Xem hai người" }).click(); await t.waitForTimeout(6000);
  await t.addStyleTag({ content: "html,body,*{animation:none!important;transition:none!important}" });
  const the2 = s => chu(s).locator("xpath=ancestor::*[contains(@class,'rounded')][1]");
  await doan("v36-so", chu("Hai người, một nhịp yêu"), { rong: true, le: 40, cuoi: chu("Điều Trang nên biết về Khoa").locator("xpath=ancestor::*[contains(@class,'rounded')][1]"), vung: {
    so: chu("Kiến tạo lớn, biến tầm nhìn").locator("xpath=ancestor::*[2]"),
    trang: t.getByText("Sự chắc chắn được yêu qua lời nói", { exact: false }).first(),
    khoa: t.getByText("Sự ổn định, nhất quán và kế hoạch rõ ràng", { exact: false }).first() } });
}

// ---------------- v37 · Kinh Dịch nghỉ việc sau Tết (một lần gieo minh hoạ: máy gieo 08/12/2026 22:23 ra 8-7-7-8-8-9, nhập lại đúng 6 hào) ----------------
if (can("v37")) {
  await mo("/kinh-dich");
  await t.getByLabel("Cách ra quẻ").selectOption({ label: "Tôi gieo đồng xu thật" }); await t.waitForTimeout(800);
  await t.getByLabel("Sáu hào tự gieo").fill("877889");
  await t.getByLabel("Câu hỏi Kinh Dịch").fill("Nhận thưởng Tết xong, tôi có nên nghỉ việc để chuyển sang công ty khác không?");
  await t.getByRole("button", { name: "Chuyển việc, nhận việc mới", exact: true }).click(); await t.waitForTimeout(400);
  await t.getByRole("button", { name: "Gửi câu hỏi" }).click(); await t.waitForTimeout(9000);
  for (let y = 0; y < 30000; y += 800) { await t.evaluate(yy => window.scrollTo(0, yy), y); await t.waitForTimeout(120); }
  await t.addStyleTag({ content: "html,body,*{animation:none!important;transition:none!important}" });
  const o = s => chu(s).locator("xpath=ancestor::*[contains(@class,'rounded')][1]");
  await doan("v37-que", chu("BẠN HỎI"), { rong: true, cuoi: chu("Thăng quẻ 46"), vung: {
    hoi: chu("Nhận thưởng Tết xong, tôi có nên"), que: o("QUẺ CỔ: BẤM TỪNG HÀO"), bien: chu("Thăng quẻ 46").locator("xpath=ancestor::*[.//text()[contains(.,'Thê Tài')]][1]") }, le: 14 });
  await doan("v37-doc", o("Quẻ Cổ — Cân bằng"), { rong: true, cuoi: o("Cách làm cho đúng"), vung: {
    chua: chu("Chưa nên vội"), vap: chu("Không chịu khép lại việc đã hết đà"), nen: chu("Chưa nộp đơn nghỉ khi chưa có việc chắc"), cach: chu("Nhận diện gốc hư hỏng") }, le: 12 });
  await doan("v37-y", chu("Như dọn lại một công ty"), { rong: true, cuoi: chu("Việc đang chuyển dần sang quẻ Thăng"), vung: {
    co: chu("Như dọn lại một công ty"), thang: chu("Việc đang chuyển dần sang quẻ Thăng") }, le: 14 });
  await doan("v37-viec", chu("Việc nên làm để rõ hơn"), { rong: true, cuoi: chu("Điều gì bạn đang né sửa"), vung: {
    v1: chu("Viết ra 3 điều được và 3 điều mất"), v2: chu("Nói chuyện thẳng với sếp hiện tại"), v3: chu("Giữ cửa cũ còn mở"), tuhoi: chu("Điều gì bạn đang né sửa") }, le: 14 });
}

fs.writeFileSync(UI_TEP, JSON.stringify(ra, null, 1));
await b.close();
