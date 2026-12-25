"use client";
// Đo lường funnel (UI-6, docs/THIET-KE-UI.md §9) qua PostHog — CHỈ khi có NEXT_PUBLIC_POSTHOG_KEY.
// Tuyệt đối không gửi ngày/giờ sinh, họ tên, nội dung câu hỏi: mọi thuộc tính qua `locThuocTinh`.
// Tắt autocapture + session recording (ô nhập ngày sinh không bao giờ bị ghi).
import type { PostHog } from "posthog-js";
import { ghiMangDaXem } from "@/lib/huy-hieu";
import { choRanh } from "@/lib/cho-ranh";
import { metaSuKien, xemGiaTriMeta } from "@/lib/meta-pixel";
import { googleSuKien } from "@/lib/google-qc";
import { docNguonQc } from "@/lib/nguon-qc";
import { lamSachUrl } from "@/lib/lam-sach-url";

export type SuKien =
  | "landing_viewed" | "reading_started" | "reading_completed" | "profile_created"
  | "compatibility_created" | "share_created" | "share_clicked" | "referral_signup"
  | "advisor_question_started" | "advisor_question_completed" | "feedback_submitted"
  | "credit_earned" | "chart_interacted" | "daily_viewed"
  | "checkout_viewed" | "checkout_started" | "payment_succeeded" | "qr_shown" | "qr_action"
  | "gift_purchased" | "gift_claimed" | "gift_used"
  // SAO-2: phễu xem trước → chạm khoá → mở khoá / nạp
  | "paywall_viewed" | "unlock_clicked" | "unlock_succeeded" | "quota_reached" | "sao_prompt_answered"
  // TS-PHAI: đổi trường phái thần số · HN-2: người dùng nêu ý định trong ngày (chỉ mã ý định, không gửi câu gõ)
  | "school_switched" | "daily_intent_set"
  // HL-1: tìm ngày đẹp cho một việc (chỉ mã việc + số ngày tìm được)
  | "good_day_searched"
  // ND-2: bấm nút kêu gọi ban biên tập đặt từ CMS (mã đo + trang + vị trí)
  | "cms_khoi_bam"
  // TS-NOIDAU: bấm một câu hỏi nỗi đau (bảng 5 trụ) hoặc câu "hỏi tiếp" sau câu trả lời — chỉ mã câu + mã trụ
  | "pain_point_clicked"
  // TS-V3b: "Phái nào nói đúng về bạn?" — chỉ mã phái + số lần đã chọn (đếm trên máy), không câu chữ
  | "school_voted"
  // KC-0: "Đúng với mình / Chưa đúng" trên thẻ Tử vi (phi hoá, nhịp 3 tháng) — chỉ mã mẫu + loại + kết quả + phái
  | "tuvi_kiem_chung"
  // LG-ĐS: "Đúng ý bạn hỏi?" sau câu trả lời Tử vi có ý định gợi ý từ kho vectơ — chỉ mã ý định + kết quả + độ gần
  | "tuvi_y_dinh_xac_nhan"
  // LG-ĐS: lưu / xoá bài luận (chỉ mã mô-đun), bật tắt tự lưu
  | "luan_giai_saved"
  // CTA-1: khối "Đọc tiếp về bạn" cuối phần xem — chỉ mã trang (tu), mã mảng đích (den), cờ cá nhân hoá, số chương khoá
  | "cross_cta_viewed" | "cross_cta_clicked" | "sao_cta_clicked" | "donate_cta_clicked"
  // GD-1: hồ sơ gia đình — chỉ mã vai + lớp dữ liệu (co_gioi_tinh), số người; không tên, không năm sinh
  | "family_member_added" | "family_viewed"
  // CTA-1: trò "Đoán số" trên thẻ Bản đồ 5 mảng — đúng/sai + mã biến thể câu mời
  | "guess_played"
  // SAO-V "Tặng một chương": tạo link quà / mở trang nhận quà / bấm nhận — chỉ mã mảng + cờ còn dùng + kết quả, KHÔNG mã quà
  | "gift_sent" | "gift_opened" | "gift_claimed"
  // SAO-HH (0030): ngày nghỉ chuỗi đã dùng · huy hiệu vừa đạt (chỉ mã) · lật lá bài đầu ngày (không nội dung) ·
  // "Hẹn với chính mình" đặt / đạt (ngay = số ngày mục tiêu 7 / 30, không phải ngày tháng)
  | "streak_freeze_used" | "badge_earned" | "daily_card_flipped" | "self_goal_set" | "self_goal_reached"
  // ĐY-1: đồng ý / thu hồi đồng ý xử lý dữ liệu trên form hồ sơ — chỉ mã bản đồng ý (phien_ban), không gì khác
  | "consent_given" | "consent_withdrawn"
  // KV-THANG: tổng kết tháng trước hiện ra / bị đóng — chỉ số tháng + số ngày ghé + nguồn (may / tai_khoan), không nội dung
  | "recap_viewed" | "recap_closed"
  // SAO-HV: hội viên năm kích hoạt (trang kết quả, mỗi đơn một lần) — chỉ kind, không số tiền; checkout_started{kind: hoi_vien}
  | "membership_activated"
  // SAO-CG "Hỏi chuyên gia": bắt đầu đặt câu (mảng, miễn phí hội viên?), đã thanh toán, chuyên gia trả lời, người dùng chấm điểm —
  // chỉ mã mảng + cờ + điểm, KHÔNG BAO GIỜ nội dung câu hỏi / câu trả lời
  | "expert_question_started" | "expert_question_paid" | "expert_answered" | "expert_rated"
  // QH-BT: mở trang của tôi /ban-than — kind lan_dau / quay_lai + so_ngay kể từ lần ghé trước (đếm trên máy)
  | "hub_viewed"
  // CTA-2: khối thẻ cuối trang (Kiến thức {mảng}, Bài viết liên quan, Đọc tiếp…) — thấy khối (lap=0) / thấy từng thẻ bù
  // (lap=1, den = đường dẫn thẻ) / bấm thẻ (lap=1 thẻ bù, 0 = thẻ thật). Chỉ mã khối + đường dẫn trong site.
  | "end_cta_viewed" | "end_cta_clicked"
  // HCS-1: hộp chia sẻ chung — mở hộp / bấm một kênh (mã kênh + kết quả + mã lời nhắn), không bao giờ chữ lời nhắn hay link
  | "share_sheet_opened" | "share_target"
  // TM-1: bấm thanh mảng (dải điều hướng dưới menu chính) — tu = mã mảng của thanh, den = mã mục, trang = đường dẫn đang xem
  | "nav_bar_clicked";

