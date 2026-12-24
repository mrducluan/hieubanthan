// EN-ALL giai đoạn 1 việc 1 — chữ + cấu trúc KHUNG trang (menu đầu trang, tab dưới, chân trang) cho bản tiếng Anh.
// Một khung cho hai ngôn ngữ: bản Anh dùng ĐÚNG các component khung của bản Việt (ThanhTren, TabDuoi, ThanhMang,
// KhungChanTrang); file này chỉ cấp CHỮ tiếng Anh và lọc chỉ giữ mục có bản Anh đã mở (`banAnh` của lib/duong-en —
// bảng đường dẫn một nguồn). Mở thêm một trang ở bảng là menu / chân trang tự hiện mục đó, không sửa ở đây.
// Chữ menu bản Việt vẫn từ CMS "Menu đầu trang"; chữ bản Anh ở đây cho tới khi CMS có localization (giai đoạn 10).
// Thuần dữ liệu — dùng được ở máy chủ lẫn trình duyệt.
import { banAnh } from "@/lib/duong-en";
import type { MucMenu } from "@/lib/menu-dau-trang";
import type { CotChanTrang } from "@/lib/menu-chan-trang";

/** Chữ tiếng Anh của từng mục menu đầu trang, theo ĐƯỜNG DẪN VIỆT của mục (đường dẫn có "{nam}" giữ nguyên mẫu).
 *  Khoá mục cha có tiền tố "cha:" (cùng đường dẫn với một menu con vd "/hop-doi" vừa là mục cha vừa là menu con).
 *  e2e/en-khung.spec.ts kiểm mọi mục của MENU_DAU_TRANG đều có chữ ở đây — thêm mục menu bản Việt mà quên bản Anh là test đỏ. */
