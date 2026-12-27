// ND-7 — "Chữ trên trang": mỗi đoạn chữ cố định của một trang (nhãn, tiêu đề mục, chip, bảng so sánh…) có một KHOÁ và
// chữ mặc định trong BẢNG CHỮ của trang (web/lib/chu/*.ts — nguồn duy nhất, trang đọc chữ qua bảng này). Sổ trang gửi bảng
// chữ cho CMS (mac_dinh.chu) để hiện chữ gốc; CMS lưu chữ thay ở ô `chu` = { khoá: chữ }. Web: chữ CMS > chữ mặc định.
// Chữ thuần (React tự thoát ký tự); `*đoạn*` = đoạn nhấn (màu nhấn của chỗ đó); `{bien}` = giá trị trang cấp (vd tên mảng).
// Thuần dữ liệu — dùng được ở máy chủ lẫn trình duyệt. Thiết kế: docs/KIEN-TRUC-NOI-DUNG-TRANG.md mục 10.

export type MucChu = {
  /** Mô tả cho người sửa (vd "Chip 1 dưới lời dẫn"). */ nhan: string;
  mac_dinh: string;
  /** EN-ALL: chữ mặc định TIẾNG ANH của cùng khoá (viết từ nghĩa, không dịch sát). Bảng đã mở bản Anh thì MỌI khoá phải
   *  có (e2e/en-nen.spec.ts) — thiếu thì trang Anh hiện chuỗi rỗng + cảnh báo, không bao giờ rơi về chữ Việt. */ en?: string;
  /** Giới hạn ký tự (mặc định 300). */ toi_da?: number;
  /** Nhóm hiển thị trong CMS (vd "Đầu trang", "Bảng so sánh"). */ nhom?: string;
  /** Mục chọn (vd cỡ chữ): CMS hiện danh sách chọn thay ô gõ; web chỉ nhận đúng các giá trị này. `mac_dinh` là một trong số đó. */
  lua_chon?: readonly { gia_tri: string; nhan: string }[];
};
export type BangChu = Readonly<Record<string, MucChu>>;
/** Chữ CMS đã lưu: khoá → chữ thay. */
export type ChuCms = Readonly<Record<string, string>>;

export const TOI_DA_CHU = 300;
const KHOA = /^[a-z0-9_]+(\.[a-z0-9_]+)*$/;

/** Gộp nhiều bảng (bảng sau thắng khi trùng khoá). */
export const gopBang = (...ds: BangChu[]): BangChu => Object.assign({}, ...ds);

/** Lọc chữ CMS theo bảng: chỉ khoá có trong bảng, chuỗi không rỗng, bỏ thẻ HTML, cắt theo giới hạn. Không tin dữ liệu từ
 *  CMS (CMS cũng lọc khi lưu — đây là lớp thứ hai). */
export function locChu(bang: BangChu, cms: unknown): Record<string, string> {
  if (!cms || typeof cms !== "object" || Array.isArray(cms)) return {};
  const ra: Record<string, string> = {};
  for (const [k, v] of Object.entries(cms as Record<string, unknown>)) {
    const muc = bang[k];
    if (!muc || !KHOA.test(k) || typeof v !== "string") continue;
    if (muc.lua_chon) {
      if (v !== muc.mac_dinh && muc.lua_chon.some((o) => o.gia_tri === v)) ra[k] = v;
      continue;
    }
    const s = v.replace(/<[^>]*>/g, "").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, " ").trim().slice(0, muc.toi_da ?? TOI_DA_CHU).trim();
    if (s && s !== muc.mac_dinh) ra[k] = s;
  }
  return ra;
}

/** Bỏ thẻ HTML tới khi không còn gì để bỏ ("<scr<script>ipt>" không ghép lại thành thẻ), rồi bỏ nốt dấu "<" lẻ. Chữ ở đây
 *  vốn được React thoát ký tự khi hiển thị — đây là lớp lọc thứ hai. */
function boThe(v: string): string {
  let s = v, truoc: string;
  do { truoc = s; s = s.replace(/<[^>]*>/g, ""); } while (s !== truoc);
  return s.replace(/</g, "");
}

/** Như `locChu` nhưng so với chữ mặc định tiếng Anh (chữ CMS bản Anh). */
export function locChuEn(bang: BangChu, cms: unknown): Record<string, string> {
  if (!cms || typeof cms !== "object" || Array.isArray(cms)) return {};
  const ra: Record<string, string> = {};
  for (const [k, v] of Object.entries(cms as Record<string, unknown>)) {
    const muc = bang[k];
    if (!muc || muc.lua_chon || !KHOA.test(k) || typeof v !== "string") continue;
    const gon = boThe(v).replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, " ").trim().slice(0, muc.toi_da ?? TOI_DA_CHU).trim();
    // UI-6: câu ghép ("이 궁은 " + tên cung) cần dấu cách ở mép — giữ khi cả chữ mặc định lẫn chữ phủ đều có
    const s = gon && (/^ /.test(muc.en ?? "") && /^ /.test(v) ? " " : "") + gon + (/ $/.test(muc.en ?? "") && / $/.test(v) ? " " : "");
    if (s && s !== muc.en) ra[k] = s;
  }
  return ra;
}