/** Thuộc tính được phép và kiểu giá trị. Thứ khác bị bỏ. */
const CHO_PHEP: Record<string, "string" | "number" | "boolean"> = {
  feature_version: "string",
  den_tu: "string", ai: "string",   // AUD-P0: mã nguồn vào (lib/nguon-vao.ts) — không bao giờ là URL
  mo_dun: "string",
  kind: "string",
  ma_moi: "string",
  so_duong_doi: "number",
  huu_ich: "string",
  ket_qua: "string",
  so_sao: "number",
  chuoi: "number",      // HN-1: số ngày liên tiếp mở "Hôm nay" (đếm trên máy; SAO-V: số máy chủ khi đã đăng nhập)
  moi: "number",        // SAO-V: 1 = lần ghé đầu tiên trong ngày của tài khoản (diem_danh), 0 = đã ghé rồi / chuỗi máy
  nguon: "string",
  quan_he: "string",    // hợp đôi: nguoi_yeu / ban_be / dong_nghiep / sep / gia_dinh
  phai: "string",       // TS-PHAI: pitago / chaldea
  y_dinh: "string",     // HN-2: các MÃ ý định nối bằng dấu phẩy (vd "cong_viec,gap_go"), không bao giờ là câu gõ tay
  go_tay: "number",     // HN-2: 1 nếu người dùng có gõ câu (chỉ đếm, không gửi nội dung)
  nhan_ra: "number",    // HN-4: 1 = câu gõ nhận ra ý định, 0 = không (chỉ đếm)
  nhom_chua_ho_tro: "string", // HN-4: mã nhóm cố định nối dấu phẩy (từ engine), không bao giờ là chữ người dùng gõ
  lech: "number",       // TV-V2: định giờ sinh — canh giờ người dùng chọn lệch -1 / 0 / 1 so với giờ đã nhập (không ngày giờ)
  viec: "string",       // HL-1: mã việc chọn ngày (cuoi_hoi, khai_truong…)
  so_thang: "number",
  co_tuoi: "number",
  so_ngay: "number",
  lan: "number",        // TS-V3b: số phiếu "phái nào nói đúng" đã bấm (đếm trên máy)
  nhiem_vu: "string",
  ma_do: "string",      // ND-2: mã đo ban biên tập đặt cho nút CMS (chữ thường, số, gạch dưới)
  trang: "string",      // ND-2: đường dẫn trang chứa nút
  tru: "string",       // TS-NOIDAU: mã trụ đời (su_nghiep_tien_bac…)
  ma_cau: "string",     // TS-NOIDAU: mã câu hỏi chuẩn trong KB (sn_sai_nghe…), không bao giờ là câu gõ tay
  mau: "string",        // KC-0: mã mẫu tất định (lib/kiem-chung: "mau.quan_loc.ky.menh", "thuan.ln", "ds.su_nghiep…"), ≤ 60
  loai: "string",       // KC-0: phi_hoa / nhip_3_thang / doi_song (LG-ĐS)
  do_gan: "number",     // LG-ĐS: độ gần cosine của gợi ý ý định từ kho vectơ (0–1), không bao giờ là câu hỏi
  mang: "string",       // BLOG-4: mã mảng của bài blog (than_so, phong_thuy…) kèm reading_completed{mo_dun=blog}
  tu: "string",         // CTA-1: mã trang đặt khối gợi chéo (tu_vi, than_so…) — không phải ?tu= của link mời
  den: "string",        // CTA-1: mã mảng đích của thẻ được bấm
  thanh_pho: "string",  // Ý6: MÃ thành phố nơi sinh (us-san_jose) khi form gợi ý công tắc — không phải dữ liệu định danh, không ngày sinh
  cong_tac: "number",   // Ý6: số công tắc được gợi ý (1 | 2)
  nuoc_ngoai: "boolean", // Ý3: profile_created có nơi sinh nước ngoài (chỉ cờ)
  ca_nhan: "number",    // CTA-1: 1 = thẻ có luận giải nhỏ cá nhân hoá, 0 = câu chung
  so_chuong: "number",  // CTA-1: số chương còn khoá khi bấm nút Sao
  dung: "number",       // CTA-1: trò đoán số — 1 đúng, 0 sai
  bien_the: "string",   // CTA-1: mã biến thể câu mời / tiêu đề (t0, b1…) để so câu nào được bấm nhiều
  cach_cuc: "string",   // BT-DC: mã cách cục Bát tự (thien_tai…) — chỉ mã, không tứ trụ
  than: "string",       // BT-DC: manh / yeu / can_bang
  khop_1: "number",     // BT-DC: số năm đã qua người dùng kể khớp cách cân sức (đếm trên máy, không gửi năm)
  khop_2: "number",     // BT-DC: … khớp cách theo tháng sinh
  so_cau: "number",     // BT-DC: số câu đã trả lời (bỏ "không nhớ")
  vi_tri: "string",     // ND-2: tren / duoi / cuoi   // SAO-3: mã nhiệm vụ (luu_ho_so / hoi_3_cau / moi_1_ban)
  loai_hoi: "string",   // KD-2d: hop / que — phiếu sau 30 ngày hỏi cho hộp hay cho quẻ đã gieo
  so_can: "number",     // UI-PT2 P5: số căn đang lưu trên máy (≤ 3)
  diem: "string",       // UI-PT2 GPS: điểm bản đồ đang định vị (tam / truoc) — không toạ độ
  chinh_xac_m: "number", // UI-PT2 GPS: sai số ±m thiết bị báo (không toạ độ)
  co_anh: "number",     // UI-PT2 P6: 1 = có chọn ảnh góc nhà (chỉ trên máy)
  so_anh: "number",     // PT-V2: số ảnh gửi máy đọc (1–3) — không bao giờ là ảnh hay tên tệp
  so_dau_hieu: "number", // PT-V2: số dấu hiệu máy gợi ý
  // PT-V3 — chỉ mã / cờ / số đếm; không bao giờ số độ la bàn, toạ độ, năm xây hay chữ người dùng gõ.
  rieng: "number",      // HG-1: 1 = câu trả lời đã dựa trên dữ kiện của người dùng
  thieu: "string",      // HG-1: mã thứ còn thiếu nối bằng "+" (huong+sinh)
  co: "number",         // HG-1: trả lời nhanh có (1) / không (0) cho một mã dấu hiệu
  on_dinh: "string",    // LK-1: on / giu_yen / do_lai (mức engine trả)
  so_mau_nhom: "string", // LK-1: it / vua / nhieu (nhóm số mẫu, không phải con số)
  hieu_chinh: "number", // LK-1: 1 = máy báo la bàn chưa hiệu chỉnh
  nhieu: "number",      // LK-1: 1 = hai lần đo lệch nhau (nghi nhiễu sắt)
  hai_lan: "number",    // LK-1: 1 = hướng chốt từ hai lần đo
  cach: "string",       // VT-1: la_ban / khung
  cho: "string",        // VT-1: mã vật vừa ghi (cua_chinh, bep…)
  so_tang: "number", co_truc: "boolean",
  // NT-1: Nhân tướng học — chỉ MÃ: số câu đã trả lời, lựa chọn tam đình máy đo, ngũ hình, số gợi ý từ ảnh (không chữ người dùng)
  lua_chon: "string", ngu_hinh: "string", so_goi_y: "number",
  so_diem: "number",    // ANH-2: số điểm mốc người dùng đã chấm khi đo trên ảnh (chỉ con số, không toạ độ)
  so_anh_nghieng: "number",  // ANH-4: số ảnh nghiêng kèm lượt đo (0–2)
  da_bat: "number",     // PT-V2: 1 = máy đọc ảnh đang bật, 0 = tắt / lỗi
  ma: "string",         // PT-V2: mã dấu hiệu người dùng xác nhận (xa_ngang…), chỉ mã
  con_dung: "number",   // SAO-V: trang nhận quà — 1 = link quà còn dùng được, 0 = đã nhận / hết hạn / không có
  co_ma: "boolean",     // SAO-V: share_created — link có gắn mã mời ?gt= của người đăng nhập (phễu mời ở quản trị)
  goi: "string",        // SAO-ND: checkout_started — mã gói (khoi_dau / thu / pho_bien / gia_dinh), không số tiền
  lan_dau: "number",    // SAO-ND: checkout_started — 1 = tài khoản chưa từng nạp, 0 = đã nạp (khách: không gửi)
  ngay: "number",       // SAO-HH: self_goal_set / self_goal_reached — số ngày mục tiêu (7 / 30), KHÔNG phải ngày tháng
  phien_ban: "string",  // ĐY-1: mã bản đồng ý xử lý dữ liệu (lib/dong-y-du-lieu PHIEN_BAN_DONG_Y, vd "dl1") — không ngày giờ
  chuong: "string",     // TV-YBS: mã chương báo cáo đời sống (tinh_cam, nam_nay…) khi mở khung "Góc nhìn khác"
  so_y: "number",       // TV-YBS: số ý trong khung "Góc nhìn khác" (chỉ đếm)
  so_the: "number",     // CD-C: số thẻ trong khối "Các cách đọc khác" (chỉ đếm)
  mien_phi: "number",   // SAO-CG: expert_question_started — 1 = dùng lượt hội viên, 0 = trả VND · /nap-sao checkout_viewed — 1 = chưa chỗ nào thu Sao
  khoi: "string",       // CTA-2: mã khối cuối trang (kien_thuc_tru, bai_lien_quan, bai_moi, doc_tiep, thu_vien, trang_dich)
  lap: "number",        // CTA-2: 1 = thẻ bù (lối đi tiếp), 0 = thẻ thật / cả khối
  thu_tu: "number",     // CTA-2: vị trí thẻ trong khối (1…)
  so_lap: "number",     // CTA-2: số thẻ bù trong khối lúc người dùng thấy
  muc: "string",        // BT-UI: mã mục gập "Đọc thêm" ở Hôm nay (bat_tu, que…) / mã dòng "Đang dang dở" ở Bản thân
  du_ba: "number",      // BT-UI: daily_card_flipped — 1 = lá thứ ba (đã lật đủ ba lá của ngày)
  can_them: "string",   // BT-UI: ô "Bảy cách nhìn" còn thiếu gì trong hồ sơ (gio / gioi_tinh / noi_sinh)
  so_san_sang: "number", // BT-UI: số môn (trong 5 môn tính từ ngày sinh) đã sẵn sàng khi khối hiện ra
  co_phi_tinh: "boolean", // DC-MB: kết quả Mặt bằng có lập được bàn Huyền Không (biết năm xây / khoảng năm) hay không
  canh_bao: "string",   // DC-MB: mã cảnh báo hướng mặt bằng (khong_vong / kiem_huong / khong) — không độ, không năm
  co_gio: "boolean",    // DC-L12: Lịch 12 tháng có giờ sinh (đọc thêm lớp Bát tự) hay không — chỉ cờ
  muc_tieu: "string",   // DC-L12: mã trọng tâm năm (tang_truong / ky_ket / giu_tien / ra_mat)
  // PR #338 (tương tác hai chiều với phép đo ước lượng): người dùng báo "chưa đúng" — CHỈ MÃ trong danh mục engine.
  cau: "string",        // do_mat_chinh: mã câu khảo sát Nhân tướng được chỉnh
  may: "string",        // do_mat_chinh: mã lựa chọn MÁY đo ra
  nguoi: "string",      // do_mat_chinh: mã lựa chọn NGƯỜI DÙNG chọn lại
  do_tin: "string",     // do_mat_chinh: thap / trung_binh / cao / so (máy trả con số) / khong
  tay: "string",        // chỉ tay: trai / phai (duong_cv_phan_hoi, chup_tay…)
  kenh: "string",       // HCS-1: share_target — zalo / messenger / facebook / anh / chep / luu_anh / khac
  tinh_huong: "string", // CHANG-3: su_vu_xem — mã loại việc (dam_phan_thuong_vu…)
  tu_gieo: "boolean",   // CHANG-3: su_vu_xem — người dùng tự nhập 6 lần gieo
  so_la: "number",      // CHANG-3: tarot_chieu_sau_mo — số lá ngược
  hai_tay: "string",    // CHANG-3: doi_chieu_menh_xem — can_doi / thuan_troi / khong_thuan_troi
  tu_ho_so: "boolean",  // CHANG-3: doi_chieu_menh_xem — ngày sinh lấy từ hồ sơ
  qc: "string",         // META-QC / QC-G: "meta" | "google" = phiên này (hoặc ≤ 30 ngày trước) vào từ quảng cáo Facebook / Instagram (lib/nguon-qc.ts)
};
const GIOI_HAN_CHUOI = 40;
/** Khoá được dài hơn 40 ký tự (mã tất định có cấu trúc). */
const GIOI_HAN_RIENG: Record<string, number> = { mau: 60 };