export const TEN_MENU_EN: Readonly<Record<string, { ten: string; ten_di_dong?: string; mo_ta?: string }>> = {
  "cha:/hom-nay": { ten: "Today" },   // MENU-HN: mục cha trỏ thẳng /hom-nay (/en/today)
  "/hom-nay#tuan-thang": { ten: "This week & month", mo_ta: "The seven days ahead, your personal month and year" },
  "/hom-nay#ve-toi": { ten: "About me", mo_ta: "Your four numbers, badges and saved readings" },
  "/than-so": { ten: "Numerology", mo_ta: "Your four core numbers, number map, personal year" },
  "/hom-nay": { ten: "Your day", mo_ta: "Personal day, lunar date and one question to reflect on" },
  "/xem-ngay-tot": { ten: "Auspicious dates", mo_ta: "Lucky hours, what suits the day, find a good date" },
  "/gia-dinh": { ten: "My family", mo_ta: "What each family member should watch this year, whose signs get along" },
  "cha:/hop-doi": { ten: "Compatibility", ten_di_dong: "Match" },
  "/hop-doi": { ten: "Numerology compatibility", mo_ta: "Two Life Path numbers, no score" },
  "/tu-vi#hop-tham": { ten: "Compare two charts", mo_ta: "Where two charts meet and how to meet halfway" },
  "/hop-doi/cap-so": { ten: "Number pairs", mo_ta: "45 pairs: where they click, where they clash" },
  "/quan-ly-nhan-su": { ten: "Team collaboration map", mo_ta: "Five-element team balance and two-way collaboration guide for 1-8 members" },
  "cha:/huyen-hoc": { ten: "Metaphysics" },   // MENU-TS: gồm cả Numerology, Tarot — không còn chỉ phương Đông
  "/tu-vi": { ten: "Zi Wei Dou Shu", mo_ta: "Twelve-palace chart, the next three months" },
  "/bat-tu": { ten: "BaZi", mo_ta: "Four Pillars, Five Elements, Ten Gods" },
  "/kinh-dich": { ten: "I Ching", mo_ta: "Toss three coins, hexagram of the day, line texts" },
  "/phong-thuy": { ten: "Feng Shui", mo_ta: "Compass reading, home check, room layout" },
  "/nhan-tuong": { ten: "Face reading", mo_ta: "A guided look in the mirror, eight-chapter reading, no photo needed" },
  "/tarot": { ten: "Tarot", mo_ta: "Shuffle, draw, seven spreads, 78 sourced cards" },
  "/ky-mon": { ten: "Qi Men Dun Jia", mo_ta: "Which direction favors this hour, and for what" },
  "/chiem-tinh": { ten: "Western astrology", mo_ta: "Birth chart wheel, live transits, composite chart and East-West bridge" },
  "/co-van": { ten: "Ask about a decision", mo_ta: "Opening a shop, buying a home, changing jobs: which month fits, what to prepare" },
  "/co-van-kinh-doanh": { ten: "Business advisor", mo_ta: "Opening a cafe, pooling capital, choosing premises: ask a decision, draft partner notes" },
  "/xem-tuoi-lam-nha": { ten: "Building and wedding years", mo_ta: "Vietnamese customs: Kim Lau, Hoang Oc, Tam Tai" },
  "/tu-vi/sao-o-cung": { ten: "Stars in each palace", mo_ta: "14 main stars across 12 palaces" },
  "/bat-tu/menh-theo-nam": { ten: "Element by birth year", mo_ta: "Stem and branch, Na Yin, colors, 1950–2027" },
  "/phong-thuy/huong-hop-tuoi": { ten: "Best directions by birth year", mo_ta: "Your four good and four weaker directions" },
  "/phong-thuy/dau-hieu": { ten: "Signs in the home", mo_ta: "23 things to check: doors, kitchen, bathroom, stairs" },
  "cha:/nam/{nam}": { ten: "Year {nam}" },
  "/thoi-gian-toi": { ten: "Your year ahead", mo_ta: "The next 3 and 12 months from your birth date" },
  "/nam/{nam}": { ten: "{nam}: animal and element", mo_ta: "Lunar New Year, Tam Tai, your zodiac year" },
  "/nam/{nam}#theo-tuoi": { ten: "{nam} by birth year", mo_ta: "Each birth year, for men and women" },
  "/xem-sao-han/{nam}": { ten: "Yearly star {nam}", mo_ta: "A Vietnamese custom: the star of the year by age" },
  "/xem-tuoi-lam-nha/{nam}": { ten: "Building a house in {nam}", mo_ta: "Vietnamese customs by birth year" },
  "/nam/{nam}/cuoi-hoi": { ten: "Wedding in {nam}", mo_ta: "Kim Lau by the bride's age" },
  "/nam/{nam}/sinh-con": { ten: "Having a baby in {nam}", mo_ta: "Parents' and child's birth years" },
  "/tuoi-xong-dat/{nam}": { ten: "First-footer for Tet {nam}", mo_ta: "A Vietnamese New Year custom" },
  "/phong-thuy/huong-xau-nam/{nam}": { ten: "Afflicted directions {nam}", mo_ta: "Tai Sui, Three Killings, Five Yellow" },
  "/lich-am/{nam}": { ten: "Lunar calendar {nam}", mo_ta: "New Year, leap month, new and full moons" },
  "/doi-lich-am-duong": { ten: "Lunar–solar converter", mo_ta: "Convert dates both ways" },
  "/nam": { ten: "Other years", mo_ta: "The current lunar year and the next" },
  "cha:/blog": { ten: "Blog" },
  "cha:/tai-khoan": { ten: "Account" },
  "/nap-sao": { ten: "Stars", mo_ta: "Your Stars balance" },
};

/** Menu con chỉ có ở bản Việt: nhịp "Về tôi" chưa có ở /en/today (HN-GOP — bản Anh hai nhịp). */
const BO_EN: ReadonlySet<string> = new Set(["/hom-nay#ve-toi"]);

/** Khoá mẫu của một mục (trước khi thay năm): giữ nguyên đường dẫn. */
const tenMuc = (khoa: string) => TEN_MENU_EN[khoa];

/** Menu đầu trang bản Anh từ menu MẪU bản Việt (MENU_DAU_TRANG, chưa thay "{nam}"): chỉ giữ mục có bản Anh đã mở,
 *  đường dẫn đổi sang URL Anh, chữ từ TEN_MENU_EN. `nam` = năm đang mời xem (như `thayNamMenu` bản Việt): "{nam}" trong
 *  chữ và đường dẫn thay bằng năm; chưa biết năm (khung chờ) → bỏ "{nam}" như `boNamMenu` — không bao giờ lộ "{nam}".
 *  Mục cha mà trang của chính nó chưa mở: còn đúng một menu con đã mở → đưa menu con đó lên làm mục trên cùng (không
 *  bảng thả xuống một dòng); nhiều hơn → mục cha trỏ tới menu con đầu; không còn gì → bỏ mục cha. */
