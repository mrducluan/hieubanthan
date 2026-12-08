// EN-ALL GĐ 9 — Chữ song ngữ cho 13 trang nhận thẻ (/the/**), trang nhận quà (/qua/[ma]), các component chia sẻ
// (`components/chia-se/**`), và các route ảnh OG (`/og/**`). `mac_dinh` = nguyên văn bản Việt; `en` = tiếng Anh Mỹ (US English).
import type { BangChu } from "@/lib/chu-trang";
import type { MaHuyHieu } from "@/lib/huy-hieu";
import type { Kenh } from "@/lib/kenh-chia-se";
import type { DuLieuThe, LoaiThe, LoiNhan } from "@/lib/loi-nhan-chia-se";
import type { MangLuanGiai } from "@/lib/luan-giai-mang";
import type { NoiDungMaBanDo } from "@/lib/ma-moi";
import type { ManhBanDo } from "@/lib/the-ban-do";
import type { MangThe, TheGon } from "@/lib/the-hoi";
import type { KhoiTrucQuan } from "@/components/hoi/TrucQuan";

const CS = "Hộp chia sẻ";
const THE = "Trang nhận thẻ";
const QUA = "Trang nhận quà";

export const CHU_THE_CHIA_SE = {
  // ---------------------------------------------------------------- Hộp chia sẻ (HopChiaSe / GuiLink / KhungTaoThe)
  "cs.xem_truoc_alt": { nhom: CS, nhan: "Alt ảnh xem trước", mac_dinh: "Ảnh bạn bè sẽ thấy khi nhận link", en: "Preview image your friends will see" },
  "cs.xem_truoc_cap": { nhom: CS, nhan: "Chú thích ảnh xem trước", mac_dinh: "Bạn bè sẽ thấy ảnh này khi nhận link — không có ngày sinh của bạn.", en: "Friends will see this preview — never your birth date." },
  "cs.nhan_giu": { nhom: CS, nhan: "Nhắc nhấn giữ trên điện thoại", mac_dinh: " Nhấn giữ ảnh để lưu.", en: " Press and hold the image to save." },
  "cs.loi_nhan_td": { nhom: CS, nhan: "Nhãn lời nhắn", mac_dinh: "Lời nhắn gửi kèm", en: "Message to include" },
  "cs.thu_gon": { nhom: CS, nhan: "Thu gọn", mac_dinh: "Thu gọn", en: "Hide" },
  "cs.doi_loi": { nhom: CS, nhan: "Đổi lời ({so})", mac_dinh: "Đổi lời ({so})", en: "Other captions ({so})" },
  "cs.sua": { nhom: CS, nhan: "Sửa", mac_dinh: "Sửa", en: "Edit" },
  "cs.o_loi_aria": { nhom: CS, nhan: "Aria ô lời nhắn", mac_dinh: "Lời nhắn của bạn", en: "Your message" },
  "cs.chon_loi_aria": { nhom: CS, nhan: "Aria chọn lời", mac_dinh: "Chọn lời nhắn", en: "Choose a message" },
  "cs.loi_share_fallback": { nhom: CS, nhan: "Fallback share", mac_dinh: "Máy chưa mở được hộp chia sẻ — đã chép lời nhắn và link, bạn dán vào ứng dụng muốn gửi.", en: "Could not open the share menu — copied your message and link so you can paste it anywhere." },
  "cs.chep_zalo": { nhom: CS, nhan: "Chép cho Zalo", mac_dinh: "Đã chép lời nhắn và link — mở Zalo rồi dán vào cuộc trò chuyện.", en: "Copied message and link — paste it into your chat." },
  "cs.da_chep_full": { nhom: CS, nhan: "Đã chép lời nhắn + link", mac_dinh: "Đã chép lời nhắn và link.", en: "Message and link copied." },
  "cs.link_aria": { nhom: CS, nhan: "Aria ô link", mac_dinh: "Link chia sẻ", en: "Share link" },
  "cs.da_chep": { nhom: CS, nhan: "Đã chép", mac_dinh: "Đã chép", en: "Copied" },
  "cs.chep_link": { nhom: CS, nhan: "Chép link", mac_dinh: "Chép link", en: "Copy link" },
  "cs.chep": { nhom: CS, nhan: "Chép", mac_dinh: "Chép", en: "Copy" },
  "cs.dang_chuan_bi": { nhom: CS, nhan: "Đang chuẩn bị thẻ", mac_dinh: "Đang chuẩn bị thẻ…", en: "Preparing your card…" },
  "cs.chep_tay_url": { nhom: CS, nhan: "Chép tay có URL", mac_dinh: "Máy chưa cho chép tự động — bạn chép link dưới đây nhé:", en: "Automatic copy was blocked — copy the link below:" },
  "cs.chep_tay_ko": { nhom: CS, nhan: "Chép tay không URL", mac_dinh: "Máy chưa cho chép tự động — bấm vào ô link rồi chép nhé.", en: "Automatic copy was blocked — tap the link field to copy." },
  "cs.chep_tay_tu": { nhom: CS, nhan: "Nhắc nhấn giữ chép", mac_dinh: "Link đã được chọn sẵn — nhấn giữ vào ô rồi chọn “Sao chép”.", en: "The link is selected — press and hold the field, then choose “Copy”." },
  "cs.ten_ph": { nhom: CS, nhan: "Placeholder tên", mac_dinh: "Bạn", en: "You" },
  "cs.cap_nhat_ten": { nhom: CS, nhan: "Nút cập nhật tên", mac_dinh: "Cập nhật tên", en: "Update name" },
  "cs.dang_tao_the": { nhom: CS, nhan: "Đang tạo thẻ", mac_dinh: "Đang tạo thẻ…", en: "Creating card…" },
  "cs.loi_tao_the": { nhom: CS, nhan: "Lỗi tạo thẻ", mac_dinh: "Chưa tạo được thẻ.", en: "Could not create the card." },

  // ---------------------------------------------------------------- Trang nhận thẻ chung
  "the.het_han_td": { nhom: THE, nhan: "Tiêu đề thẻ hết hạn", mac_dinh: "Thẻ không còn hiệu lực", en: "This card has expired" },
  "the.het_han_mo": { nhom: THE, nhan: "Mô tả thẻ hết hạn", mac_dinh: "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu.", en: "This link may have expired (after 90 days) or was copied incompletely." },
  "the.duoi_30s": { nhom: THE, nhan: "Dòng 30 giây", mac_dinh: "Chưa đầy 30 giây · không cần tài khoản", en: "Under 30 seconds · no account needed" },
  "the.khong_tk": { nhom: THE, nhan: "Không cần tài khoản", mac_dinh: "Không cần tài khoản · ngày sinh của bạn chỉ dùng để tính", en: "No account needed · your birth date is used only to calculate" },

  // ---------------------------------------------------------------- Trang nhận quà (/qua/[ma])
  "qua.meta_td": { nhom: QUA, nhan: "Meta title quà", mac_dinh: "Một chương được tặng", en: "A gifted reading chapter" },
  "qua.meta_mo": { nhom: QUA, nhan: "Meta desc quà", mac_dinh: "Một người bạn tặng bạn một chương luận giải — đọc trong báo cáo của chính bạn.", en: "A friend gifted you a reading chapter — personalized for your own chart." },
  "qua.loi_nhan": { nhom: QUA, nhan: "Lỗi nhận quà", mac_dinh: "Chưa nhận được quà, thử lại sau ít phút.", en: "Could not claim this gift right now. Please try again in a few minutes." },
  "qua.ghi_chu": { nhom: QUA, nhan: "Ghi chú đáy", mac_dinh: "Quà là nội dung đọc thêm, không phải Sao. Sao không đổi ra tiền và không chuyển cho người khác được.", en: "Gifts unlock a reading chapter, not Stars. Stars have no cash value and cannot be transferred." },
  "qua.xem_cua_ban": { nhom: QUA, nhan: "Nút xem báo cáo ({ten})", mac_dinh: "Xem {ten} của bạn", en: "Open your {ten}" },
  "qua.xem_so_mp": { nhom: QUA, nhan: "Nút xem số miễn phí", mac_dinh: "Xem con số của bạn — miễn phí", en: "See your numbers — free" },
  "qua.cong_cu_khac": { nhom: QUA, nhan: "Nút công cụ khác", mac_dinh: "Các công cụ miễn phí khác", en: "More free tools" },
  "qua.chua_mo_td": { nhom: QUA, nhan: "Chưa mở được", mac_dinh: "Chưa mở được món quà", en: "Could not open this gift" },
  "qua.sai_link_td": { nhom: QUA, nhan: "Link không đúng", mac_dinh: "Link quà không đúng", en: "Invalid gift link" },
  "qua.ban_mo": { nhom: QUA, nhan: "Hệ thống bận", mac_dinh: "Hệ thống đang bận một chút — bạn thử mở lại link sau ít phút nhé.", en: "Our server is busy right now — please reopen this link in a few minutes." },
  "qua.thieu_mo": { nhom: QUA, nhan: "Link chép thiếu", mac_dinh: "Link có thể bị chép thiếu. Bạn vẫn dùng được các công cụ miễn phí.", en: "The link may be incomplete. You can still try all our free tools." },
  "qua.dang_mo": { nhom: QUA, nhan: "Đang mở quà", mac_dinh: "Đang mở món quà…", en: "Opening your gift…" },
  "qua.da_mo_td": { nhom: QUA, nhan: "Quà đã được mở", mac_dinh: "Món quà này đã được mở", en: "This gift is no longer available" },
  "qua.da_mo_co": { nhom: QUA, nhan: "Quà đã nhận/hết hạn", mac_dinh: "Link quà đã có người nhận hoặc đã quá 7 ngày. Không sao — phần cốt lõi luôn miễn phí, bạn xem ngay được.", en: "This gift link was already claimed or passed its 7-day window. No worries — core readings are always free." },
  "qua.da_mo_ko": { nhom: QUA, nhan: "Không tìm thấy quà", mac_dinh: "Không tìm thấy món quà mang link này. Bạn vẫn dùng được các công cụ miễn phí.", en: "We couldn't find a gift at this link. You can still use all our free tools." },
  "qua.eyebrow": { nhom: QUA, nhan: "Nhãn quà", mac_dinh: "Quà từ một người bạn", en: "A gift from a friend" },
  "qua.h1": { nhom: QUA, nhan: "Tiêu đề quà ({ten})", mac_dinh: "Một người bạn tặng bạn một chương {ten}", en: "A friend gifted you a chapter of {ten}" },
  "qua.mo_1": { nhom: QUA, nhan: "Mô tả 1 ({ten})", mac_dinh: "Chương được tặng nằm trong {ten} của ", en: "This gifted chapter unlocks inside " },
  "qua.mo_bold": { nhom: QUA, nhan: "Mô tả đậm", mac_dinh: "chính bạn", en: "your own" },
  "qua.mo_2": { nhom: QUA, nhan: "Mô tả 2", mac_dinh: " — viết từ ngày giờ sinh của bạn, không phải của người gửi. Bạn đọc được trong 30 ngày kể từ lúc nhận.", en: " {ten} — generated from your birth details, not the sender's. Available to read for 30 days after claiming." },
  "qua.nhan_truoc": { nhom: QUA, nhan: "Hạn nhận ({ngay})", mac_dinh: "Nhận trước ngày {ngay}.", en: "Claim by {ngay}." },
  "qua.da_co": { nhom: QUA, nhan: "Đã có quà mảng này", mac_dinh: "Bạn đã nhận một chương tặng cho mảng này rồi — chương đó vẫn nằm trong báo cáo của bạn. Link này để dành cho người khác nhé.", en: "You already have a gifted chapter for this tool in your reading. Feel free to pass this link along to someone else." },
  "qua.dn_de_nhan": { nhom: QUA, nhan: "Nút đăng nhập nhận quà", mac_dinh: "Đăng nhập để nhận quà", en: "Sign in to claim gift" },
  "qua.dn_ghi_chu": { nhom: QUA, nhan: "Ghi chú đăng nhập", mac_dinh: "Đăng nhập (Google, Zalo…), xong sẽ quay lại đúng trang này.", en: "Sign in with Google or email — you'll return straight to this page." },
  "qua.can_hs_1": { nhom: QUA, nhan: "Cần lưu hồ sơ vế 1", mac_dinh: "Để mở chương trong báo cáo của chính bạn, tài khoản cần có hồ sơ ngày sinh của bạn. Nhập (hoặc mở) hồ sơ, bấm ", en: "To unlock this chapter in your own reading, your account needs your birth profile. Open your account, click " },
  "qua.can_hs_bold": { nhom: QUA, nhan: "Lưu vào tài khoản", mac_dinh: "Lưu vào tài khoản", en: "Save to account" },
  "qua.can_hs_2": { nhom: QUA, nhan: "Cần lưu hồ sơ vế 2", mac_dinh: ", rồi mở lại link quà này.", en: ", then reopen this gift link." },
  "qua.luu_hs_nut": { nhom: QUA, nhan: "Nút lưu hồ sơ", mac_dinh: "Lưu hồ sơ vào tài khoản", en: "Save profile to account" },
  "qua.dang_nhan": { nhom: QUA, nhan: "Đang nhận…", mac_dinh: "Đang nhận…", en: "Claiming…" },
  "qua.nhan_nut": { nhom: QUA, nhan: "Nút nhận quà", mac_dinh: "Nhận quà", en: "Claim gift" },
} as const satisfies BangChu;