export function locThuocTinh(p: Record<string, unknown> = {}): Record<string, string | number | boolean> {
  const kq: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(p)) {
    const kieu = CHO_PHEP[k];
    if (kieu === "number" && typeof v === "number" && Number.isFinite(v)) kq[k] = v;
    else if (kieu === "boolean" && typeof v === "boolean") kq[k] = v;
    // Chặn chuỗi có 4 chữ số liền (dễ là năm sinh) — trừ ma_moi (chuỗi chữ ký ngẫu nhiên).
    else if (kieu === "string" && typeof v === "string" && v.length <= (GIOI_HAN_RIENG[k] ?? GIOI_HAN_CHUOI)
             && (k === "ma_moi" || !/\d{4}/.test(v))) kq[k] = v;
  }
  return kq;
}

// gate_v1 (2026-10-13): định nghĩa sự kiện Gate mới (reading_* theo mảng) — bảng Gate chỉ đọc sự kiện mang bản này.
export const PHIEN_BAN = "gate_v1";
const KHOA_MOI = "hbt.ma_moi";

export { lamSachUrl };
function lamSachSuKien<T extends { properties?: Record<string, unknown> } | null>(su: T): T {
  const p = su?.properties;
  if (p) for (const k of ["$current_url", "$pathname", "$referrer", "$initial_current_url", "$initial_pathname"]) {
    if (typeof p[k] === "string") p[k] = lamSachUrl(p[k] as string);
  }
  return su;
}