export function menuEn(mau: readonly MucMenu[], nam: number | null = null): MucMenu[] {
  const duong = (x: string | null) => (x === null ? null : nam ? x.replaceAll("{nam}", String(nam)) : x.replace(/\/\{nam\}$/, ""));
  const chu = (x: string) => (nam ? x.replaceAll("{nam}", String(nam)) : x.replaceAll(" {nam}", "").replaceAll("{nam}", "").trim());
  const ra: MucMenu[] = [];
  for (const m of mau) {
    const con = m.con.flatMap((c) => {
      if (BO_EN.has(c.href)) return [];
      const href = duong(banAnh(c.href));
      const t = tenMuc(c.href);
      return href && t && !href.includes("{nam}") ? [{ href, ten: chu(t.ten), ...(t.mo_ta ? { mo_ta: chu(t.mo_ta) } : {}) }] : [];
    });
    const hrefCha = duong(banAnh(m.href));
    const tCha = tenMuc(`cha:${m.href}`);
    if (hrefCha && tCha && !hrefCha.includes("{nam}")) { ra.push({ ...m, href: hrefCha, ten: chu(tCha.ten), ...(tCha.ten_di_dong ? { ten_di_dong: chu(tCha.ten_di_dong) } : {}), con }); continue; }
    if (con.length === 1) { ra.push({ ...m, href: con[0]!.href, ten: con[0]!.ten, con: [] }); continue; }
    if (con.length > 1 && tCha) ra.push({ ...m, href: con[0]!.href, ten: chu(tCha.ten), ...(tCha.ten_di_dong ? { ten_di_dong: chu(tCha.ten_di_dong) } : {}), con });
  }
  // Trùng đường dẫn mục trên cùng (hai mục cha cùng rút về một trang) → giữ mục đầu.
  return ra.filter((m, i) => ra.findIndex((x) => x.href === m.href) === i);
}

/** Tab dưới điện thoại bản Anh: bản Việt có 5 tab (tab thứ 5 = Tài khoản — chưa mở bản Anh) → bản Anh chỉ còn 4, thanh thưa
 *  như có ô trống. Bù bằng các trang mạnh nhất ở thị trường nói tiếng Anh đã mở bản Anh (Tarot, rồi Numerology) cho đủ 5 tab.
 *  Chỉ thêm vào TAB DƯỚI (menu đầu trang máy tính giữ nguyên — các trang ấy đã nằm trong "Metaphysics"). */
const TAB_BU_EN: readonly { vi: string; ten: string; bieu_tuong: MucMenu["bieu_tuong"] }[] = [
  { vi: "/tarot", ten: "Tarot", bieu_tuong: "sao" },
  { vi: "/than-so", ten: "Numbers", bieu_tuong: "sach" },
];
export function tabDuoiEn(menu: readonly MucMenu[]): MucMenu[] {
  const ra = [...menu];
  const soTab = () => ra.filter((m) => m.di_dong).length;
  for (const t of TAB_BU_EN) {
    if (soTab() >= 5) break;
    const href = banAnh(t.vi);
    if (!href || ra.some((m) => m.href === href)) continue;
    // Chèn TRƯỚC tab "Metaphysics": trang ấy cũng là menu con của Metaphysics — `mucDangO` hoà độ dài thì lấy mục đứng trước,
    // nên đứng trước mới sáng đúng tab Tarot khi đang ở /en/tarot.
    const iNam = ra.findIndex((m) => m.di_dong && m.bieu_tuong === "la_ban");
    const muc: MucMenu = { href, ten: t.ten, bieu_tuong: t.bieu_tuong, di_dong: true, con: [] };
    if (iNam >= 0) ra.splice(iNam, 0, muc); else ra.push(muc);
  }
  return ra;
}

/** Chân trang bản Anh (LANG-1): CÙNG bốn cột theo cụm từ khoá như bản Việt (FOOTER-2: lib/menu-chan-trang.ts) — Metaphysics
 *  (trang trụ) · Calendar & age · Knowledge · About & legal. Mỗi dòng là ĐƯỜNG DẪN VIỆT + chữ Anh theo cách người ta tìm
 *  bằng tiếng Anh; chỉ hiện dòng có bản Anh đã mở, cột trống bị bỏ. Liệt kê sẵn cả trang chưa mở (Kỳ Môn, About, Contact,
 *  Blog…) — mở ở bảng đường dẫn là tự hiện. e2e/en-khung.spec.ts: mọi trang trụ / dòng của chân trang Việt có bản Anh đã mở
 *  đều phải có mặt ở đây. */