export const NHAN_KENH_EN: Record<Kenh, string> = {
  zalo: "Zalo",
  messenger: "Messenger",
  facebook: "Facebook",
  anh: "Share image",
  chep: "Copy message + link",
  luu_anh: "Save image",
  khac: "More apps",
};

export const TEN_BAO_CAO_EN: Record<MangLuanGiai, string> = {
  tuvi: "Zi Wei Dou Shu reading",
  battu: "BaZi reading",
  thanso: "Numerology Map",
};

export const LOI_KET_QUA_QUA_EN: Record<string, string> = {
  tu_tang: "You created this gift — share this link with a friend.",
  da_dung: "This gift has already been claimed.",
  het_han: "This gift link has expired (gifts stay active for 7 days).",
  khong_hop_le: "Invalid gift link — it may have been copied incompletely.",
};

export const TEN_SO_EN = ["Life Path", "Expression", "Soul Urge", "Personality"] as const;

export const TEN_QUAN_HE_HAI_EN: Record<string, string> = {
  nguoi_yeu: "Partner",
  vo_chong: "Spouse",
  ban_be: "Friend",
  dong_nghiep: "Coworker",
  doi_tac: "Business partner",
  sep: "Manager",
  cha_me_con: "Parent & child",
  gia_dinh: "Family",
};