let ph: PostHog | null = null;
let dangNap: Promise<PostHog | null> | null = null;

function nap(): Promise<PostHog | null> {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || typeof window === "undefined") return Promise.resolve(null);
  if (ph) return Promise.resolve(ph);
  // PERF-2: posthog-js (97 KB) nạp khi người dùng tương tác / quá hạn chờ — sự kiện ghi trước đó đợi trong lời hứa này.
  dangNap ??= choRanh().then(() => import("posthog-js")).then(({ default: posthog }) => {
    posthog.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      disable_session_recording: true,
      person_profiles: "identified_only",
      persistence: "localStorage",
      mask_all_text: true,
      mask_all_element_attributes: true,
      before_send: lamSachSuKien,
    });
    ph = posthog;
    return posthog;
  }).catch(() => null);
  return dangNap;
}

export function ghi(su_kien: SuKien, p: Record<string, unknown> = {}): void {
  // CMS-10: người sửa đang xem nháp (layout gắn data-xem-nhap) → không đo, kẻo lượt xem của ban biên tập lẫn vào số liệu người dùng.
  if (typeof document !== "undefined" && document.documentElement.dataset.xemNhap) return;
  const qc = typeof window !== "undefined" ? docNguonQc() : null;
  const props = { feature_version: PHIEN_BAN, ...locThuocTinh(p), ...(qc ? { qc } : {}) };
  if ((process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_E2E === "1") && typeof window !== "undefined") {
    (window as unknown as { __hbt_su_kien?: unknown[] }).__hbt_su_kien ??= [];
    (window as unknown as { __hbt_su_kien: unknown[] }).__hbt_su_kien.push({ su_kien, ...props });
  }
  const vnd = xemGiaTriMeta();   // giá trị đơn chờ (CRO-1) — chỉ cho Meta + Google, PostHog không nhận số tiền
  metaSuKien(su_kien, props);   // Meta Pixel: bảng sự kiện ở lib/meta-pixel.ts
  if (typeof window !== "undefined") googleSuKien(su_kien, props, vnd);   // QC-G: dataLayer cho thẻ Google Ads (GTM)
  void nap().then((p2) => p2?.capture(su_kien, props));
}