/** Khoá của bảng CHƯA có chữ tiếng Anh (test dùng để chặn mở bản Anh khi còn thiếu). */
export const khoaThieuEn = (bang: BangChu): string[] => Object.keys(bang).filter((k) => !bang[k]!.lua_chon && !bang[k]!.en?.trim());

/** Thay {bien} bằng giá trị; biến không có giữ nguyên chữ. */
export const thayBienChu = (s: string, bien: Record<string, string> = {}) =>
  s.replace(/\{([a-z_]+)\}/g, (m, k: string) => (Object.hasOwn(bien, k) ? bien[k]! : m));

/** Hàm đọc chữ của một trang: `c("hero.chip_1")` → chữ CMS hoặc mặc định. Khoá lạ → chuỗi rỗng (bảng là nguồn duy nhất). */
export function taoChu<B extends BangChu>(bang: B, cms?: ChuCms | null, ngonNgu: "vi" | "en" = "vi") {
  if (ngonNgu === "en") {
    // EN-ALL: bản Anh đọc `en` của bảng (chữ CMS tiếng Anh truyền qua `cms` khi CMS có localization — GĐ 10). Không rơi về chữ Việt.
    const daEn = locChuEn(bang, cms);
    return (k: (keyof B & string) | (string & {}), bien?: Record<string, string>): string => {
      if (bang[k]?.en === undefined && process.env.NODE_ENV !== "production") console.warn(`[chu-trang] khoá chưa có chữ tiếng Anh: ${k}`);
      return thayBienChu(daEn[k] ?? bang[k]?.en ?? "", bien);
    };
  }
  const da = locChu(bang, cms);
  // Khoá sinh theo vòng lặp (vd `diem_mu.cau_${i}`) không suy được kiểu literal → nhận cả string; khoá sai thì chuỗi rỗng
  // (e2e/chu-trang.spec.ts kiểm mọi khoá trang dùng đều có trong bảng).
  return (k: (keyof B & string) | (string & {}), bien?: Record<string, string>): string => {
    if (!bang[k] && process.env.NODE_ENV !== "production") console.warn(`[chu-trang] khoá không có trong bảng: ${k}`);
    return thayBienChu(da[k] ?? bang[k]?.mac_dinh ?? "", bien);
  };
}
export type DocChu<B extends BangChu> = ReturnType<typeof taoChu<B>>;

/** "Bạn là *số mấy?*" → [{ chu: "Bạn là ", nhan: false }, { chu: "số mấy?", nhan: true }]. Dấu * lẻ giữ nguyên chữ. */
export function tachNhan(s: string): { chu: string; nhan: boolean }[] {
  const ra: { chu: string; nhan: boolean }[] = [];
  const re = /\*([^*\n]+)\*/g;
  let i = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > i) ra.push({ chu: s.slice(i, m.index), nhan: false });
    ra.push({ chu: m[1]!, nhan: true });
    i = m.index + m[0].length;
  }
  if (i < s.length) ra.push({ chu: s.slice(i), nhan: false });
  return ra;
}
/** Bỏ dấu nhấn (cho metadata, aria, chỗ chỉ nhận chữ thuần). */
export const boNhan = (s: string) => tachNhan(s).map((p) => p.chu).join("");

// ---------------------------------------------------------------- ND-7 đợt 2: "Hình trên trang"
/** Một chỗ đặt hình của trang: hình gốc là hình vẽ trong code (SVG, có chuyển động) — CMS cho thay bằng ảnh thư viện. */
export type MucHinh = {
  nhan: string;
  /** Mô tả hình gốc trong code (CMS hiện cho người sửa biết đang thay cái gì). */ mac_dinh: string;
  /** Gợi ý kích thước / tỉ lệ ảnh nên tải lên. */ goi_y: string;
  nhom?: string;
};
export type BangHinh = Readonly<Record<string, MucHinh>>;

/** Bảng chữ gửi CMS: chỉ nhãn + mặc định + giới hạn + nhóm (đúng dạng CMS đọc). */
export const bangChoCms = (bang: BangChu) =>
  Object.fromEntries(Object.entries(bang).map(([k, m]) => [k, { nhan: m.nhan, mac_dinh: m.mac_dinh, toi_da: m.toi_da ?? TOI_DA_CHU, ...(m.en ? { mac_dinh_en: m.en } : {}), ...(m.nhom ? { nhom: m.nhom } : {}), ...(m.lua_chon ? { lua_chon: m.lua_chon } : {}) }]));