export const NGUOI_KIA_HAI_EN: Record<string, string> = {
  nguoi_yeu: "Partner",
  vo_chong: "Spouse",
  ban_be: "Friend",
  dong_nghiep: "Coworker",
  doi_tac: "Business partner",
};

export const tenHaiEn = (a: string, quanHe?: string) =>
  [a.trim() || "You", (quanHe && NGUOI_KIA_HAI_EN[quanHe]) || "Someone special"] as const;

export const NHAN_MUC_HAI_EN: Record<string, string> = {
  de_hoa_hop: "Natural harmony",
  hop_neu_hieu: "Strong with understanding",
  can_dung_hoa_nhieu: "Needs steady compromise",
  nhieu_khac_biet: "Different rhythms — talk openly",
};

export const TEN_TIEU_CHI_HAI_EN: Record<string, string> = {
  menh: "Core element",
  can: "Mindset",
  chi: "Zodiac branch",
  cung_phi: "Shared space",
  tu_vi: "Zi Wei chart",
};

export const HUONG_EN: Record<string, string> = {
  "Bắc": "North",
  "Đông Bắc": "Northeast",
  "Đông": "East",
  "Đông Nam": "Southeast",
  "Nam": "South",
  "Tây Nam": "Southwest",
  "Tây": "West",
  "Tây Bắc": "Northwest",
  "Trung cung": "Center",
};

