// Phân quyền CMS. Vai trò nằm trên tài khoản biên tập (collection bien-tap-vien):
//   quan_tri — mọi thứ, kể cả tài khoản;  chu_bien — xuất bản, ký thẩm định, chỉnh tính năng;
//   bien_tap — viết/sửa NHÁP, không xuất bản;  may_doc — khoá API cho web đọc bản nháp khi xem trước, không vào được admin;
//   cong_tac_vien — chuyên gia / người dùng đóng góp bài (lộ trình chuyên gia, docs/KE-HOACH-CHUYEN-GIA.md): chỉ thấy và
//   sửa NHÁP CỦA CHÍNH MÌNH, gửi duyệt; không xuất bản, không đổi chữ ký E-E-A-T, không sửa bài người khác.
import type { Access, FieldAccess, PayloadRequest, Where } from "payload";
import { cookieHopLe, docCookie } from "./lib/totp";

export const VAI_TRO = [
  { label: "Quản trị", value: "quan_tri" },
  { label: "Chủ biên", value: "chu_bien" },
  { label: "Biên tập viên", value: "bien_tap" },
  { label: "Cộng tác viên / chuyên gia", value: "cong_tac_vien" },
  { label: "Máy đọc (khoá API cho web)", value: "may_doc" },
] as const;
export type VaiTro = (typeof VAI_TRO)[number]["value"];

/** CMS-2: tài khoản này phải qua xác thực 2 bước? (đã tự bật, hoặc Quản trị/Chủ biên khi CMS_BAT_BUOC_MFA=1) */
export const canMfa = (u: { vai_tro?: string; mfa_bat?: boolean | null }) =>
  u.mfa_bat === true || (process.env.CMS_BAT_BUOC_MFA === "1" && (u.vai_tro === "quan_tri" || u.vai_tro === "chu_bien"));

/** Vai trò CÓ HIỆU LỰC. Cần MFA mà chưa có cookie cms-mfa hợp lệ → null (không quyền gì, kể cả vào admin — Payload đưa
 *  sang màn xác thực 2 bước). Không áp cho khoá API (Máy đọc của web) và script máy chủ (Local API KHÔNG kèm cookie /
 *  Authorization — lưu ý: trang admin của Payload cũng chạy qua Local API nhưng mang cookie trình duyệt → vẫn bị kiểm). */
export const vaiTro = (req: PayloadRequest): VaiTro | null => {
  const u = req.user as { id?: string | number; collection?: string; vai_tro?: VaiTro; mfa_bat?: boolean | null; _strategy?: string; _sid?: string } | null;
  if (!u || u.collection !== "bien-tap-vien") return null;
  const cookie = req.headers?.get?.("cookie") ?? null;
  const tuScript = req.payloadAPI === "local" && !cookie && !req.headers?.get?.("authorization");
  // SEC-2: khoá API chỉ miễn MFA cho Máy đọc. Trước đây mọi khoá API đều miễn → ai có mật khẩu Quản trị tự tạo khoá
  // API cho tài khoản mình rồi dùng khoá đó có đủ quyền Quản trị mà không cần mã 2 bước.
  const mienMfa = u._strategy === "api-key" && u.vai_tro === "may_doc";
  if (!tuScript && !mienMfa && canMfa(u) && !cookieHopLe(docCookie(cookie), u.id ?? "", u._sid)) return null;
  return u.vai_tro ?? null;
};
const la = (...ds: VaiTro[]) => (req: PayloadRequest) => {
  const v = vaiTro(req);
  return Boolean(v && ds.includes(v));
};

export const laQuanTri = la("quan_tri");
export const laChuBien = la("quan_tri", "chu_bien");
export const laNguoiViet = la("quan_tri", "chu_bien", "bien_tap");
export const laCongTacVien = la("cong_tac_vien");
/** Ban biên tập nội bộ + máy đọc (thấy mọi bản nháp). Cộng tác viên KHÔNG thuộc nhóm này. */
export const laNoiBo = la("quan_tri", "chu_bien", "bien_tap", "may_doc");
export const daDangNhap = la("quan_tri", "chu_bien", "bien_tap", "may_doc", "cong_tac_vien");
/** Được tải ảnh lên (cộng tác viên cần ảnh cho bài của mình). */
export const taiAnh: Access = ({ req }) => laNguoiViet(req) || laCongTacVien(req);

export const ai: Access = () => true;
export const chiQuanTri: Access = ({ req }) => laQuanTri(req);
export const chiChuBien: Access = ({ req }) => laChuBien(req);
export const nguoiViet: Access = ({ req }) => laNguoiViet(req);