const COT_EN: readonly CotChanTrang[] = [
  { ten: "Metaphysics", ds: [
    ["/than-so", "Numerology"], ["/tu-vi", "Zi Wei Dou Shu chart"], ["/bat-tu", "BaZi (Four Pillars)"], ["/kinh-dich", "I Ching reading"],
    ["/phong-thuy", "Feng Shui for your home"], ["/nhan-tuong", "Face reading"], ["/tarot", "Tarot reading"], ["/ky-mon", "Qi Men Dun Jia"],
    ["/chiem-tinh", "Western astrology"], ["/hop-doi", "Compatibility"], ["/co-van", "Decision advisor"], ["/co-van-kinh-doanh", "Business advisor"],
    ["/huyen-hoc", "All traditions"],
  ] },
  { ten: "Calendar & age", ds: [
    ["/hom-nay", "Your day"], ["/thoi-gian-toi", "Your year ahead"],
    ["/xem-ngay-tot", "Auspicious dates"], ["/lich-am", "Lunar calendar by year"], ["/doi-lich-am-duong", "Lunar–solar converter"], ["/nam", "This year: animal and element"],
    ["/bat-tu/menh-theo-nam", "Element by birth year"], ["/xem-tuoi-lam-nha", "House-building and wedding years"], ["/tuoi-xong-dat", "First-footer for Tet"],
    ["/xem-sao-han", "Yearly star by age"], ["/phong-thuy/huong-hop-tuoi", "Best directions by birth year"], ["/phong-thuy/huong-xau-nam", "Afflicted directions by year"],
  ] },
  { ten: "Knowledge", ds: [
    ["/than-so/y-nghia-so", "Life Path numbers"], ["/tu-vi/chinh-tinh", "The 14 main stars"], ["/bat-tu/thap-than", "The Ten Gods"], ["/kinh-dich/que", "The 64 hexagrams"],
    ["/phong-thuy/dau-hieu", "Feng Shui signs in the home"], ["/nhan-tuong/bo-vi", "Areas of the face"], ["/tarot/la-bai", "The 78 tarot cards"],
    ["/chiem-tinh/cung-hoang-dao", "The 12 zodiac signs"], ["/hop-doi/cap-so", "Number pairs"],
    ["/tu-dien", "Glossary"], ["/kien-thuc", "Library"], ["/blog", "Blog"],
  ] },
  { ten: "About & legal", ds: [
    ["/gioi-thieu", "About and method"], ["/tac-gia", "Editorial team"], ["/lien-he", "Contact"],
    ["/sinh-o-nuoc-ngoai", "Born outside Vietnam"],
    ["/chinh-sach-rieng-tu", "Privacy policy"], ["/dieu-khoan", "Terms of use"], ["/mien-tru-trach-nhiem", "Disclaimer"],
  ] },
];
/** Đường dẫn Việt của mọi dòng chân trang bản Anh (test đối chiếu với chân trang bản Việt). */
// Hàm (không phải hằng tính sẵn): lời gọi ở cấp module làm bundle trình duyệt không loại được bảng COT_EN (đo +~1 KB nén).
export const duongChanTrangEn = (): string[] => COT_EN.flatMap((c) => c.ds.map(([vi]) => vi));

export function cotChanTrangEn(): CotChanTrang[] {
  return COT_EN.map((c) => ({ ten: c.ten, ds: c.ds.flatMap(([vi, ten]) => { const en = banAnh(vi); return en ? [[en, ten] as const] : []; }) }))
    .filter((c) => c.ds.length);
}

/** Chữ cố định của khung (thanh trên, menu điện thoại, chân trang, hộp cookie). Bản Việt giữ ĐÚNG chữ cũ từng ký tự
 *  (chụp HTML trang Việt trước / sau — scripts/chup-html.mjs — bắt mọi lệch). */