export const huongEn = (h: string) => HUONG_EN[h] ?? h;

export const TEN_PHONG_THE_EN: Record<string, string> = {
  cua_chinh: "Front door",
  phong_ngu_chinh: "Bedroom",
  bep: "Kitchen",
  ve_sinh: "Bathroom",
  ban_tho: "Altar",
  phong_lam_viec: "Desk / office",
};

export const TEN_LOAI_NHA_THE_EN: Record<string, string> = {
  nha_pho: "townhouse",
  can_ho: "apartment",
  biet_thu: "villa",
  nha_cap4: "single-story home",
  khac: "home",
};

export const NHAN_MUC_THE_EN: Record<string, string> = {
  thuan: "Favorable",
  can_bang: "Balanced",
  can_chu_dong: "Needs attention",
};

export const TEN_KHU_THE_EN: Record<string, string> = {
  thu_ngan: "Cashier / register",
  giam_doc: "Owner's desk",
  phong_hop: "Client table",
  khu_tinh: "Keep quiet this year",
};

export const TEN_LOAI_HINH_THE_EN: Record<string, string> = {
  van_phong: "Office",
  cua_hang: "Storefront",
  quan_ca_phe: "Cafe",
  xuong_kho: "Workshop / warehouse",
};

export const tenCuaHangTheEn = (t: string) => (t.trim() ? t.trim() : "Storefront layout");
export const tenNhaTheEn = (t: string) => (t.trim() ? `${t.trim()}'s home` : "Your home");
export const tenTheQueEn = (t: string) => (t.trim() ? `${t.trim()}'s hexagram` : "My hexagram");
export const tenTheSaoEn = (t: string) => (t.trim() ? `${t.trim()}'s birth chart` : "My birth chart");
export const tenTheSao2En = (a: string) => (a.trim() ? `${a.trim()} & partner` : "You & partner");
export const tenTheTarotEn = (t: string) => (t.trim() ? `Tarot answer for ${t.trim()}` : "My Tarot answer");

export const MOI_SAO_EN = [
  "What are your Sun, Moon, and Rising signs?",
  "Which of your Big Three matches theirs?",
  "How many points do your birth charts share?",
] as const;