const xuatBan = (data: unknown) => (data as { _status?: string } | undefined)?._status === "published";
const cuaToi = (req: PayloadRequest, truong = "nguoi_tao"): Where => ({ [truong]: { equals: req.user!.id } });

/** Đọc bài: khách chỉ thấy bản đã xuất bản; ban biên tập (và máy đọc xem trước) thấy cả nháp;
 *  cộng tác viên thấy bài đã xuất bản + bài của chính mình. */
/** QTE-1b — Bài viết / Chuyên mục mỗi ngôn ngữ một tài liệu. Lượt đọc của WEB (khách, hoặc khoá Máy đọc khi xem trước)
 *  mà KHÔNG nêu `ngon_ngu` trong điều kiện và không xin `?locale=en` → chỉ nhận bản tiếng Việt. Nhờ vậy bản web chưa
 *  biết tới bản Anh (không lọc theo ngôn ngữ) không bao giờ lẫn bài tiếng Anh vào /blog, sitemap, RSS hay tra theo slug.
 *  Ban biên tập (admin) không bị lọc. Script máy chủ dùng overrideAccess nên không qua đây. */
export const locNgonNguWeb = (req: PayloadRequest): Where | null => {
  const v = vaiTro(req);
  if (v && v !== "may_doc") return null;
  if (req.locale === "en") return null;
  let dk = "";
  try { dk = JSON.stringify((req.query as { where?: unknown } | undefined)?.where ?? ""); } catch { dk = ""; }
  return dk.includes('"ngon_ngu"') ? null : { ngon_ngu: { not_equals: "en" } };
};
const kem = (kq: boolean | Where, them: Where | null): boolean | Where =>
  !them || kq === false ? kq : kq === true ? them : { and: [kq, them] };

export const daXuatBanHoacNoiBo: Access = ({ req }): boolean | Where => {
  const nn = locNgonNguWeb(req);
  // Thùng rác: REST nhận ?trash=true từ bất kỳ ai → ngoài ban biên tập không bao giờ thấy bài đã bỏ (kể cả khoá Máy đọc).
  if (laNguoiViet(req)) return true;
  if (laNoiBo(req)) return kem({ deletedAt: { exists: false } }, nn);
  if (laCongTacVien(req)) return { and: [{ deletedAt: { exists: false } }, { or: [{ _status: { equals: "published" } }, cuaToi(req)] }] };
  return kem({ and: [{ _status: { equals: "published" } }, { deletedAt: { exists: false } }] }, nn);
};
/** Chuyên mục: ai cũng đọc được, web không nêu ngôn ngữ thì chỉ thấy chuyên mục tiếng Việt. */
export const docChuyenMuc: Access = ({ req }) => kem(true, locNgonNguWeb(req));

/** Cấu hình chung (menu, chân trang, banner…) vẫn có hiệu lực ngay khi Lưu, nhưng giữ 50 bản cũ để khôi phục ở tab "Phiên bản". */
export const LICH_SU_CHUNG = { max: 50, drafts: false } as const;

/** Tạo bài: ban biên tập + cộng tác viên, chỉ Chủ biên được tạo thẳng ở trạng thái xuất bản. */
export const taoBai: Access = ({ req, data }) => {
  if (laChuBien(req)) return true;
  return (laNguoiViet(req) || laCongTacVien(req)) && !xuatBan(data);
};

/** Sửa bài: biên tập viên được lưu nháp, KHÔNG được xuất bản (Payload hỏi quyền xuất bản bằng data._status=published);
 *  cộng tác viên chỉ sửa nháp bài CỦA MÌNH (trả điều kiện → Payload lọc ở DB, không đoán được id bài người khác). */
export const suaBai: Access = ({ req, data }) => {
  if (laChuBien(req)) return true;
  if (xuatBan(data)) return false;
  if (laNguoiViet(req)) return true;
  return laCongTacVien(req) ? cuaToi(req) : false;
};

export const docPhienBan: Access = ({ req }) => {
  if (laNguoiViet(req)) return true;
  return laCongTacVien(req) ? cuaToi(req, "version.nguoi_tao") : false;
};

export const truongChuBien: FieldAccess = ({ req }) => laChuBien(req);
export const truongBienTap: FieldAccess = ({ req }) => laNguoiViet(req);
export const truongNoiBo: FieldAccess = ({ req }) => daDangNhap(req);