/** Ghi nhận người đến từ link mời/thẻ; dùng khi họ tạo hồ sơ → referral_signup. localStorage 14 ngày (mở link ở tab
 *  khác / quay lại hôm sau vẫn tính) — chỉ là mã ngẫu nhiên của link, không có dữ liệu cá nhân. */
const HAN_MOI = 14 * 86_400_000;
export function nhoMaMoi(ma: string): void {
  try {
    if (localStorage.getItem("hbt.hoso.v1")) return;   // đã có hồ sơ trên máy → không phải người mới, không tính lời mời
    localStorage.setItem(KHOA_MOI, JSON.stringify({ ma, t: Date.now() }));
  } catch { /* bỏ qua */ }
}

/** Mã ngắn ngẫu nhiên (hex) — có cả trình duyệt cũ / http không có crypto.randomUUID. */
export function maNgauNhien(n = 10): string {
  try {
    const b = new Uint8Array(Math.ceil(n / 2));
    crypto.getRandomValues(b);
    return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("").slice(0, n);
  } catch {
    return Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  }
}
export function layMaMoi(): string | null {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA_MOI) ?? "null") as { ma?: string; t?: number } | null;
    return v?.ma && v.t && Date.now() - v.t < HAN_MOI ? v.ma : null;
  } catch { return null; }
}