export const CUNG_HOANG_DAO_EN: Record<string, string> = {
  bach_duong: "Aries",
  kim_nguu: "Taurus",
  song_tu: "Gemini",
  cu_giai: "Cancer",
  su_tu: "Leo",
  xu_nu: "Virgo",
  thien_binh: "Libra",
  bo_cap: "Scorpio",
  nhan_ma: "Sagittarius",
  ma_ket: "Capricorn",
  bao_binh: "Aquarius",
  song_ngu: "Pisces",
};

export const BIEN_THE_BAN_DO_EN = [
  {
    tieuDe: "5 pieces that shape {t}",
    loiMoi: "Which piece do we share?",
    doan: "How well do you know {t}? Guess {t}'s Life Path number",
    sauDoan: "Now it's your turn — 30 seconds to build your own 5-lens map",
    nutXem: "Build your map",
  },
  {
    tieuDe: "{t}'s 5-lens map",
    loiMoi: "Which of your 5 pieces matches mine?",
    doan: "{t} hid one number here — can you guess it?",
    sauDoan: "What 5 pieces shape you? Find out in 30 seconds",
    nutXem: "See my 5-lens map",
  },
  {
    tieuDe: "{t} across 5 traditions",
    loiMoi: "Put your map next to mine?",
    doan: "Think you know {t}? Guess their Life Path number",
    sauDoan: "Your turn — what does your birth date say? Just 30 seconds",
    nutXem: "See my 5 pieces",
  },
] as const;

export const bienTheEn = (b: number) => BIEN_THE_BAN_DO_EN[b] ?? BIEN_THE_BAN_DO_EN[0];

export function manhBanDoEn(nd: Pick<NoiDungMaBanDo, "s" | "k" | "n" | "h" | "m" | "c" | "g" | "q"> & { r?: number }, anSo = false): ManhBanDo[] {
  return [
    { ma: "so", nhom: "Life Path", gia_tri: anSo ? "?" : String(nd.s), phu: anSo ? "take a guess" : nd.k, thieu: false },
    { ma: "nhat_chu", nhom: "Day Master", gia_tri: nd.n, phu: nd.h, thieu: !nd.n },
    { ma: "sao", nhom: "Life Star", gia_tri: nd.m || "?", phu: !nd.m ? "needs birth time" : nd.r ? `1 in ${nd.r} charts` : "Zi Wei", thieu: !nd.m },
    { ma: "phi", nhom: "Best direction", gia_tri: nd.g ? huongEn(nd.g) : "?", phu: nd.c ? `Kua ${nd.c}` : "needs sex", thieu: !nd.g },
    { ma: "que", nhom: "Daily hexagram", gia_tri: nd.q, phu: "I Ching", thieu: !nd.q },
  ];
}

export const TEN_MANG_HOI_EN: Record<MangThe, string> = {
  tuvi: "Zi Wei Dou Shu",
  battu: "BaZi",
  thanso: "Numerology",
};

const CUNG_HOI_EN = ["Life", "Siblings", "Spouse", "Children", "Wealth", "Health", "Travel", "Friends", "Career", "Property", "Fortune", "Parents"] as const;
const CHINH_TINH_EN = ["Zi Wei", "Tian Ji", "Tai Yang", "Wu Qu", "Tian Tong", "Lian Zhen", "Tian Fu", "Tai Yin", "Tan Lang", "Ju Men", "Tian Xiang", "Tian Liang", "Qi Sha", "Po Jun"] as const;
const HANH_EN = ["Metal", "Wood", "Water", "Fire", "Earth"] as const;
const VAI_SO_EN = ["Life Path", "Soul Urge", "Personality", "Expression", "Birthday", "Attitude"] as const;
const CHI_EN = ["Zi", "Chou", "Yin", "Mao", "Chen", "Si", "Wu", "Wei", "Shen", "You", "Xu", "Hai"] as const;

export function tieuDeTheHoiEn(g: TheGon): string {
  switch (g.t) {
    case "cung": return `${CUNG_HOI_EN[g.h]} Palace on the chart`;
    case "cot": return "Five Elements in the birth chart";
    case "so": return "Core numerology numbers";
    case "ck": return `${g.y} in the 9-year cycle`;
  }
}

