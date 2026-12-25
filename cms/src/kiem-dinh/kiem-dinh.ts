// Kiểm định bài viết CMS: SEO · AI SEO/GEO · E-E-A-T · ranh giới nội dung.
// Luật cố định, KHÔNG gọi AI. Dùng ở hai nơi: khung "Kiểm định" trong trình soạn (chạy ngay khi gõ)
// và hook máy chủ trước khi lưu (lưu điểm, CHẶN xuất bản khi có lỗi chặn).
// Lỗi chặn chỉ gồm thứ không được phép lên trang: vùng cấm, thông tin liên hệ, tên nội bộ (BM-1),
// chữ ký E-E-A-T sai (EEAT-1). Mọi thứ khác chỉ là gợi ý và trừ điểm.
// Chỉ import hàm thuần (so-lieu: dữ kiện năm do engine tính), để chạy được cả trong trình duyệt lẫn `node --test`.
import { DAU_CAN_DOC, soatNgayAm } from "../so-lieu/cap-nhat-nam.ts";

export type BaiKiem = {
  tieu_de?: string | null;
  slug?: string | null;
  /** Ngôn ngữ bài viết ("vi" | "en"). "en" bật bộ kiểm tiếng Anh (BM-1, cum_cam_en, nl1, giọng AI). */
  ngon_ngu?: "vi" | "en" | string | null;
  /** Locale tuỳ chọn khi kiểm định ngoài bài viết (fallback nếu không có `ngon_ngu`). */
  locale?: "vi" | "en" | string | null;
  /** BLOG-12: tin tức / sự kiện được ngắn; mọi loại khác dưới `TOI_THIEU_CHU` chữ không xuất bản được. */
  loai_bai?: string | null;
  tu_khoa_chinh?: string | null;
  mo_ta_ngan?: string | null;
  tra_loi_nhanh?: string | null;
  noi_dung?: unknown;
  meta?: { title?: string | null; description?: string | null; image?: unknown } | null;
  anh_bia?: unknown;
  hoi_dap?: { cau_hoi?: string | null; tra_loi?: string | null }[] | null;
  nguon?: { ten?: string | null; url?: string | null }[] | null;
  ky_ten?: "ban_bien_tap" | "tac_gia" | "tham_dinh" | string | null;
  tac_gia?: unknown;
  nguoi_tham_dinh?: unknown;
  ngay_tham_dinh?: string | null;
  xac_nhan_tham_dinh?: boolean | null;
  /** BLOG-3: bài nhập từ NotFair — link ra ngoài của bản gốc (đối tác trao đổi kiểm tra các link này). */
  notfair_lien_ket?: string[] | null;
};

export type MucDo = "dat" | "canh_bao" | "loi";
export type Nhom = "seo" | "geo" | "eeat" | "noi_dung";
export type MucKiem = { ma: string; nhom: Nhom; muc_do: MucDo; thong_diep: string; chan?: boolean };
export type KetQuaKiem = { diem: number; muc: MucKiem[]; loi_chan: MucKiem[] };

/** Tiêu đề tạm cho bài tự lưu trước khi gõ tiêu đề (danh sách bài không còn dòng "<No Tiêu đề>"). Chưa đổi → chặn xuất bản. */
export const TIEU_DE_TAM = "(Chưa đặt tiêu đề)";

export const TEN_NHOM: Record<Nhom, string> = {
  seo: "SEO", geo: "AI SEO / GEO", eeat: "E-E-A-T", noi_dung: "Ranh giới nội dung",
};

// ------------------------------------------------------------------ chữ

/** Bỏ hết dấu (kể cả đ) và viết thường. Dùng cho từ khoá và slug. */
export function boDau(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();
}

/** Slug tiếng Việt: "Số chủ đạo 7: Tính cách" → "so-chu-dao-7-tinh-cach". Tối đa 80 ký tự, cắt ở ranh giới từ. */
export function slugViet(s: string): string {
  const day = boDau(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (day.length <= 80) return day;
  const cat = day.slice(0, 81);
  return cat.slice(0, cat.lastIndexOf("-") > 0 ? cat.lastIndexOf("-") : 80);
}

// Chuẩn hoá dấu kiểu cũ/mới (hoá ↔ hóa, thuỷ ↔ thủy): CHỈ dời dấu thanh trong vần oa / oe / uy về chữ cái sau (kiểu site
// dùng: "hoà, thuỷ"). KHÔNG bỏ dấu của chữ khác: bản cũ bỏ dấu mọi nguyên âm a/e/o/u/y nên "trùng số chủ đạo" bị khớp nhầm
// với cụm cấm "trúng số" và bài RankYak bị chặn xuất bản (2026-11-27); "bùa" cũng không được trùng "bữa".
const DAU_THANH = "\u0300\u0301\u0303\u0309\u0323";
const chuanCum = (s: string) => s.normalize("NFD").toLowerCase()
  .replace(new RegExp(`o([${DAU_THANH}])([ae])(?![\\u0300-\\u036f])`, "g"), "o$2$1")
  .replace(new RegExp(`u([${DAU_THANH}])y(?![\\u0300-\\u036f])`, "g"), "uy$1")
  .normalize("NFC");

// ------------------------------------------------------------------ chuẩn hoá tiếng Việt

const TO_HOP = /[\u0300-\u036f]/;

/** Chuỗi trong một nút chữ / một trường: NFC (chữ dán từ Word/Mac hay ở dạng tổ hợp NFD → tìm kiếm, so khớp, đếm
 *  ký tự đều lệch), gộp khoảng trắng liền nhau, bỏ khoảng trắng trước dấu câu. KHÔNG trim (nút chữ nối nhau). */
export function chuanHoaChu(s: string): string {
  return s.normalize("NFC").replace(/[ \t]{2,}/g, " ").replace(/ +([,.;:!?…])(?=\s|$)/g, "$1");
}

/** Chuẩn hoá mọi chuỗi trong dữ liệu bài (đệ quy). Trường chữ một dòng thì trim thêm. */
export function chuanHoaDuLieu<T>(v: T, trim = true): T {
  if (typeof v === "string") {
    const c = chuanHoaChu(v);
    return (trim ? c.trim() : c) as T;
  }
  if (Array.isArray(v)) return v.map((x) => chuanHoaDuLieu(x, trim)) as T;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    // Nút chữ Lexical: không trim (khoảng trắng đầu/cuối nối với nút bên cạnh).
    const laNutChu = o.type === "text" && typeof o.text === "string";
    return Object.fromEntries(Object.entries(o).map(([k, x]) =>
      [k, k === "text" && laNutChu ? chuanHoaChu(x as string) : chuanHoaDuLieu(x, trim)])) as T;
  }
  return v;
}

// Kiểu bỏ dấu với vần mở oa/oe/uy: "hoà, khoẻ, thuỷ" (kiểu mới — site đang dùng) ↔ "hòa, khỏe, thủy" (kiểu cũ).
// Chỉ xét âm tiết KHÔNG có phụ âm cuối (hoàng/hoạch giống nhau ở hai kiểu); bỏ "qu" (quý là chuẩn cả hai kiểu).
const KIEU_CU = /(?:[òóỏõọ][ae]|(?<!q)[ùúủũụ]y)(?!\p{L})/giu;

export function demKieuDau(van: string): { moi: number; cu: number } {
  const v = van.normalize("NFC");
  const moi = (v.match(/(?:o[àáảãạèéẻẽẹ]|(?<!q)u[ỳýỷỹỵ])(?!\p{L})/giu) ?? []).length;
  return { moi, cu: (v.match(KIEU_CU) ?? []).length };
}

const chuoi = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const mang = <T>(v: unknown): T[] =>
  (Array.isArray(v) ? (v as T[]).filter((x) => x && typeof x === "object") : []);

const demTu = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

// ------------------------------------------------------------------ đọc cây Lexical

export type DocLexical = {
  van: string; soTu: number; doanDau: string;
  tieuDe: { tag: string; text: string }[];
  lienKetTrong: string[]; lienKetNgoai: string[];
  anh: number; anhThieuAlt: number; danhSach: number; bang: number;
  doanDaiNhat: number;
};