export function quenMaMoi(): void { try { localStorage.removeItem(KHOA_MOI); } catch { /* bỏ qua */ } }

/** Một lần mỗi phiên trình duyệt (sessionStorage) cho mỗi khoá — trả true nếu là lần đầu. Không có storage → true. */
export function lanDauTrongPhien(khoa: string): boolean {
  try {
    if (sessionStorage.getItem(`hbt.mot-lan.${khoa}`)) return false;
    sessionStorage.setItem(`hbt.mot-lan.${khoa}`, "1");
  } catch { /* chế độ riêng tư */ }
  return true;
}

/** Gate 1 — bài đọc: reading_started khi KẾT QUẢ của một mảng hiện ra (mỗi phiên một lần mỗi mảng);
 *  reading_completed khi cuộn tới cuối bài đọc (mỗi phiên một lần mỗi mảng, luôn sau started → tỉ lệ ≤ 100%). */
export function batDauDoc(moDun: string, them: Record<string, unknown> = {}): void {
  ghiMangDaXem(moDun);   // SAO-HH: huy hiệu máy "đi đủ năm mảng" (chỉ mã mảng, trên máy này)
  if (lanDauTrongPhien(`doc-bd.${moDun}`)) ghi("reading_started", { mo_dun: moDun, ...them });
}
export function docXong(moDun: string, them: Record<string, unknown> = {}): void {
  batDauDoc(moDun);
  if (lanDauTrongPhien(`doc-xong.${moDun}`)) ghi("reading_completed", { mo_dun: moDun, ...them });
}

export function maMoiTuToken(token: string): string {
  return (token.split(".")[1] ?? "").slice(0, 10);
}