export function veKhoiEn(g: TheGon): KhoiTrucQuan {
  const tieu_de = tieuDeTheHoiEn(g);
  switch (g.t) {
    case "cung": {
      const ci = g.c;
      const muc = CUNG_HOI_EN.map((_, k) => {
        const iCung = (g.h + k) % 12;
        const ten = CUNG_HOI_EN[iCung]!;
        const chi = CHI_EN[(ci - k + 12) % 12]!;
        const vai = k === 0 ? "hoi" : g.th.includes(iCung) ? "tam_hop" : iCung === g.x ? "xung" : "";
        return {
          chi,
          nhan: ten,
          vai,
          sao: k === 0 ? g.s.map((s) => CHINH_TINH_EN[s]!) : [] as string[],
          sac: (vai === "hoi" ? "chinh" : vai === "tam_hop" ? "hop" : vai === "xung" ? "trung" : "nhat") as "chinh" | "hop" | "trung" | "nhat",
        };
      });
      return { kieu: "cung", tieu_de, chi_hoi: CHI_EN[ci]!, muc };
    }
    case "cot": {
      const lon = Math.max(...g.v);
      return {
        kieu: "cot",
        tieu_de,
        don_vi: "%",
        muc: HANH_EN.map((h, k) => {
          const v = g.v[k] ?? 0;
          return { nhan: h, gia_tri: v, sac: v === lon ? "chinh" : v < 5 ? "nhat" : "trung" };
        }),
      };
    }
    case "so":
      return { kieu: "so", tieu_de, muc: g.s.map(([v, n], k) => ({ nhan: VAI_SO_EN[v]!, gia_tri: n, sac: k === 0 ? "chinh" : "trung" })) };
    case "ck":
      return { kieu: "chu_ky", tieu_de, so_nac: 9, hien_tai: g.n };
  }
}

export const THE_HUY_HIEU_EN: Record<MaHuyHieu, { cau: string; moi: string; nut: string; den: string }> = {
  chuoi_7: { cau: "Checked Today for seven mornings in a row.", moi: "One daily number and a short reflection prompt of your own.", nut: "See your Today", den: "/hom-nay" },
  chuoi_30: { cau: "Kept a quiet daily check-in going for thirty days straight.", moi: "One daily number and a short reflection prompt of your own.", nut: "See your Today", den: "/hom-nay" },
  chuoi_may_7: { cau: "Checked Today for seven mornings in a row.", moi: "One daily number and a short reflection prompt of your own.", nut: "See your Today", den: "/hom-nay" },
  da_luu_ho_so: { cau: "Built and saved a personal numerology profile.", moi: "Four core numbers from your name and birth date — takes 30 seconds.", nut: "See your numbers", den: "/than-so" },
  hoi_3: { cau: "Asked three personal questions and reflected on the answers.", moi: "Ask what is on your mind — answered from your own chart.", nut: "Ask your first question", den: "/than-so" },
  moi_1: { cau: "Invited a friend to explore their profile together.", moi: "See where two people naturally align and where to meet halfway.", nut: "Check compatibility", den: "/hop-doi" },
  moi_5: { cau: "Invited five friends to explore their profiles.", moi: "See where two people naturally align and where to meet halfway.", nut: "Check compatibility", den: "/hop-doi" },
  hoi_vien: { cau: "Dedicated a full year to deeper self-reflection.", moi: "Start with your four core numbers — free.", nut: "See your numbers", den: "/than-so" },
  doc_5_mang: { cau: "Explored all five lenses: Numerology, Zi Wei, BaZi, I Ching, and Feng Shui.", moi: "Each tradition offers a different angle — start wherever you're curious.", nut: "Explore all five", den: "/huyen-hoc" },
  hen_7: { cau: "Made a seven-day promise to myself — and kept it.", moi: "Set a small check-in promise with yourself, no scores attached.", nut: "See your Today", den: "/hom-nay" },
  hen_30: { cau: "Made a thirty-day promise to myself — and kept it.", moi: "Set a small check-in promise with yourself, no scores attached.", nut: "See your Today", den: "/hom-nay" },
  du_9_nhip: { cau: "Walked through all nine Personal Day cycles in a single month.", moi: "One number and one reflection prompt each day.", nut: "See your Today", den: "/hom-nay" },
  du_9_nhip_may: { cau: "Walked through all nine Personal Day cycles in a single month.", moi: "One number and one reflection prompt each day.", nut: "See your Today", den: "/hom-nay" },
};