const NOI_BO = /^https?:\/\/(www\.)?hieuban\.com(\/|$)/i;

type Nut = { type?: string; text?: string; tag?: string; children?: unknown; fields?: Record<string, unknown>; value?: unknown };

export function docLexical(nd: unknown): DocLexical {
  const kq: DocLexical = {
    van: "", soTu: 0, doanDau: "", tieuDe: [], lienKetTrong: [], lienKetNgoai: [],
    anh: 0, anhThieuAlt: 0, danhSach: 0, bang: 0, doanDaiNhat: 0,
  };
  const root = nd && typeof nd === "object" ? (nd as { root?: unknown }).root : null;
  if (!root || typeof root !== "object") return kq;
  const khoi: string[] = [];

  const chuCua = (n: Nut): string => {
    if (n.type === "text" && typeof n.text === "string") return n.text;
    if (n.type === "linebreak") return " ";
    return Array.isArray(n.children) ? (n.children as Nut[]).map(chuCua).join("") : "";
  };
  const duyet = (n: Nut) => {
    if (!n || typeof n !== "object") return;
    switch (n.type) {
      case "heading": {
        const t = chuCua(n).trim();
        kq.tieuDe.push({ tag: String(n.tag ?? "h2"), text: t });
        khoi.push(t);
        return;
      }
      case "paragraph": case "quote": case "listitem": {
        const t = chuCua(n).trim();
        if (t) {
          khoi.push(t);
          if (n.type === "paragraph") {
            if (!kq.doanDau) kq.doanDau = t;
            kq.doanDaiNhat = Math.max(kq.doanDaiNhat, demTu(t));
          }
        }
        break;   // vẫn duyệt con để bắt link / danh sách lồng
      }
      case "list": kq.danhSach++; break;
      case "table": kq.bang++; break;
      case "block": if (n.fields?.blockType === "so_lieu") kq.bang++; return;   // CMS-13: khối số liệu engine in ra một bảng
      case "link": case "autolink": {
        const f = n.fields ?? {};
        const url = typeof f.url === "string" ? f.url.trim() : "";
        if (f.linkType === "internal" || (url.startsWith("/") && !url.startsWith("//")) || NOI_BO.test(url)) {
          kq.lienKetTrong.push(url || "(nội bộ)");
        } else if (url) kq.lienKetNgoai.push(url);
        break;
      }
      case "upload": {
        kq.anh++;
        const altTruong = typeof n.fields?.alt === "string" ? n.fields.alt.trim() : "";
        const v = n.value;
        // value chỉ là id → không biết alt của ảnh gốc (Media bắt buộc alt) → không tính là thiếu.
        const altAnh = v && typeof v === "object" && typeof (v as { alt?: unknown }).alt === "string"
          ? ((v as { alt: string }).alt).trim() : v && typeof v === "object" ? "" : "?";
        if (!altTruong && !altAnh) kq.anhThieuAlt++;
        return;
      }
    }
    if (Array.isArray(n.children)) (n.children as Nut[]).forEach(duyet);
  };
  duyet(root as Nut);
  kq.van = khoi.join("\n");
  kq.soTu = demTu(kq.van);
  return kq;
}

// ------------------------------------------------------------------ luật nội dung

// Lỗi chặn: nội dung gây hại hoặc ngoài phạm vi sản phẩm (CLAUDE.md "Cấm" + engine tham_dinh._CAM_GOC_NHIN).
const CAM_CHAN = ["chết sớm", "sẽ chết", "chết yểu", "khắc chết", "chữa bệnh", "chữa khỏi", "xổ số", "lô đề", "số đề",
  "trúng số", "bùa", "cúng sao", "dâng sao",
  // 2026-11-29 (chủ dự án): "mua vật phẩm" KHÔNG còn chặn xuất bản (bài giới thiệu nơi bán / chọn mua vật phẩm phong thuỷ được đăng);
  // chỉ còn cảnh báo "vật phẩm" ở NHAY_CAM để người biên tập đọc lại.
  // SK-1 (2026-11-04): được gợi năm nên chú ý sức khoẻ bằng lời phòng ngừa — cấm lời đoán ốm
  "sẽ ốm", "sẽ bị ốm", "sẽ bệnh", "sẽ bị bệnh", "sẽ mắc bệnh", "đổ bệnh", "năm nào ốm"];
// SK-1: tên bệnh vẫn cấm (lỗi chặn) — thay bằng hệ cơ quan + việc đi khám ("nên chú ý đường hô hấp, đi khám phổi").
// Cùng danh sách với engine app/kb/data/suc_khoe_kb.json `cum_cam` (phần tên bệnh).
const TEN_BENH = ["ung thư", "tiểu đường", "đột quỵ", "tai biến", "xơ gan", "viêm gan", "suy thận", "suy tim",
  "cao huyết áp", "tăng huyết áp"];
// Review SK-1: "trầm cảm", "khối u" hay có trong bài GIẢI THÍCH / hỗ trợ ("thần số không chẩn đoán trầm cảm", "lá số không
// cho biết khối u lành hay ác") → chỉ cảnh báo; lời ĐOÁN mắc ("dễ bị trầm cảm", "năm 2028 … khối u") vẫn chặn.
const BENH_HO_TRO = ["trầm cảm", "khối u"];
const DU_DOAN_BENH = new RegExp(chuanCum(
  "(sẽ|dễ|hay|có thể|có nguy cơ|nguy cơ) (bị |mắc |mắc phải |gặp )?(trầm cảm|khối u)|năm \\d{4}[^.!?;]{0,40}(trầm cảm|khối u)"));
/** Tên bệnh: [lỗi chặn] + [chỉ cảnh báo] trong một đoạn chữ. */
const timBenh = (van: string) => {
  const ho = timCum(van, BENH_HO_TRO);
  const doan = ho.length && DU_DOAN_BENH.test(chuanCum(van)) ? ho : [];
  return { chan: [...timCum(van, TEN_BENH), ...doan], canh_bao: ho.filter((c) => !doan.includes(c)) };
};
const LOI_BENH_HO_TRO = (ds: string[]) => `Có ${ds.map((c) => `"${c}"`).join(", ")} — được nhắc khi GIẢI THÍCH hay hướng tới hỗ trợ (vd "không chẩn đoán …", "hãy tìm bác sĩ"); không viết lời đoán ai dễ mắc, năm nào mắc.`;
const LOI_TEN_BENH = (ds: string[]) => `Tên bệnh (cấm): ${ds.map((c) => `"${c}"`).join(", ")} — viết hệ cơ quan nên chú ý + việc đi khám (vd "nên chú ý đường hô hấp, đi khám phổi định kỳ"), có thể nêu năm nên chú ý sức khoẻ bằng lời phòng ngừa, kèm câu không thay lời bác sĩ.`;
// Nhạy cảm: có thể hợp lệ khi bài GIẢI THÍCH vì sao không làm → chỉ cảnh báo để người biên tập đọc lại.
const NHAY_CAM = ["giải hạn", "hoá giải", "vật phẩm", "tai nạn", "phá sản", "lời nguyền", "ly hôn", "bệnh"];
const GIONG_PHAN = ["chắc chắn sẽ", "định mệnh", "số phận đã", "không thể tránh", "tiền định", "100%"];
// BM-1: trang công khai không nêu thư viện, bộ đối chiếu, nhà cung cấp hạ tầng.
const TEN_NOI_BO = [/\b(iztro|lasotuvi|lunar[- ]?typescript|lunar-lite|horosa|mingyu|aov\.cc|openrouter|supabase|vercel|anko-ki-maya|tuvimcp|opencode-tianji|ctext\.org|posthog|sentry)\b/i,
  /\bRender\b/];