export const CHU_KHUNG = {
  vi: {
    ten_site: "Hiểu Bản Thân", ve_trang_chu: "Hiểu Bản Thân — trang chủ", dieu_huong: "Điều hướng chính", mo_menu: "Mở menu",
    mo_menu_con: (ten: string) => `Mở menu ${ten}`, menu: "Menu", menu_day_du: "Menu đầy đủ", cac_muc: (ten: string) => `Các mục ${ten}`,
    trang: " trang", lien_ket_cuoi: "Liên kết cuối trang", mang_xa_hoi: "Mạng xã hội", tren: (ten: string) => `Hiểu Bản Thân trên ${ten}`,
    ma_so: "Mã số", bo_cong_thuong: "ĐÃ THÔNG BÁO BỘ CÔNG THƯƠNG", ban_quyen: (nam: number) => `© ${nam} Hiểu Bản Thân (hieuban.com). Bảo lưu mọi quyền.`,
    tuy_chon_cookie: "Tuỳ chọn cookie", doi_ngon_ngu: "",
    cookie_hoi: "Đồng ý cookie đo lường",
    cookie_loi: "Cho phép chúng tôi dùng Google Analytics (cookie đo lường) để biết trang nào hữu ích? Không gửi họ tên, ngày giờ sinh; không quảng cáo. Bạn đổi ý bất cứ lúc nào ở chân trang.",
    cookie_chi_tiet: "Chi tiết", cookie_tu_choi: "Từ chối", cookie_dong_y: "Đồng ý",
    // UI-V2: nút đổi chủ đề + thanh bên trái (máy tính).
    sang_nen_sang: "Chuyển sang nền sáng", sang_nen_toi: "Chuyển sang nền tối",
    menu_ngon_ngu: "Ngôn ngữ", menu_giao_dien: "Giao diện",
    tb_nhan: "Chuyển nhanh giữa các trang", tb_tieu_de: "Đi nhanh", tb_mo_rong: "Mở rộng thanh bên", tb_thu_gon: "Thu gọn thanh bên",
    tb_mo_nhom: (ten: string) => `Mở nhóm ${ten}`,
    vi_ten: "Ví Sao", vi_so_du: (n: number) => `${n} Sao`, vi_mien_phi: "Luận giải đang miễn phí — chưa cần nạp Sao.",
    vi_nap: "Nạp Sao", vi_xem: "Xem ví và lịch sử",
  },
  en: {
    ten_site: "Hieuban", ve_trang_chu: "Hieuban — home", dieu_huong: "Main navigation", mo_menu: "Open menu",
    mo_menu_con: (ten: string) => `Open the ${ten} menu`, menu: "Menu", menu_day_du: "Full menu", cac_muc: (ten: string) => `${ten} sections`,
    trang: " pages", lien_ket_cuoi: "Footer links", mang_xa_hoi: "Social media", tren: (ten: string) => `Hieuban on ${ten}`,
    ma_so: "Registration no.", bo_cong_thuong: "REGISTERED WITH VIETNAM'S MINISTRY OF INDUSTRY AND TRADE",
    ban_quyen: (nam: number) => `© ${nam} Hieuban (hieuban.com). All rights reserved.`,
    tuy_chon_cookie: "Cookie settings", doi_ngon_ngu: "Tiếng Việt",
    cookie_hoi: "Consent to analytics cookies",
    cookie_loi: "May we use Google Analytics (analytics cookies) to learn which pages help? We never send your name or birth date, and we show no ads. You can change your mind at any time from the footer.",
    cookie_chi_tiet: "Details", cookie_tu_choi: "Decline", cookie_dong_y: "Accept",
    sang_nen_sang: "Switch to light mode", sang_nen_toi: "Switch to dark mode",
    menu_ngon_ngu: "Language", menu_giao_dien: "Appearance",
    tb_nhan: "Quick navigation", tb_tieu_de: "Jump to", tb_mo_rong: "Expand sidebar", tb_thu_gon: "Collapse sidebar",
    tb_mo_nhom: (ten: string) => `Open ${ten}`,
    vi_ten: "Star wallet", vi_so_du: (n: number) => `${n} Stars`, vi_mien_phi: "Readings are free right now.",
    vi_nap: "Top up", vi_xem: "Wallet & history",
  },
} as const;

/** Chữ chân trang bản Anh (bản Việt: lib/menu-chan-trang.ts + CMS "Điều hướng chân trang"). */
export const GIOI_THIEU_CHAN_TRANG_EN = "Numerology, tarot and the Chinese metaphysical traditions in one profile. Transparent calculations and named sources — for reflection, not for verdicts.";
export const CAM_KET_CHAN_TRANG_EN = [
  { chu: "Your profile stays on your device by default", bieu_tuong: "khien" },
  { chu: "Charts are calculated on our own system; your name and birth date are never passed to third parties", bieu_tuong: "may_chu" },
  { chu: "We do not sell data and we do not run targeted ads", bieu_tuong: "lap_lanh" },
] as const;
export const MIEN_TRU_CHAN_TRANG_EN = "Written from classical texts and named reference books, for reflection and self-understanding — not a prediction. Nothing here replaces professional medical, psychological, legal or financial advice. Prepared by the Hieuban editorial team; editor-in-chief Duc Luan.";