export const CTA_CHIA_SE_EN: Record<LoaiThe, { nhan: string; phu: string }> = {
  card: { nhan: "Challenge friends to guess your number", phu: "Once they guess, they can check theirs too" },
  invite: { nhan: "Send to someone special", phu: "They enter their birth date to see how you match" },
  hai: { nhan: "Share compatibility card", phu: "No partner name and no birth dates shown" },
  ngay: { nhan: "Share today's card", phu: "Everyone gets their own Personal Day number" },
  xong_dat: { nhan: "Invite others to check first-footer ages", phu: "Public year info only — no homeowner age included" },
  huy_hieu: { nhan: "Share badge", phu: "Includes a QR card image" },
  nha: { nhan: "Share home layout card", phu: "No address and no birth years shown" },
  que: { nhan: "Invite a friend to cast a hexagram", phu: "Your private question is never on the card" },
  tarot: { nhan: "Share Tarot spread", phu: "Your private question is never on the card" },
  ban_do: { nhan: "Challenge friends with your 5-lens map", phu: "Friends guess your Life Path before revealing" },
  ba_la: { nhan: "Invite a friend to flip three cards", phu: "No birth date on the card" },
  thang: { nhan: "Share my month card", phu: "No birth date on the card" },
  hoi: { nhan: "Invite a friend to ask this", phu: "Shares only the prompt and chart visual, not your answer" },
  trang: { nhan: "Share this page", phu: "Includes a preview card with QR" },
  ban_do_sao: { nhan: "Share birth chart card", phu: "No birth date, time, or place shown" },
  cua_hang: { nhan: "Share layout with your team", phu: "No address, birth date, or build year shown" },
  hop_doi_sao: { nhan: "Send to your partner", phu: "No partner name and no birth dates shown" },
};

const sach = (s: string) => s.replace(/\s+/g, " ").replace(/\s([:?.!,])/g, "$1").trim();
const coSo = (n: number | null | undefined): n is number => typeof n === "number" && Number.isFinite(n);

export function loiNhanTheEn(loai: LoaiThe, d: DuLieuThe = {}): LoiNhan[] {
  const ds: Array<[string, string | null]> = (() => {
    switch (loai) {
      case "card":
        return [
          ["card.khoe", coSo(d.so) ? `I'm Life Path ${d.so}${d.tuKhoa ? ` — ${d.tuKhoa}` : ""}. What's yours? Takes 30 seconds:` : null],
          ["card.doan", "Guess my Life Path number — tap to reveal and check yours:"],
          ["card.vap", `If you've ever wondered why you repeat the same patterns, check your numbers.${coSo(d.so) ? ` Mine is ${d.so}:` : ""}`],
        ];
      case "invite":
        return [
          ["invite.luot", "I entered my birth date — your turn. Let's see where we click and where we clash:"],
          ["invite.hieu", "Curious how our numbers interact? Enter your birth date to compare:"],
          ["invite.so", coSo(d.so) ? `I'm Life Path ${d.so}. What's yours? Let's see how we balance each other:` : null],
        ];
      case "hai":
        return [
          ["hai.diem", coSo(d.diem) ? `We scored ${d.diem}/100${d.nhan ? ` — “${d.nhan}”` : ""}. Check yours with someone special:` : null],
          ["hai.gian", "See where two charts naturally align and where patience helps most:"],
          ["hai.cap", "Every pair has strengths and blind spots. Check your two-chart match:"],
        ];
      case "ngay":
        return [
          ["ngay.so", coSo(d.so) ? `Today is my Personal Day ${d.so}${d.tuKhoa ? ` — ${d.tuKhoa}` : ""}. What's your number today?` : null],
          ["ngay.vuong", `Some days flow, some ask you to slow down.${coSo(d.so) ? ` Today is my Day ${d.so}.` : ""} Check yours:`],
          ["ngay.chot", "Before making a big move today, see what your Personal Day favors:"],
        ];
      case "xong_dat": {
        const yr = `${d.canChi ? `${d.canChi} ` : ""}${d.nam ?? ""}`.trim();
        return [
          ["xd.tuoi", `Who makes the best Lunar New Year first-footer for ${yr}? Enter the homeowner's birth year to check:`],
          ["xd.cuong", "Check auspicious first-footer zodiac signs before Lunar New Year morning — takes under a minute:"],
        ];
      }
      case "huy_hieu":
        return [
          ["hh.khoe", d.ten ? `Just reached the “${d.ten}” milestone. ${d.moi ?? "See what your daily card says:"}` : null],
          ["hh.thu", "Been keeping a quick morning reflection habit lately. Try checking your daily number:"],
        ];
      case "nha":
        return [
          ["nha.so_do", `Just mapped out my home${d.ten ? ` (facing ${huongEn(d.ten)})` : ""}: clear view of which rooms feel favorable and which need attention. Check yours:`],
          ["nha.mua", "Moving, renting, or rearranging? Check how your floor plan fits you in 2 minutes:"],
        ];
      case "cua_hang":
        return [
          ["ch.so_do", `Storefront layout${d.ten ? ` (facing ${huongEn(d.ten)})` : ""}: cashier, owner's desk, and areas to keep quiet this year. Take a look:`],
          ["ch.xem", "Planning a shop or office layout? Map out key zones in 2 minutes, no account needed:"],
        ];
      case "que":
        return [
          ["que.viec", d.ten ? `Weighing a decision and cast the ${d.ten} hexagram. Have something on your mind? Try casting one:` : null],
          ["que.chon", `When stuck between two choices, casting an I Ching hexagram helps me slow down.${d.ten ? ` Got ${d.ten} today.` : ""} Try it:`],
        ];
      case "tarot":
        return [
          ["tarot.tra_loi", d.nhan ? `Pulled Tarot cards${d.viec ? ` about ${d.viec}` : ""} — lean: “${d.nhan}”. Have a question on your mind? Pull yours:` : null],
          ["tarot.phan_van", "Weighing a choice? I just pulled a quick spread for perspective. Your turn:"],
        ];
      case "ban_do":
        return [
          ["bd.doan", "Guess my Life Path number! Here are my 5 pieces across Eastern & Western lenses — reveal mine and build yours:"],
          ["bd.khoe", "Numerology, BaZi, Zi Wei, Feng Shui, and I Ching in one card — see how many pieces we share:"],
        ];
      case "ba_la":
        return [
          ["bl.khoe", `My three daily cards${coSo(d.so) ? `: Personal Day ${d.so}` : ""}${d.ten ? `, ${d.ten}` : ""}. Flip yours for today:`],
          ["bl.sang", "I flip three quick cards each morning to set my focus. See what yours show today:"],
        ];
      case "thang":
        return [
          ["tk.khoe", `My month recap: ${d.soNgayGhe ?? 0} mornings checked in${coSo(d.so) ? `, Personal Month ${d.so}` : ""}. What cycle are you in this month?`],
          ["tk.thu", "One quiet minute each morning to check my daily rhythm — try it for a month:"],
        ];
      case "hoi":
        return [
          ["hoi.cau", d.ten ? `I just asked “${d.ten}” based on my chart. Try asking the same about yourself:` : null],
          ["hoi.chung", "Ask about work, money, or relationships — answered directly from your birth chart:"],
        ];
      case "ban_do_sao":
        return [
          ["st.khoe", d.ten ? `My Sun is in ${d.ten}${d.nhan ? `, Moon in ${d.nhan}` : ""}. What's your Big Three? Check your chart:` : null],
          ["st.doan", "Guess my Rising sign — tap to see mine and generate your own birth chart:"],
        ];
      case "hop_doi_sao":
        return [
          ["sd.gap", d.ten ? `Our two birth charts meet around “${d.ten}”. Check where yours connect:` : null],
          ["sd.hieu", "Where two birth charts click and where they need room — no arbitrary scores. Compare yours:"],
        ];
      case "trang":
        return [["trang.chung", "Thought you might find this useful:"]];
    }
  })();
  const kq = ds.filter((x): x is [string, string] => Boolean(x[1])).map(([ma, chu]) => ({ ma, chu: sach(chu) }));
  return kq.length ? kq : [{ ma: `${loai}.chung`, chu: "Take a look at this:" }];
}