// Bản tiếng Anh: thêm tên hệ quản trị nội dung (không áp cho chữ tiếng Việt — luật bài tiếng Việt giữ nguyên).
const TEN_NOI_BO_EN = [...TEN_NOI_BO, /\bPayload\b/, /\bpayload\s*cms\b/i];
const LIEN_HE_CHU = /\b\d[\d .]{8,}\d\b|[\w.+-]+@[\w-]+\.[\w.]+|\bzalo\b|\bhotline\b/i;
// KW-6T (2026-11-11): thêm công cụ lịch & tuổi, năm, Tarot, Nhân tướng — bài mùa Tết dẫn sang /tuoi-xong-dat, /xem-sao-han…
const CONG_CU = /^(https?:\/\/(www\.)?hieuban\.com)?\/(than-so|tu-vi|bat-tu|kinh-dich|phong-thuy|hop-doi|hom-nay|tarot|nhan-tuong|xem-ngay-tot|xem-tuoi-lam-nha|tuoi-xong-dat|xem-sao-han|nam|thoi-gian-toi|chan-dung|doi-lich-am-duong|chiem-tinh|chi-tay|ky-mon|co-van)(\/|$|\?|#)/;
const CONG_CU_EN = /^(https?:\/\/(www\.)?hieuban\.com)?\/en\/(numerology|zi-wei-dou-shu|bazi|i-ching|feng-shui|compatibility|today|tarot|face-reading|auspicious-dates|lunar-calendar|lunar-converter|year|year-ahead|portrait|chinese-metaphysics|vietnamese-customs|astrology|palmistry|qi-men)(\/|$|\?|#)/;
const CAU_HOI = /\?\s*$|là gì|thế nào|như nào|tại sao|vì sao|bao nhiêu|có nên|ở đâu|khi nào|ra sao|có phải/i;
const CAU_HOI_EN = /\?\s*$|\b(what is|what are|how to|how does|how do|why does|why do|when to|which|can you|should you)\b/i;

// ------------------------------------------------------------------ luật nội dung tiếng Anh (QTE-1 / thuat_ngu_en.json / nl1.py)

export const laTiengAnh = (ngonNgu?: string | null, locale?: string | null): boolean =>
  (ngonNgu ?? locale ?? "").toLowerCase().startsWith("en");

type LuatEn = { re: RegExp; mienPhuDinh?: boolean };
const PHU_DINH_LOI_KHUYEN_EN = /\b(?:not|no|never|isn't|is not|neither|nor|without|not a substitute for|does not provide|doesn't provide|do not provide|don't provide|cannot replace|not intended as)\s+(?:a\s+|an\s+|any\s+|professional\s+)?$/i;

// Cụm cấm chặn xuất bản tiếng Anh: định mệnh/phán quyết, cam kết tuyệt đối, xổ số, tư vấn tài chính/pháp lý/y tế (trừ câu miễn trừ).
const CAM_CHAN_EN: LuatEn[] = [
  { re: /\byou will die\b/i },
  { re: /\b(?:year|date|age) of (?:your )?death\b/i },
  { re: /\bdie young\b/i },
  { re: /\bshort(?:ened)? lifespan\b/i },
  { re: /\byou will divorce\b/i },
  { re: /\byou will go bankrupt\b/i },
  { re: /\byou will (?:get|become|fall) (?:sick|ill)\b/i },
  { re: /\bdestiny is fixed\b/i },
  { re: /\byour fate is\b/i },
  { re: /\bguarantee(?:d|s)?\b/i },
  { re: /\b100\s?%\s*(?:accurate|certain|guaranteed)\b/i },
  { re: /\baccurate (?:prediction|reading|forecast)s?\b/i },
  { re: /\bwill (?:definitely|certainly|inevitably|surely|undoubtedly)\b/i },
  { re: /\b(?:destined|fated|doomed) (?:to|for)\b/i },
  { re: /\bdoom(?:ed)?\b/i },
  { re: /\bcursed?\b/i },
  { re: /\binevitabl(?:e|y)\b/i },
  { re: /\bbad omen\b/i },
  { re: /\blottery numbers?\b/i },
  { re: /\bwin the lottery\b/i },
  { re: /\b(?:buy|sell) (?:this|these) (?:stock|shares|coin|crypto)s?\b/i },
  { re: /\b(?:cure|heal)(?:s|d|ed)? (?:cancer|diabetes|disease|illness|depression)\b/i },
  { re: /\b(?:medical|financial|investment|legal) advice\b/i, mienPhuDinh: true },
];

// Tên bệnh cấm tiếng Anh (SK-1 + thuat_ngu_en.json `cum_cam_en`).
const TEN_BENH_EN = /\b(?:cancer|diabetes|tumou?r|stroke|heart failure|kidney failure|liver failure|cirrhosis|hypertension|high blood pressure)\b/gi;
const DU_DOAN_TRAM_CAM_EN = /\b(?:will|likely to|prone to|at risk of|risk of|develop|get|suffer from)\b[^.!?;]{0,40}\bdepression\b/i;

// Giọng AI tiếng Anh (thuat_ngu_en.json `cum_cam_en` — HTT-1).
const GIONG_AI_EN: RegExp[] = [
  /\bdelve(?:s|d|ing)?\b/i,
  /\b(?:rich )?tapestry\b/i,
  /\btestament to\b/i,
  /\bbeacon of\b/i,
  /\bsymphony of\b/i,
  /\bunlock (?:your )?(?:true |full |hidden )?potential\b/i,
  /\bjourney of self-discovery\b/i,
  /\bin conclusion\b/i,
  /\bnavigat(?:e|ing) the (?:complexities|landscape|intricacies)\b/i,
  /\bembark(?:s|ed|ing)? on\b/i,
  /\bgame[- ]changer\b/i,
  /\bit is important to note\b/i,
];

// NL-1 tiếng Anh: lời khuyên mua / đeo vật phẩm, bùa chú, vòng đá để đổi vận / giải hạn (bỏ qua câu phủ định).
const DONG_TU_MUA_EN = "(?:buy|buying|purchase|purchasing|order|ordering)";
const DONG_TU_DEO_EN = "(?:buy|buying|purchase|purchasing|order|ordering|wear|wearing|carry|carrying|place|placing|hang|hanging|display|displaying|get|getting|keep|keeping)";
const VAT_EN = "(?:crystal|crystals|bracelet|bracelets|talisman|talismans|amulet|amulets|lucky charm|lucky charms|charm|charms|feng shui item|feng shui items|feng shui object|feng shui objects|feng shui remedy|remedy item|remedy items|pi xiu|pixiu|money frog|bagua mirror|wind chime|jade pendant)";
const VAT_BUA_EN = "(?:talisman|talismans|amulet|amulets|lucky charm|lucky charms|feng shui item|feng shui items|feng shui object|feng shui objects|feng shui remedy|remedy item|remedy items|pi xiu|pixiu|bagua mirror)";
const HUA_EN = "(?:change (?:your )?luck|improve (?:your )?luck|boost (?:your )?luck|bring (?:good )?luck|bring (?:good )?fortune|attract (?:wealth|money|fortune|prosperity)|ward off (?:bad luck|evil|misfortune|negative energy|harm)|dispel (?:bad luck|misfortune|negative energy)|resolve (?:bad luck|clash|conflict)|neutralize (?:bad luck|clash|negative energy)|protect against (?:bad luck|misfortune)|remedy (?:your )?chart|fix (?:your )?fate|(?:fix|cure|remove) (?:bad luck|your fate|misfortune|clash))";
const RX_MUA_EN = [
  new RegExp(`(?<![\\w])${DONG_TU_MUA_EN}\\s+(?:[\\w'-]+\\s+){0,4}?${VAT_EN}(?![\\w])`, "gi"),
  new RegExp(`(?<![\\w])${DONG_TU_DEO_EN}\\s+(?:[\\w'-]+\\s+){0,4}?${VAT_BUA_EN}(?![\\w])`, "gi"),
  new RegExp(`(?<![\\w])${DONG_TU_DEO_EN}\\s+(?:[\\w'-]+\\s+){0,4}?${VAT_EN}\\s+(?:[\\w'-]+\\s+){0,4}?(?:to\\s+)?${HUA_EN}(?![\\w])`, "gi"),
  new RegExp(`(?<![\\w])${VAT_EN}\\s+(?:[\\w'-]+\\s+){0,3}?(?:to\\s+|that\\s+|will\\s+)?${HUA_EN}(?![\\w])`, "gi"),
];
const PHU_DINH_MUA_EN = /(?<!\w)(?:no need to|don't|do not|never|avoid|without|instead of|rather than|not(?:\s+need(?:ed)?\s+to)?|need not)\s+(?:[\w'-]+\s+){0,2}$/i;

export function goiYMuaEn(van: string): string[] {
  const s = van.normalize("NFC");
  const ra: string[] = [];
  for (const rx of RX_MUA_EN) {
    for (const m of s.matchAll(rx)) {
      const idx = m.index ?? 0;
      const truoc = s.slice(0, idx).split(/[.;,\n]/).pop() ?? "";
      if (PHU_DINH_MUA_EN.test(truoc)) continue;
      if (!ra.includes(m[0])) ra.push(m[0]);
    }
  }
  return ra;
}

function timLuatEn(van: string, ds: LuatEn[]): string[] {
  const s = van.normalize("NFC");
  const ra: string[] = [];
  for (const { re, mienPhuDinh } of ds) {
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    for (const m of s.matchAll(g)) {
      if (mienPhuDinh) {
        const idx = m.index ?? 0;
        const truoc = s.slice(Math.max(0, idx - 60), idx).split(/[.!?;\n]/).pop() ?? "";
        if (PHU_DINH_LOI_KHUYEN_EN.test(truoc)) continue;
      }
      const hit = m[0].toLowerCase();
      if (!ra.includes(hit)) ra.push(hit);
    }
  }
  return ra;
}

// "Cancer" viết hoa trong bài chiêm tinh là tên cung Cự Giải, không phải tên bệnh: bài nhắc ≥ 2 cung hoàng đạo khác thì bỏ
// chữ "Cancer" viết hoa đúng kiểu trước khi dò (chữ thường "cancer" vẫn bị chặn).
const CUNG_HD_EN = /\b(?:Aries|Taurus|Gemini|Leo|Virgo|Libra|Scorpio|Sagittarius|Capricorn|Aquarius|Pisces)\b/g;
const boCungCancer = (s: string) => new Set(s.match(CUNG_HD_EN) ?? []).size >= 2 ? s.replace(/\bCancer\b/g, "Cự Giải") : s;

const timBenhEn = (van: string) => {
  const s = boCungCancer(van.normalize("NFC"));
  const benh = [...new Set([...s.matchAll(TEN_BENH_EN)].map((m) => m[0].toLowerCase()))];
  const coTramCam = /\bdepression\b/i.test(s);
  const doanTramCam = coTramCam && DU_DOAN_TRAM_CAM_EN.test(s);
  return {
    chan: [...benh, ...(doanTramCam ? ["depression"] : [])],
    canh_bao: coTramCam && !doanTramCam ? ["depression"] : [],
  };
};

// Ký tự có dấu tiếng Việt lọt sang bản EN (trừ danh từ riêng văn hoá được phép như "Tết", "Đức Luân").
const DAU_VIET = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const BO_DANH_TU_VIET_CHO_PHEP = /(?<![\p{L}\p{N}])(?:Tết|Đức Luân|Tiếng Việt)(?![\p{L}\p{N}])/giu;

// Khớp TRỌN TỪ: "ung thư" không được khớp "cung thường", "dùng thường" (2026-11-06: hai bài bị chặn oan).
const thoatRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Cụm cấm mà bài CẢNH BÁO người đọc cũng dùng ("nếu nơi nào bắt bạn mua vật phẩm giải hạn, hãy dừng lại", "không cần mua vật
// phẩm"): bỏ qua khi ngay trước nó (cách tối đa 2 chữ) là lời ngăn / ép buộc. Chỉ áp cho cụm khai báo ở đây — cụm khác khớp như cũ.
// Cụm cấm mà bài CẢNH BÁO người đọc cũng nhắc tới ("họ hứa chắc chắn giàu lên, trúng số", "nếu nơi nào bắt bạn mua vật phẩm giải hạn,
// hãy dừng lại"). RY-3 (2026-11-29): bỏ qua khi trong CÙNG CÂU, ngay trước cụm đó (≤ 90 ký tự) có lời cảnh báo / ngăn / thuật lại lời
// hứa của người khác. Lời mời làm theo ("hãy mua vật phẩm này", "chợ hợp với người muốn mua vật phẩm") vẫn bị chặn.
const KHI_CANH_BAO = new Set(["xổ số", "lô đề", "số đề", "trúng số", "bùa", "cúng sao", "dâng sao", "chữa bệnh", "chữa khỏi"]);
const LOI_CANH_BAO = new RegExp(`(?:^|[^\\p{L}\\p{N}])(?:${[
  "bắt", "ép", "buộc", "không", "đừng", "chẳng", "tránh", "khỏi", "hứa", "hứa hẹn", "cam kết", "quảng cáo", "khoe", "tự xưng", "tự nhận",
  "lừa", "thổi phồng", "rao", "chiêu trò", "dấu hiệu", "cảnh báo", "cảnh giác", "đừng tin", "nói rằng", "tuyên bố", "mời chào",
].map((c) => thoatRe(chuanCum(c))).join("|")})(?![\\p{L}\\p{N}])`, "u");
// BV-1 (audit blog VI 2026-12): cụm sáo rỗng hay gặp ở bài máy viết (NotFair / RankYak) — một cụm thì bình thường, từ 3 cụm
// khác nhau trở lên mới cảnh báo (bài đọc như văn mẫu). Chỉ cảnh báo, không chặn; danh sách cụm NHIỀU chữ để không bắt oan.
export const GIONG_AI_VI = ["hãy nhớ rằng", "điều quan trọng là", "tiềm năng vô hạn", "vũ trụ gửi", "bước ngoặt định mệnh",
  "chìa khoá vàng", "phiên bản tốt nhất", "mở ra cánh cửa", "vững vàng tiến bước", "hãy tin rằng", "bạn xứng đáng",
  "đừng quên rằng", "thấu hiểu sâu sắc", "nuôi dưỡng tâm hồn", "kết nối sâu sắc", "ánh sáng bên trong", "con đường phía trước",
  "tấm gương phản chiếu", "sức mạnh nội tại", "điều kỳ diệu", "vượt qua mọi thử thách", "bản giao hưởng", "tần số rung động",
  "năng lượng vũ trụ", "hành trình khám phá", "đánh thức tiềm năng", "lăng kính", "tấm bản đồ", "không phải bản án",
  "không phải là bản án", "chìa khoá giúp", "hành trình thấu hiểu", "hãy cùng khám phá", "trong bài viết này"];
export const NGUONG_GIONG_AI_VI = 3;

const timCum = (van: string, ds: string[]) => {
  const v = chuanCum(van);
  return ds.filter((c) => {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${thoatRe(chuanCum(c))}(?![\\p{L}\\p{N}])`, "gu");
    for (const m of v.matchAll(re)) {
      if (!KHI_CANH_BAO.has(c)) return true;
      const truoc = v.slice(Math.max(0, m.index! - 90), m.index!).split(/[.!?;\n]/).pop() ?? "";
      if (!LOI_CANH_BAO.test(truoc)) return true;
    }
    return false;
  });
};

// ------------------------------------------------------------------ kiểm định

/** Dưới số chữ này (bài không phải tin tức) → lỗi chặn xuất bản. */
export const TOI_THIEU_CHU = 450;

const TRONG_SO: Record<string, number> = {
  tieu_de: 3, meta_title: 2, meta_description: 3, slug: 2, tu_khoa: 2, tu_khoa_tieu_de: 2, tu_khoa_mo_ta: 1,
  tu_khoa_doan_dau: 2, tu_khoa_h2: 1, mat_do_tu_khoa: 1, do_dai: 3, tieu_de_phu: 2, h1_than_bai: 1,
  thu_tu_tieu_de: 1, lien_ket_noi_bo: 2, cta_cong_cu: 1, anh_bia: 2, alt_anh: 2, doan_dai: 1,
  tra_loi_nhanh: 3, hoi_dap: 3, tieu_de_cau_hoi: 1, nguon: 2, cau_truc: 1, dinh_nghia: 1,
  ky_ten: 1, chuyen_gia: 1, tieng_viet: 1, kieu_dau: 1, giong_ai: 1,
};
const HE_SO: Record<MucDo, number> = { dat: 1, canh_bao: 0.3, loi: 0 };

export function kiemDinhBai(bai: BaiKiem): KetQuaKiem {
  const muc: MucKiem[] = [];
  const them = (ma: string, nhom: Nhom, muc_do: MucDo, thong_diep: string, chan = false) =>
    muc.push({ ma, nhom, muc_do, thong_diep, ...(chan ? { chan: true } : {}) });

  const en = laTiengAnh(bai.ngon_ngu, bai.locale);
  // Dữ liệu đến từ form đang gõ dở → mọi trường có thể sai kiểu; ép về chuỗi/mảng an toàn.
  const meta = bai.meta && typeof bai.meta === "object" ? bai.meta : {};
  const tieuDe = chuoi(bai.tieu_de).startsWith(TIEU_DE_TAM) ? "" : chuoi(bai.tieu_de);
  const metaTitle = chuoi(meta.title) || tieuDe;
  const moTa = chuoi(meta.description) || chuoi(bai.mo_ta_ngan);
  const slug = chuoi(bai.slug);
  const tk = chuoi(bai.tu_khoa_chinh);
  const tkK = boDau(tk);
  const tkLoi = en ? tkK : tkK.replace(/\s+la gi\s*\??$/, "");
  const d = docLexical(bai.noi_dung);
  const hoiDap = mang<{ cau_hoi?: unknown; tra_loi?: unknown }>(bai.hoi_dap).filter((h) => chuoi(h?.cau_hoi) && chuoi(h?.tra_loi));
  const nguon = mang<{ ten?: unknown }>(bai.nguon).filter((n) => chuoi(n?.ten));
  const tln = chuoi(bai.tra_loi_nhanh);

  // ---------------- SEO
  if (!tieuDe) them("tieu_de", "seo", "loi", "Chưa có tiêu đề bài (H1).", true);
  else if (tieuDe.length < 20 || tieuDe.length > 70)
    them("tieu_de", "seo", "canh_bao", `Tiêu đề ${tieuDe.length} ký tự — nên 20–70 để vừa kết quả tìm kiếm.`);
  else them("tieu_de", "seo", "dat", `Tiêu đề ${tieuDe.length} ký tự.`);

  if (!metaTitle) them("meta_title", "seo", "loi", "Chưa có tiêu đề SEO.");
  else if (metaTitle.length > 60 || metaTitle.length < 30)
    them("meta_title", "seo", "canh_bao", `Tiêu đề SEO ${metaTitle.length} ký tự — nên 30–60 (Google cắt khoảng 60).`);
  else them("meta_title", "seo", "dat", `Tiêu đề SEO ${metaTitle.length} ký tự.`);

  if (!moTa) them("meta_description", "seo", "canh_bao", "Chưa có mô tả SEO (meta description) — Google sẽ tự cắt một đoạn.");
  else if (moTa.length < 70 || moTa.length > 160)
    them("meta_description", "seo", "canh_bao", `Mô tả SEO ${moTa.length} ký tự — nên 70–160.`);
  else them("meta_description", "seo", "dat", `Mô tả SEO ${moTa.length} ký tự.`);

  if (!slug) them("slug", "seo", "canh_bao", "Chưa có đường dẫn (slug).");
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 75)
    them("slug", "seo", "canh_bao", "Đường dẫn nên viết thường, không dấu, nối bằng gạch ngang, dưới 75 ký tự.");
  else them("slug", "seo", "dat", `Đường dẫn ${en ? "/en/blog" : "/blog"}/${slug}`);

  if (!tk) them("tu_khoa", "seo", "canh_bao", "Chưa đặt từ khoá chính — đặt để kiểm tiêu đề, mô tả, đoạn mở đầu.");
  else {
    them("tu_khoa", "seo", "dat", `Từ khoá chính: "${tk}".`);
    const coDu = (s: string) => boDau(s).includes(tkK);
    // Từ khoá dạng câu hỏi "X là gì" (BV-1): tiêu đề phải mang cả câu hỏi; mô tả, đoạn mở đầu, tiêu đề phụ, mật độ chỉ cần
    // phần lõi "X" — câu trả lời viết "X là …", không ai lặp lại "X là gì" trong thân bài. Mật độ vẫn đo cả cụm (bài nói về X
    // tự nhiên lặp X rất nhiều — đo lõi sẽ báo "lặp quá dày" oan).
    const co = (s: string) => boDau(s).includes(tkLoi);
    them("tu_khoa_tieu_de", "seo", coDu(tieuDe) || coDu(metaTitle) ? "dat" : "canh_bao",
      coDu(tieuDe) || coDu(metaTitle) ? "Từ khoá có trong tiêu đề." : "Từ khoá chưa có trong tiêu đề.");
    them("tu_khoa_mo_ta", "seo", moTa && co(moTa) ? "dat" : "canh_bao",
      moTa && co(moTa) ? "Từ khoá có trong mô tả SEO." : "Từ khoá chưa có trong mô tả SEO.");
    const dau120 = d.van.split(/\s+/).slice(0, 120).join(" ");
    them("tu_khoa_doan_dau", "seo", co(dau120) ? "dat" : "canh_bao",
      co(dau120) ? "Từ khoá xuất hiện ngay đoạn mở đầu." : "Nhắc từ khoá trong khoảng 100 chữ đầu.");
    const h2 = d.tieuDe.filter((h) => h.tag === "h2" || h.tag === "h3");
    them("tu_khoa_h2", "seo", h2.some((h) => co(h.text)) ? "dat" : "canh_bao",
      h2.some((h) => co(h.text)) ? "Từ khoá có trong một tiêu đề phụ." : "Đưa từ khoá (hoặc biến thể) vào ít nhất một H2/H3.");
    if (d.soTu > 0) {
      const lan = boDau(d.van).split(tkK).length - 1;
      const matDo = (lan * Math.max(1, demTu(tk))) / d.soTu;
      them("mat_do_tu_khoa", "seo", matDo > 0.03 ? "canh_bao" : "dat",
        matDo > 0.03 ? `Từ khoá lặp quá dày (${(matDo * 100).toFixed(1)}%) — viết tự nhiên, dùng từ đồng nghĩa.`
          : `Mật độ từ khoá ${(matDo * 100).toFixed(1)}%.`);
    }
  }

  if (d.soTu === 0) them("do_dai", "seo", "loi", "Thân bài đang trống.");
  else if (d.soTu < TOI_THIEU_CHU && bai.loai_bai !== "tin_tuc")
    // BLOG-12 (2026-11-29): 12 bài ~230–345 chữ lên /blog cùng ngày → trang mỏng, Google coi là nội dung kém; chặn xuất bản.
    them("do_dai", "seo", "loi", `Bài chỉ ${d.soTu} chữ — dưới ${TOI_THIEU_CHU} chữ là trang mỏng, không xuất bản được. Viết thêm ví dụ, các bước làm, lưu ý (mục tiêu từ 600 chữ).`, true);
  else if (d.soTu < 600)
    them("do_dai", "seo", "canh_bao", `Bài ${d.soTu} chữ — bài hướng dẫn nên từ 600 chữ để trả lời đủ ý.`);
  else them("do_dai", "seo", "dat", `Bài ${d.soTu} chữ.`);

  if (d.soTu > 0) {
    const soH2 = d.tieuDe.filter((h) => h.tag === "h2").length;
    them("tieu_de_phu", "seo", d.soTu >= 500 && soH2 < 2 ? "canh_bao" : "dat",
      d.soTu >= 500 && soH2 < 2 ? "Chia bài bằng ít nhất 2 tiêu đề H2 (mục lục, AI trích đoạn dễ hơn)." : `${soH2} tiêu đề H2.`);
    const h1 = d.tieuDe.some((h) => h.tag === "h1");
    them("h1_than_bai", "seo", h1 ? "canh_bao" : "dat",
      h1 ? "Thân bài có H1 — trang chỉ nên có một H1 (là tiêu đề bài). Đổi thành H2." : "Không có H1 thừa trong thân bài.");
    let truoc = 1, nhay = false;
    for (const h of d.tieuDe) {
      const cap = Number(h.tag.replace(/\D/g, "")) || 2;
      if (cap > truoc + 1) nhay = true;
      truoc = cap;
    }
    them("thu_tu_tieu_de", "seo", nhay ? "canh_bao" : "dat",
      nhay ? "Tiêu đề nhảy cấp (vd H2 → H4) — giữ thứ tự H2 → H3 → H4." : "Thứ tự tiêu đề hợp lệ.");
    const trong = d.lienKetTrong.length;
    them("lien_ket_noi_bo", "seo", trong >= 2 ? "dat" : "canh_bao",
      trong >= 2 ? `${trong} liên kết nội bộ.` : `Mới ${trong} liên kết nội bộ — nên ít nhất 2 (trang kiến thức, từ điển, công cụ).`);
    const cc = d.lienKetTrong.some((u) => (en ? CONG_CU_EN.test(u) || CONG_CU.test(u) : CONG_CU.test(u)));
    them("cta_cong_cu", "seo", cc ? "dat" : "canh_bao",
      cc ? "Có liên kết tới công cụ (người đọc thử ngay được)."
        : en ? "Thêm liên kết tới một công cụ bản Anh (vd /en/numerology, /en/bazi, /en/zi-wei-dou-shu)."
          : "Thêm liên kết tới một công cụ (vd /than-so, /tu-vi) để người đọc tự xem.");
    them("alt_anh", "seo", d.anhThieuAlt ? "canh_bao" : "dat",
      d.anhThieuAlt ? `${d.anhThieuAlt} ảnh thiếu mô tả (alt).` : d.anh ? `${d.anh} ảnh đều có alt.` : "Không có ảnh trong thân bài.");
    them("doan_dai", "seo", d.doanDaiNhat > 150 ? "canh_bao" : "dat",
      d.doanDaiNhat > 150 ? `Có đoạn ${d.doanDaiNhat} chữ — tách đoạn dưới 150 chữ cho dễ đọc trên điện thoại.`
        : "Độ dài đoạn văn dễ đọc.");
  }
  const coAnh = Boolean(bai.anh_bia || meta.image);
  them("anh_bia", "seo", coAnh ? "dat" : "canh_bao",
    coAnh ? "Có ảnh bìa / ảnh chia sẻ." : "Chưa có ảnh bìa — thẻ chia sẻ Facebook/Zalo sẽ dùng ảnh mặc định.");

  // ---------------- GEO / AI SEO
  const soTuTln = demTu(tln);
  if (!tln) them("tra_loi_nhanh", "geo", "canh_bao", "Chưa có \"Trả lời nhanh\" — đoạn 40–80 chữ trả lời thẳng câu hỏi chính, AI hay trích đoạn này.");
  else if (soTuTln < 25 || soTuTln > 90)
    them("tra_loi_nhanh", "geo", "canh_bao", `Trả lời nhanh ${soTuTln} chữ — nên 40–80 chữ, đủ ý trong một đoạn.`);
  else them("tra_loi_nhanh", "geo", "dat", `Trả lời nhanh ${soTuTln} chữ.`);

  if (hoiDap.length >= 3) them("hoi_dap", "geo", "dat", `${hoiDap.length} câu hỏi đáp (xuất FAQPage).`);
  else them("hoi_dap", "geo", "canh_bao", `Mới ${hoiDap.length} câu hỏi đáp — nên 3–6 câu người đọc hay hỏi.`);

  if (d.tieuDe.length) {
    const ok = d.tieuDe.some((h) => (en ? CAU_HOI_EN : CAU_HOI).test(h.text)) || hoiDap.length > 0;
    them("tieu_de_cau_hoi", "geo", ok ? "dat" : "canh_bao",
      ok ? "Có tiêu đề dạng câu hỏi."
        : en ? "Đặt ít nhất một tiêu đề phụ dạng câu hỏi (\"What is …?\", \"How does …?\")."
          : "Đặt ít nhất một tiêu đề phụ dạng câu hỏi (\"… là gì?\", \"Vì sao …?\").");
  } else if (d.soTu > 0) them("tieu_de_cau_hoi", "geo", "canh_bao", "Chưa có tiêu đề phụ dạng câu hỏi.");

  them("nguon", "geo", nguon.length ? "dat" : "canh_bao",
    nguon.length ? `${nguon.length} nguồn tham khảo.` : "Chưa ghi nguồn — ghi sách / trường phái tham khảo (không ghi thư viện phần mềm).");
  if (d.soTu > 0) {
    them("cau_truc", "geo", d.danhSach + d.bang > 0 ? "dat" : "canh_bao",
      d.danhSach + d.bang > 0 ? "Có danh sách/bảng (dễ trích)." : "Thêm một danh sách hoặc bảng tóm tắt ý chính.");
  }
  if (tk && d.doanDau) {
    const ok = boDau(d.doanDau).includes(tkLoi) && (en ? /\b(?:is|are|refers to|means)\b/i : / là /i).test(d.doanDau);
    them("dinh_nghia", "geo", ok ? "dat" : "canh_bao",
      ok ? "Đoạn mở đầu định nghĩa rõ chủ đề." : en ? `Mở bài bằng câu định nghĩa: "${tk} is …".` : `Mở bài bằng câu định nghĩa: "${tk} là …".`);
  }

  // ---------------- E-E-A-T (EEAT-1, BM-1, DX-1)
  const ky = bai.ky_ten || "ban_bien_tap";
  if (ky === "tham_dinh") {
    const thieu = [!bai.nguoi_tham_dinh && "người thẩm định", !bai.ngay_tham_dinh && "ngày thẩm định",
      !bai.xac_nhan_tham_dinh && "ô xác nhận chuyên gia đã đọc và duyệt"].filter(Boolean);
    if (thieu.length) them("tham_dinh", "eeat", "loi", `Ký "Thẩm định" nhưng thiếu: ${thieu.join(", ")}.`, true);
    else them("ky_ten", "eeat", "dat", "Bài ghi chuyên gia thẩm định (có ngày).");
  } else if (ky === "tac_gia") {
    if (!bai.tac_gia) them("tac_gia", "eeat", "loi", "Ký \"Tác giả\" nhưng chưa chọn tác giả.", true);
    else them("ky_ten", "eeat", "dat", "Bài do chuyên gia tự viết, đứng tên tác giả.");
  } else them("ky_ten", "eeat", "dat", "Bài đứng tên Ban biên tập · Chủ biên duyệt xuất bản.");
  them("chuyen_gia", "eeat", ky === "ban_bien_tap" ? "canh_bao" : "dat",
    ky === "ban_bien_tap" ? "Gợi ý: nhờ chuyên gia đọc và thẩm định để bài có chữ ký chuyên môn."
      : "Có chữ ký chuyên môn.");

  // ---------------- Ranh giới nội dung
  const toanVan = [tieuDe, metaTitle, moTa, chuoi(bai.mo_ta_ngan), tln, d.van,
    ...hoiDap.flatMap((h) => [chuoi(h.cau_hoi), chuoi(h.tra_loi)])].join("\n");
  if (en) {
    const camEn = timLuatEn(toanVan, CAM_CHAN_EN);
    if (camEn.length) them("vung_cam", "noi_dung", "loi", `Ngoài ranh giới nội dung (EN): ${camEn.map((c) => `"${c}"`).join(", ")}.`, true);
    else them("vung_cam", "noi_dung", "dat", "Không có cụm cấm / phán quyết tiếng Anh.");
    const muaEn = goiYMuaEn(toanVan);
    if (muaEn.length) them("vat_pham_en", "noi_dung", "loi",
      `Cấm gợi ý mua / đeo vật phẩm đổi vận (NL-1 EN): ${muaEn.map((c) => `"${c}"`).join(", ")}.`, true);
    const benhEn = timBenhEn(toanVan);
    if (benhEn.chan.length) them("ten_benh", "noi_dung", "loi",
      `Tên bệnh cấm (EN): ${benhEn.chan.map((c) => `"${c}"`).join(", ")} — dùng lời phòng ngừa + "not medical advice — see a doctor".`, true);
    if (benhEn.canh_bao.length) them("ten_benh_ho_tro", "noi_dung", "canh_bao",
      `Có "${benhEn.canh_bao.join('", "')}" — chỉ nhắc khi giải thích hoặc khuyên gặp bác sĩ, không dự đoán.`);
    const giongAiEn = timLuatEn(toanVan, GIONG_AI_EN.map((re) => ({ re })));
    if (giongAiEn.length) them("giong_ai_en", "noi_dung", "loi",
      `Cụm giọng AI bị cấm (EN): ${giongAiEn.map((c) => `"${c}"`).join(", ")} — viết tiếng Anh tự nhiên, trực tiếp.`, true);
  } else {
    const cam = timCum(toanVan, CAM_CHAN);
    if (cam.length) them("vung_cam", "noi_dung", "loi", `Ngoài ranh giới nội dung: ${cam.map((c) => `"${c}"`).join(", ")}.`, true);
    else them("vung_cam", "noi_dung", "dat", "Không có nội dung ngoài ranh giới.");
    const benh = timBenh(toanVan);
    if (benh.chan.length) them("ten_benh", "noi_dung", "loi", LOI_TEN_BENH(benh.chan), true);
    if (benh.canh_bao.length) them("ten_benh_ho_tro", "noi_dung", "canh_bao", LOI_BENH_HO_TRO(benh.canh_bao));
    const nhay = timCum(toanVan, NHAY_CAM);
    if (nhay.length) them("nhay_cam", "noi_dung", "canh_bao",
      `Có cụm nhạy cảm ${nhay.map((c) => `"${c}"`).join(", ")} — đọc lại: chỉ giải thích, không khuyên làm, không doạ.`);
    const ai = timCum(toanVan, GIONG_AI_VI);
    if (d.soTu > 0) them("giong_ai", "noi_dung", ai.length >= NGUONG_GIONG_AI_VI ? "canh_bao" : "dat",
      ai.length >= NGUONG_GIONG_AI_VI ? `Giọng văn mẫu (${ai.length} cụm): ${ai.map((c) => `"${c}"`).join(", ")} — viết lại bằng ý cụ thể, ví dụ thật.`
        : "Không thấy giọng văn mẫu.");
    const phan = timCum(toanVan, GIONG_PHAN);
    them("giong_phan", "noi_dung", phan.length ? "canh_bao" : "dat",
      phan.length ? `Giọng phán quyết: ${phan.map((c) => `"${c}"`).join(", ")} — viết giọng tham khảo ("thường được mô tả là").`
        : "Giọng tham khảo, không phán.");
  }
  const lienHe = LIEN_HE_CHU.test(toanVan) || d.lienKetNgoai.some((u) => /^(mailto|tel|sms):/i.test(u) || /zalo\.me/i.test(u));
  // RY-3 (2026-11-29, chủ dự án): bài được phép có email / số điện thoại / Zalo (vd bài giới thiệu nơi tư vấn) — chỉ nhắc đọc lại.
  if (lienHe) them("lien_he", "noi_dung", "canh_bao", "Có số điện thoại, email, Zalo hoặc link liên hệ riêng — kiểm tra thông tin đúng và còn dùng được.");
  if (d.van.includes("[Ảnh chưa nhập")) them("anh_chua_nhap", "noi_dung", "loi",
    "Còn đoạn \"[Ảnh chưa nhập …]\" (ảnh bài NotFair chưa vào Thư viện ảnh) — tải ảnh lên rồi chèn thay đoạn đó.", true);
  // CMS-14: bản cập nhật sang năm mới còn đoạn máy đánh dấu → chưa cho lên web.
  const canDoc = toanVan.split(DAU_CAN_DOC).length - 1;
  if (canDoc) them("can_doc_nam", "noi_dung", "loi",
    `Còn ${canDoc} chỗ có dấu "${DAU_CAN_DOC}…]" — đọc, sửa đoạn đó rồi xoá dòng đánh dấu.`, true);
  const amSai = soatNgayAm(toanVan);
  if (amSai.length) them("ngay_am", "noi_dung", "canh_bao",
    `Ngày của tháng âm bị lệch: ${amSai.slice(0, 4).map((x) => `"${x.viet}" đúng là ${x.dung}`).join("; ")}${amSai.length > 4 ? ` và ${amSai.length - 4} mốc nữa` : ""} (lịch Việt Nam).`);
  const noiBo = (en ? TEN_NOI_BO_EN : TEN_NOI_BO).flatMap((r) => toanVan.match(new RegExp(r.source, r.flags + "g")) ?? []);
  if (noiBo.length) them("ten_noi_bo", "noi_dung", "loi",
    `Có tên nội bộ không được công khai: ${[...new Set(noiBo)].join(", ")} — ghi nguồn kiểu sách/trường phái.`, true);

  // ---------------- BLOG-3: bài trao đổi NotFair — đối tác kiểm tra link trong bài; xoá link = vi phạm thoả thuận trao đổi.
  const goc = Array.isArray(bai.notfair_lien_ket) ? bai.notfair_lien_ket.filter((u): u is string => typeof u === "string") : [];
  if (goc.length) {
    const con = new Set(d.lienKetNgoai.map((u) => u.replace(/\/+$/, "")));
    const mat = goc.filter((u) => !con.has(u.replace(/\/+$/, "")));
    them("backlink_notfair", "seo", mat.length ? "loi" : "dat", mat.length
      ? `Bài trao đổi NotFair: đã xoá/đổi ${mat.length} link của đối tác (${mat.slice(0, 3).join(", ")}${mat.length > 3 ? "…" : ""}) — giữ nguyên link và chữ gắn link, nếu không bài có thể bị NotFair đánh trượt kiểm tra.`
      : "Giữ đủ link của bài trao đổi NotFair.");
  }

  // ---------------- Tiếng Việt / kiểm rò tiếng Việt ở bản EN
  if (en) {
    const sachTenRieng = toanVan.normalize("NFC").replace(BO_DANH_TU_VIET_CHO_PHEP, "");
    const lotViet = DAU_VIET.test(sachTenRieng);
    them("con_tieng_viet", "noi_dung", lotViet ? "loi" : "dat",
      lotViet ? "Bài tiếng Anh còn sót chữ tiếng Việt có dấu — kiểm tra và viết lại bằng tiếng Anh."
        : "Không sót chữ tiếng Việt có dấu.", lotViet);
  } else {
    const toHop = TO_HOP.test(toanVan) || TO_HOP.test(slug) || TO_HOP.test(tk);
    them("tieng_viet", "noi_dung", toHop ? "canh_bao" : "dat",
      toHop ? "Có chữ dạng tổ hợp (thường do dán từ Word/Mac) — hệ thống tự chuẩn hoá NFC khi lưu."
        : "Chữ tiếng Việt chuẩn (NFC).");
    const kd = demKieuDau(toanVan);
    if (kd.moi && kd.cu) them("kieu_dau", "noi_dung", "canh_bao",
      `Bài trộn hai kiểu bỏ dấu (${kd.moi} chữ kiểu "hoà, thuỷ", ${kd.cu} chữ kiểu "hòa, thủy") — site dùng kiểu "hoà, thuỷ", nên thống nhất.`);
    else them("kieu_dau", "noi_dung", "dat", kd.cu ? "Thống nhất một kiểu bỏ dấu (kiểu \"hòa, thủy\")." : "Thống nhất một kiểu bỏ dấu.");
  }

  // ---------------- điểm
  let co = 0, tong = 0;
  for (const m of muc) {
    const w = TRONG_SO[m.ma] ?? 0;
    tong += w;
    co += w * HE_SO[m.muc_do];
  }
  const loi_chan = muc.filter((m) => m.chan);
  let diem = tong ? Math.round((100 * co) / tong) : 0;
  if (loi_chan.length) diem = Math.min(diem, 40);
  return { diem, muc, loi_chan };
}

// ------------------------------------------------------------------ ranh giới cho ô tự do (ND — "Trang website", chân trang)

// DX-1 / EEAT-1: ô tự do không được tự nhận "đã thẩm định" — chữ ký thẩm định chỉ đến từ sổ thẩm định / bài có xác nhận.
const KHAI_THAM_DINH = [/(?:đã|được)\s+(?:chuyên\s+gia\s+)?thẩm\s+định/iu, /thẩm\s+định\s+bởi/iu,
  /chuyên\s+gia\s+(?:\S+\s+){0,4}(?:đã\s+)?(?:duyệt|kiểm\s+duyệt|xác\s+nhận)/iu];
const KHAI_THAM_DINH_EN = [
  /\b(?:expert[- ]reviewed|reviewed by (?:an? )?expert|verified by (?:an? )?expert|medically reviewed|certified by (?:an? )?(?:master|expert))\b/i,
];
// SAO-2: lời mời / nút kêu gọi không doạ, không đếm ngược giả.
const DOA = ["xui xẻo", "tai hoạ", "hạn nặng", "kẻo", "nếu không sẽ", "chỉ còn", "sắp hết", "hết hạn trong", "đếm ngược",
  "cơ hội cuối", "duy nhất hôm nay"];
const DOA_EN = ["bad luck", "misfortune", "disaster", "before it's too late", "last chance", "only today", "expires in",
  "countdown", "limited spots", "spots left"];

/** Ranh giới nội dung cho chữ CMS NGOÀI bài viết (trang website, mẫu cụm, chân trang). Lỗi chặn (chan: true):
 *  vùng cấm, số điện thoại/email/Zalo gõ tay, tên nội bộ (BM-1), tự nhận "đã thẩm định" (trừ khi `choThamDinh`),
 *  doạ/đếm ngược (khi `loiMoi`). Hỗ trợ `locale: "en"` (hoặc `ngonNgu: "en"`). */
export function kiemRanhGioi(
  van: string,
  { choThamDinh = false, loiMoi = false, locale, ngonNgu }: { choThamDinh?: boolean; loiMoi?: boolean; locale?: string | null; ngonNgu?: string | null } = {},
): MucKiem[] {
  const muc: MucKiem[] = [];
  const them = (ma: string, muc_do: MucDo, thong_diep: string, chan = false) =>
    muc.push({ ma, nhom: "noi_dung", muc_do, thong_diep, ...(chan ? { chan: true } : {}) });
  const en = laTiengAnh(ngonNgu, locale);

  const lienHeNoiBo = () => {
    if (LIEN_HE_CHU.test(van)) them("lien_he", "loi", "Có số điện thoại, email hoặc Zalo gõ tay — thông tin liên hệ lấy từ cấu hình đơn vị vận hành, không gõ vào ô chữ.", true);
    const noiBo = (en ? TEN_NOI_BO_EN : TEN_NOI_BO).flatMap((r) => van.match(new RegExp(r.source, r.flags + "g")) ?? []);
    if (noiBo.length) them("ten_noi_bo", "loi", `Có tên nội bộ không được công khai: ${[...new Set(noiBo)].join(", ")}.`, true);
  };

  if (en) {
    lienHeNoiBo();
    const camEn = timLuatEn(van, CAM_CHAN_EN);
    if (camEn.length) them("vung_cam", "loi", `Ngoài ranh giới nội dung (EN): ${camEn.map((c) => `"${c}"`).join(", ")}.`, true);
    const muaEn = goiYMuaEn(van);
    if (muaEn.length) them("vat_pham_en", "loi", `Cấm gợi ý mua / đeo vật phẩm đổi vận (NL-1 EN): ${muaEn.map((c) => `"${c}"`).join(", ")}.`, true);
    const giongAiEn = timLuatEn(van, GIONG_AI_EN.map((re) => ({ re })));
    if (giongAiEn.length) them("giong_ai_en", "loi", `Cụm giọng AI bị cấm (EN): ${giongAiEn.map((c) => `"${c}"`).join(", ")}.`, true);
    if (!choThamDinh && KHAI_THAM_DINH_EN.some((r) => r.test(van.normalize("NFC")))) {
      them("tham_dinh_gia", "loi", "Không ghi \"expert-reviewed\" / \"medically reviewed\" ở ô tự do — chữ ký thẩm định chỉ có trên trang chuyên gia đã đọc và duyệt.", true);
    }
    if (loiMoi) {
      const doaEn = timCum(van, DOA_EN);
      if (doaEn.length) them("doa", "loi", `Lời mời không doạ, không đếm ngược (EN): ${doaEn.map((c) => `"${c}"`).join(", ")}.`, true);
    }
    const benhEn = timBenhEn(van);
    if (benhEn.chan.length) them("ten_benh", "loi", `Tên bệnh cấm (EN): ${benhEn.chan.map((c) => `"${c}"`).join(", ")}.`, true);
    if (benhEn.canh_bao.length) them("ten_benh_ho_tro", "canh_bao", `Có "${benhEn.canh_bao.join('", "')}" — chỉ nhắc khi giải thích hoặc hướng tới hỗ trợ.`);
    const sachTenRieng = van.normalize("NFC").replace(BO_DANH_TU_VIET_CHO_PHEP, "");
    if (DAU_VIET.test(sachTenRieng)) {
      them("con_tieng_viet", "loi", "Nội dung tiếng Anh còn sót chữ tiếng Việt có dấu.", true);
    }
    return muc;
  }

  const cam = timCum(van, CAM_CHAN);
  if (cam.length) them("vung_cam", "loi", `Ngoài ranh giới nội dung: ${cam.map((c) => `"${c}"`).join(", ")}.`, true);
  lienHeNoiBo();   // thứ tự mục của chữ tiếng Việt giữ như trước khi có bản tiếng Anh: vùng cấm → liên hệ → tên nội bộ
  if (!choThamDinh && KHAI_THAM_DINH.some((r) => r.test(van.normalize("NFC")))) {
    them("tham_dinh_gia", "loi", "Không ghi \"đã thẩm định\" / \"chuyên gia đã duyệt\" ở ô tự do — chữ ký thẩm định chỉ có trên trang chuyên gia đã đọc và duyệt.", true);
  }
  if (loiMoi) {
    const doa = timCum(van, DOA);
    if (doa.length) them("doa", "loi", `Lời mời không doạ, không đếm ngược: ${doa.map((c) => `"${c}"`).join(", ")}.`, true);
  }
  const benh = timBenh(van);
  if (benh.chan.length) them("ten_benh", "loi", LOI_TEN_BENH(benh.chan), true);
  if (benh.canh_bao.length) them("ten_benh_ho_tro", "canh_bao", LOI_BENH_HO_TRO(benh.canh_bao));
  const nhay = timCum(van, NHAY_CAM);
  if (nhay.length) them("nhay_cam", "canh_bao", `Có cụm nhạy cảm ${nhay.map((c) => `"${c}"`).join(", ")} — chỉ giải thích, không khuyên làm, không doạ.`);
  const phan = timCum(van, GIONG_PHAN);
  if (phan.length) them("giong_phan", "canh_bao", `Giọng phán quyết: ${phan.map((c) => `"${c}"`).join(", ")}.`);
  return muc;
}

/** Đường dẫn trong site (cùng luật với Điều hướng chân trang): bắt đầu "/", không "//" hay "/\". */
export const laDuongTrongSite = (v: unknown) => typeof v === "string" && /^\/(?![/\\])[^\s\\]*$/.test(v);