export function loiNhanTrangEn(tieuDe: string, traLoi?: string | null): LoiNhan[] {
  const td = tieuDe.replace(/\s*[·|—–-]\s*(Hieuban|Hiểu Bản Thân)\s*$/iu, "").trim();
  const ds: LoiNhan[] = [];
  if (traLoi && traLoi.trim()) {
    const t = traLoi.replace(/\s+/g, " ").trim();
    const ngan = t.length <= 140 ? t : `${t.slice(0, 140).replace(/\s+\S*$/, "")}…`;
    const dau = /\?$/.test(td) ? td : `${td}:`;
    ds.push({ ma: "trang.tra_loi", chu: sach(`${dau} ${ngan} Read more:`) });
  }
  ds.push({ ma: "trang.gui", chu: sach(`Sharing this with you — ${td}${/[?!.:]$/.test(td) ? "" : ":"}`) });
  return ds;
}

export function loiTheThangEn(t: { thang: number; so_ngay: number; k: number | null }): string {
  const m = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][t.thang] ?? `Month ${t.thang}`;
  const mornings = t.so_ngay === 1 ? "1 morning" : `${t.so_ngay} mornings`;
  return t.k
    ? `Checked Today on ${mornings} in ${m} — Personal Month ${t.k}. What Personal Month are you in?`
    : `Checked Today on ${mornings} in ${m}. How is your month shaping up?`;
}

export function mdUs(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const mon = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m] ?? String(m);
  return `${mon} ${d}`;
}

export function mdyUs(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const mon = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m] ?? String(m);
  return `${mon} ${d}, ${y}`;
}
