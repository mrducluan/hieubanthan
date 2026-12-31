// Việc chạy theo lịch (Vercel Cron, Bearer CRON_SECRET). Vercel Hobby chỉ cho 2 cron / project → gom việc hằng ngày vào
// MỘT route /api/cron/hang-ngay (8:03 sáng giờ VN: gửi nhắc Web Push rồi dọn dữ liệu hết hạn); đối soát thanh toán giữ
// cron riêng. Các route lẻ (/api/cron/nhac-day, /api/cron/don-du-lieu-hoc) vẫn còn để chạy tay từng việc.
import { timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { baoLoi } from "@/lib/giam-sat";
import { goiEngineDaKiem } from "@/lib/proxy";
import { locDongDenHan } from "@/lib/bo-nao";
import { ghepThongBao, guiPushChiTiet, laThuHai, homNayVn, khoaVapid, type DangKyPush, type GioThuanKyMon, type GoiSangNay, type KetQuaGui, type NguoiNhan, type NgonNguPush, type NhaTiet, type ThangHaiLaSo, type TuanCuaToiPush } from "@/lib/web-push";
import { duongTheo } from "@/lib/duong-en";
import { laSoTuHangHoSo, type HangLaSo } from "@/lib/push-thang";
import { UTC_VN } from "@/lib/mui-gio-may";

export function dungKhoaCron(req: Request): boolean {
  const bi = process.env.CRON_SECRET;
  const dua = req.headers.get("authorization") ?? "";
  if (!bi || bi.length < 16) return false;
  const a = Buffer.from(dua), b = Buffer.from(`Bearer ${bi}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

type Hang = NguoiNhan & { user_id: string; thiet_bi: (DangKyPush & { id: string })[]; ngon_ngu?: NgonNguPush; utc?: number };

// ---- EN-1C (0044): thông báo theo ngôn ngữ. Mỗi người một ngôn ngữ = `ngon_ngu` của thiết bị đăng ký MỚI NHẤT của họ.
const NGON_NGU_PUSH: NgonNguPush[] = ["vi", "en"];
const nnCua = (h: Hang): NgonNguPush => (h.ngon_ngu === "en" ? "en" : "vi");
/** Header gửi engine để lời soạn ra đúng ngôn ngữ; nhóm "vi" không thêm gì (lời gọi y như trước 0044). */
const dauNn = (nn: NgonNguPush): Record<string, string> => (nn === "en" ? { "x-ngon-ngu": "en" } : {});
const duongEn = (d: string) => duongTheo("en", d);   // chỉ ra "/en/…" khi trang đã mở bản Anh (lib/duong-en.json)

/** Gắn `ngon_ngu` (0044) và `utc` (KM-TZ, 0045) cho từng người trong hàng đợi = của thiết bị đăng ký MỚI NHẤT (service role,
 *  theo lô ≤ 200 người — ≤ 5 thiết bị / người nên ≤ 1.000 dòng một lô). Chưa chạy 0045 → đọc lại không có cột utc (mọi người
 *  giờ Việt Nam); chưa chạy 0044 / lỗi đọc → mọi người "vi", không lỗi. Trả số người nhóm "en". */
async function ganNgonNgu(dv: SupabaseClient, hang: Hang[]): Promise<number> {
  const nn = new Map<string, { nn: NgonNguPush; utc: number }>();
  let cot = "user_id,ngon_ngu,utc,tao_luc";
  for (let i = 0; i < hang.length; i += 200) {
    const ids = hang.slice(i, i + 200).map((h) => h.user_id);
    let r = await dv.from("push_dang_ky").select(cot).in("user_id", ids).order("tao_luc", { ascending: false });
    if (r.error && cot.includes(",utc")) { cot = "user_id,ngon_ngu,tao_luc"; r = await dv.from("push_dang_ky").select(cot).in("user_id", ids).order("tao_luc", { ascending: false }); }
    if (r.error) return 0;                                      // 0044 chưa chạy → không ai được gắn → cả lượt "vi"
    for (const x of (r.data ?? []) as unknown as { user_id: string; ngon_ngu: string | null; utc?: number | string | null }[]) {
      if (nn.has(x.user_id)) continue;                          // dòng đầu của mỗi người = thiết bị mới nhất
      const u = x.utc === null || x.utc === undefined ? UTC_VN : Number(x.utc);
      nn.set(x.user_id, { nn: x.ngon_ngu === "en" ? "en" : "vi", utc: Number.isFinite(u) && u >= -12 && u <= 14 ? u : UTC_VN });
    }
  }
  let en = 0;
  for (const h of hang) { const g = nn.get(h.user_id); h.ngon_ngu = g?.nn ?? "vi"; h.utc = g?.utc ?? UTC_VN; if (h.ngon_ngu === "en") en += 1; }
  return en;
}

/** KC-4 GĐ1–GĐ2: gửi Web Push buổi sáng — mốc người dùng tự đánh dấu (nhac_viec, 0018), và nếu đã tự bật (0020): mốc
 *  lịch + "Sáng nay của bạn". ≤ 1 thông báo / thiết bị / ngày — SQL chỉ trả thiết bị chưa nhận nên chạy lại không trùng.
 *  Chưa chạy 0020 → hàng đợi 0019 (chỉ mốc tự đánh dấu). Thiếu VAPID → bỏ qua (không lỗi). */
export async function guiNhacNgay(dv: SupabaseClient): Promise<Record<string, unknown>> {
  const k = khoaVapid();
  const ngay = homNayVn();
  if (!k) return { ngay, bo_qua: "chưa đặt khoá VAPID" };
  let hang: Hang[];
  const v2 = await dv.rpc("push_hang_doi_v2", { p_ngay: ngay });
  if (!v2.error) {
    hang = (v2.data ?? []) as Hang[];
  } else {
    const v1 = await dv.rpc("push_hang_doi", { p_ngay: ngay });
    if (v1.error) return { ngay, loi: "Chưa đọc được hàng đợi (chạy migration 0018 + 0019?)" };
    hang = ((v1.data ?? []) as Hang[]).map((h) => ({ ...h, sang_nay: false, moc_lich: [], ngay_sinh: null }));
  }
  // EN-1C (0044): chia hàng đợi theo ngôn ngữ thiết bị — mọi lời gọi engine soạn chữ bên dưới chạy theo NHÓM ngôn ngữ (nhóm
  // "en" kèm header `x-ngon-ngu: en`). Không ai "en" → nhóm "vi" là cả hàng đợi, số lời gọi engine y như trước.
  const soEn = await ganNgonNgu(dv, hang);
  const nhom: Record<NgonNguPush, Hang[]> = { vi: hang.filter((h) => nnCua(h) === "vi"), en: hang.filter((h) => nnCua(h) === "en") };
  // Chữ sáng nay + mốc lịch: MỘT lời gọi engine cho cả lượt, chỉ gửi ngày-tháng sinh (không năm, không tên).
  const sn: Record<NgonNguPush, GoiSangNay | null> = { vi: null, en: null };
  // Y3 "nhắc theo mùa của nhà": chỉ ngày giao tiết (12 lần / năm), người chọn nhận mốc giao tiết VÀ đã tự lưu nhà vào tài
  // khoản (ho_so_nha, 0018) → đọc đúng HƯỚNG nhà (không năm xây, không bố cục), một lời gọi engine, không lưu thêm gì.
  let soNha = 0;
  // Ý1 (0035) "tháng này hai lá số cùng nói": chỉ ngày 1 dương lịch, người đã tự tích mốc `thang_hai_la_so` → đọc LÁ SỐ
  // (ngày giờ sinh, giới tính, nơi sinh / múi giờ — không tên) trong ho_so của chính họ, một lời gọi engine, không lưu thêm gì.
  let soThang = 0;
  // 0036 "Tuần này của bạn": chỉ sáng thứ Hai, người đã tự tích mốc `tuan_cua_toi` → đọc NGÀY SINH (không tên, không giờ sinh)
  // trong ho_so của chính họ, một lời gọi engine, không lưu thêm gì.
  let soTuan = 0;
  for (const nn of NGON_NGU_PUSH) {
    const ds = nhom[nn];
    if (ds.some((h) => h.sang_nay || h.moc_lich?.length)) {
      const ngaySinh = [...new Set(ds.map((h) => h.ngay_sinh).filter((x): x is string => Boolean(x)))];
      const r = await goiEngineDaKiem({ ngay_xem: ngay, ngay_sinh: ngaySinh }, "/v1/push/sang-nay", dauNn(nn));
      if (r.ok) sn[nn] = r.body as GoiSangNay;
    }
    if (sn[nn]?.moc_lich.some((m) => m.nhom.includes("giao_tiet"))) soNha += await ganNhaTiet(dv, ds, ngay, nn);
    if (ngay.endsWith("-01")) soThang += await ganThangHaiLaSo(dv, ds, ngay, nn);
    if (laThuHai(ngay)) soTuan += await ganTuanCuaToi(dv, ds, ngay, nn);
  }
  // PUSH-3 Ý4: có người nhận mốc TỰ ĐÁNH DẤU hôm nay → MỘT lời gọi engine lấy giờ thuận Kỳ Môn của ngày (chỉ gửi ngày,
  // bàn Kỳ Môn là của thời điểm — cùng cho mọi người). Engine lỗi / cũ → thông báo như trước.
  // EN-1C: Kỳ Môn chưa có bản Anh (engine trả dòng tiếng Việt cả khi `x-ngon-ngu: en`) → chỉ nhóm "vi" hỏi và nối dòng này.
  // KM-TZ (0045): giờ thuận đọc theo ĐỒNG HỒ của từng thiết bị → một lời gọi engine cho MỖI độ lệch múi giờ có người nhận
  // (thường chỉ vài giá trị); giờ Việt Nam gọi y như trước (không kèm utc).
  const kyMon = new Map<number, GioThuanKyMon | null>();
  for (const u of new Set(nhom.vi.filter((h) => h.nhac?.length).map((h) => h.utc ?? UTC_VN))) {
    const r = await goiEngineDaKiem(u === UTC_VN ? { ngay_xem: ngay } : { ngay_xem: ngay, utc: u }, "/v1/push/ky-mon");
    kyMon.set(u, r.ok ? ((r.body as { gio_thuan?: GioThuanKyMon | null }).gio_thuan) ?? null : null);
  }
  const dem: Record<KetQuaGui | "loi_ghi" | "khong_co_gi", number> = { ok: 0, het_han: 0, loi: 0, loi_ghi: 0, khong_co_gi: 0 };
  // PUSH-2: mã lỗi theo nhóm máy chủ push ("apple:403": 12) — 403 hàng loạt = khoá VAPID / subject sai, nhìn log là biết.
  const ma_loi: Record<string, number> = {};
  // Từng lô 10 người — đủ nhanh cho vài nghìn người trong 60 giây, không dồn hàng nghìn kết nối một lúc. Mỗi thiết bị
  // gửi xong ghi ngay kết quả; ghi hỏng (loi_ghi) → thiết bị còn trong hàng đợi, lần chạy lại gửi tiếp (≤ 1 / thiết bị / ngày).
  for (let i = 0; i < hang.length; i += 10) {
    await Promise.all(hang.slice(i, i + 10).flatMap((h) => {
      const nn = nnCua(h);
      const goi = ghepThongBao(h, sn[nn], ngay, nn === "vi" ? kyMon.get(h.utc ?? UTC_VN) ?? null : null, nn, duongEn);
      if (!goi) { dem.khong_co_gi += 1; return []; }
      return (h.thiet_bi ?? []).map(async (tb) => {
        const r = await guiPushChiTiet(tb, goi, k);
        const kq = r.kq;
        dem[kq] += 1;
        if (kq === "loi") ma_loi[`${r.may}:${r.ma}`] = (ma_loi[`${r.may}:${r.ma}`] ?? 0) + 1;
        const { error: e } = await dv.rpc("push_ket_qua", { p_id: tb.id, p_ngay: ngay, p_ket_qua: kq });
        if (e) dem.loi_ghi += 1;
      });
    }));
  }
  if (Object.keys(ma_loi).length) console.log("[cron hang-ngay] push ma_loi", JSON.stringify(ma_loi));
  return { ngay, nguoi: hang.length, en: soEn, sang_nay: Boolean(sn.vi || sn.en), nha_tiet: soNha, ky_mon: [...kyMon.values()].some(Boolean), thang_hai_la_so: soThang, tuan_cua_toi: soTuan, ...dem, ma_loi };
}

const COT_LA_SO_0033 = "user_id,ngay_sinh,gio_sinh,gioi_tinh,vung,noi_sinh,gio_mua_he,do_tin_gio,utc_noi_sinh";
const COT_LA_SO_0007 = "user_id,ngay_sinh,gio_sinh,gioi_tinh,vung,noi_sinh,gio_mua_he,do_tin_gio";

/** Ý1: gắn `thang_hai_la_so` cho người nhận mốc đầu tháng có lá số đủ (giờ + giới tính + nơi sinh) trong tài khoản. Trả số
 *  người được gắn. Chưa chạy 0007/0033 → lùi bộ cột; lỗi khác → 0 (các mốc khác vẫn gửi). Engine nhận ≤ 200 lá một lượt. */
async function ganThangHaiLaSo(dv: SupabaseClient, hang: Hang[], ngay: string, nn: NgonNguPush = "vi"): Promise<number> {
  const can = hang.filter((h) => h.moc_lich?.includes("thang_hai_la_so"));
  if (!can.length) return 0;
  const laSo = new Map<string, HangLaSo>();
  for (let i = 0; i < can.length; i += 200) {
    const ids = can.slice(i, i + 200).map((h) => h.user_id);
    type Dong = HangLaSo & { user_id: string };
    const doc = async (cot: string) => {
      const { data, error } = await dv.from("ho_so").select(cot).in("user_id", ids);
      return { data: (data ?? null) as unknown as Dong[] | null, error };
    };
    let { data, error } = await doc(COT_LA_SO_0033);
    if (error) ({ data, error } = await doc(COT_LA_SO_0007));   // chưa chạy 0033
    if (error) { if (i === 0) return 0; break; }                // chưa chạy 0007 → không dựng được; lô sau lỗi → vẫn gửi lô đã đọc
    for (const r of data ?? []) laSo.set(r.user_id, r);
  }
  const ds = can.map((h) => ({ h, la_so: laSoTuHangHoSo(laSo.get(h.user_id)) })).filter((x) => x.la_so);
  let gan = 0;
  for (let i = 0; i < ds.length; i += 200) {
    const lo = ds.slice(i, i + 200);
    const r = await goiEngineDaKiem({ ngay_xem: ngay, nguoi: lo.map((x) => ({ la_so: x.la_so })) }, "/v1/push/thang-hai-la-so", dauNn(nn));
    const kq = r.ok ? (r.body as { ket_qua?: (ThangHaiLaSo | null)[] }).ket_qua ?? [] : [];
    lo.forEach((x, j) => { x.h.thang_hai_la_so = kq[j] ?? null; if (kq[j]) gan += 1; });
  }
  return gan;
}

/** 0036: gắn `tuan_cua_toi` cho người nhận mốc sáng thứ Hai có ngày sinh trong tài khoản. Trả số người được gắn. Lỗi đọc /
 *  engine cũ → 0 (các mốc khác vẫn gửi). Engine nhận ≤ 500 người một lượt, chỉ ngày sinh. */
async function ganTuanCuaToi(dv: SupabaseClient, hang: Hang[], ngay: string, nn: NgonNguPush = "vi"): Promise<number> {
  const can = hang.filter((h) => h.moc_lich?.includes("tuan_cua_toi"));
  if (!can.length) return 0;
  const sinh = new Map<string, string>();
  for (let i = 0; i < can.length; i += 200) {
    const { data, error } = await dv.from("ho_so").select("user_id,ngay_sinh").in("user_id", can.slice(i, i + 200).map((h) => h.user_id));
    if (error) { baoLoi(new Error("cron_tuan_doc_ho_so"), { noi: "cron", duong: "/api/cron/hang-ngay" }); if (i === 0) return 0; break; }
    for (const r of (data ?? []) as { user_id: string; ngay_sinh: string | null }[]) {
      if (r.ngay_sinh && /^\d{4}-\d{2}-\d{2}$/.test(r.ngay_sinh)) sinh.set(r.user_id, r.ngay_sinh);
    }
  }
  const ds = can.filter((h) => sinh.has(h.user_id));
  let gan = 0;
  for (let i = 0; i < ds.length; i += 500) {
    const lo = ds.slice(i, i + 500);
    const r = await goiEngineDaKiem({ ngay_xem: ngay, nguoi: lo.map((h) => ({ ngay_sinh: sinh.get(h.user_id) })) }, "/v1/push/tuan", dauNn(nn));
    if (!r.ok) baoLoi(new Error("cron_tuan_engine"), { noi: "cron", duong: "/v1/push/tuan", ma: r.res.status });
    const kq = r.ok ? (r.body as { ket_qua?: (TuanCuaToiPush | null)[] }).ket_qua ?? [] : [];
    lo.forEach((h, j) => { h.tuan_cua_toi = kq[j] ?? null; if (kq[j]) gan += 1; });
  }
  return gan;
}

const HUONG8 = new Set(["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"]);
type HuongNha = { huong_do?: number; huong?: string };

/** Y3: gắn `nha_tiet` cho người nhận mốc giao tiết có hồ sơ nhà trong tài khoản. Trả số người được gắn. Lỗi → 0 (vẫn gửi
 *  lời giao tiết chung). */
async function ganNhaTiet(dv: SupabaseClient, hang: Hang[], ngay: string, nn: NgonNguPush = "vi"): Promise<number> {
  const can = hang.filter((h) => h.moc_lich?.includes("giao_tiet"));
  if (!can.length) return 0;
  const huong = new Map<string, HuongNha>();
  for (let i = 0; i < can.length; i += 200) {
    const { data, error } = await dv.from("ho_so_nha").select("user_id, huong_do:du_lieu->huong_do, huong:du_lieu->>huong")
      .in("user_id", can.slice(i, i + 200).map((h) => h.user_id));
    if (error) return 0;                                        // 0018 chưa chạy → bỏ qua
    for (const r of (data ?? []) as { user_id: string; huong_do: unknown; huong: unknown }[]) {
      if (typeof r.huong_do === "number" && r.huong_do >= 0 && r.huong_do < 360) huong.set(r.user_id, { huong_do: r.huong_do });
      else if (typeof r.huong === "string" && HUONG8.has(r.huong)) huong.set(r.user_id, { huong: r.huong });
    }
  }
  const ds = can.filter((h) => huong.has(h.user_id));
  if (!ds.length) return 0;
  const r = await goiEngineDaKiem({ ngay_xem: ngay, nha: ds.map((h) => huong.get(h.user_id)!) }, "/v1/push/sang-nay", dauNn(nn));
  const kq = r.ok ? (r.body as { nha_tiet?: (NhaTiet | null)[] }).nha_tiet ?? [] : [];
  ds.forEach((h, i) => { h.nha_tiet = kq[i] ?? null; });
  return kq.filter(Boolean).length;
}

/** SAO-HV (0028): cấp Sao tháng cho mọi hội viên năm đang hiệu lực chưa nhận trong tháng (hàm SQL khoá theo tháng → chạy
 *  lặp không cộng hai lần; người dùng mở /tai-khoan trước thì cron bỏ qua họ). Chưa chạy 0028 (PGRST202) → null; lỗi khác
 *  báo Sentry. Service role — chỉ con số, không nội dung. */
export async function capSaoHoiVien(dv: SupabaseClient): Promise<number | null> {
  const { data, error } = await dv.rpc("hoi_vien_cap_sao_thang_tat_ca");
  if (error) {
    if (error.code !== "PGRST202") baoLoi(new Error("cron_hoi_vien_cap_sao_thang"), { noi: "cron", duong: "/api/cron/hang-ngay" });
    return null;
  }
  return typeof data === "number" ? data : 0;
}

/** TS-V3 / LG-ĐS / KC-4: xoá thật dữ liệu hết hạn đúng thời hạn ghi trong Chính sách quyền riêng tư — góp ý > 12 tháng,
 *  ký ức > 180 ngày (0016); phiếu kiểm chứng > 24 tháng, bài luận đã lưu > 365 ngày (0017); mốc nhắc > 400 ngày (0018).
 *  Migration nào chưa chạy → mục đó null. */
export async function donDuLieuHoc(dv: SupabaseClient): Promise<{ ok: boolean; ket_qua: Record<string, unknown> }> {
  // Rà vòng HỌC 2026-10-22: ba hàm dọn chạy ĐỘC LẬP — trước đây 0016 lỗi thì dừng ngay, phiếu kiểm chứng (0017) và mốc
  // nhắc việc (0018) không bao giờ được dọn. Hàm chưa có (migration chưa chạy, PGRST202) → null; lỗi khác báo Sentry
  // (chỉ tên hàm).
  // Q7 (0022): dọn phiếu sau 30 ngày hết hạn + máy GOM hàng đợi "đề xuất luật" cho người duyệt (chỉ số, không tự bật gì).
  // SAO-V (0025): quà tặng chương > 30 ngày (kể từ khi nhận, hoặc từ khi link hết hạn mà chưa ai nhận).
  // SAO-CG (0029): đánh dấu câu hỏi chuyên gia quá hạn trả lời + bỏ ảnh chụp hồ sơ 30 ngày sau khi trả lời / hoàn (câu hỏi + trả lời giữ).
  const [ts, tv, nv, ks, gx, qt, cgQh, cgDon] = await Promise.all(["don_du_lieu_hoc", "don_du_lieu_hoc_tuvi", "don_nhac_viec", "don_kiem_chung_sau", "gom_de_xuat_luat", "don_qua_tang_chuong",
    "danh_dau_qua_han_chuyen_gia", "don_chuyen_gia"].map(async (ham) => {
    const { data, error } = await dv.rpc(ham);
    if (error && error.code !== "PGRST202") baoLoi(new Error(`cron_don_${ham}`), { noi: "cron", duong: "/api/cron/don-du-lieu-hoc" });
    return error ? null : data;
  }));
  if (ts === null && tv === null && nv === null) {
    return { ok: false, ket_qua: { loi: "Chưa dọn được (chạy migration 0016–0018?)" } };
  }
  return { ok: true, ket_qua: { ...(ts as object | null ?? {}), tuvi: tv, nhac_viec: nv, kiem_chung_sau: ks, de_xuat_luat: gx, qua_tang: qt, chuyen_gia: { qua_han: cgQh, don: cgDon } } };
}

/** BLOG-9d: nhờ CMS nhập + chuẩn hoá bài NotFair MỚI (CMS làm, web chỉ gọi); BLOG-10: bài đạt điểm kiểm định thì CMS
 *  tự xuất bản, không đạt thì thành nháp chờ Chủ biên. Chưa nối CMS → bỏ qua. Có trần
 *  thời gian để cron ngày (60 giây) không bị cắt; bài còn lại để ngày sau. Lỗi không làm hỏng các việc khác của cron. */
/** RY-1: cùng đường, gọi CMS kéo bài RankYak còn thiếu (webhook lỡ). CMS chưa có RANKYAK_API_KEY → CMS trả co_khoa=false. */
export const tuDongRankYakCms = (conMs: number) => tuDongNotFairCms(conMs, "tu-dong-rankyak");

export async function tuDongNotFairCms(conMs: number, duong = "tu-dong-notfair"): Promise<Record<string, unknown>> {
  const goc = (process.env.CMS_URL || "").replace(/\/+$/, ""), bi = process.env.CMS_WEBHOOK_SECRET;
  if (!goc || !bi) return { bo_qua: "chua_noi_cms" };
  if (conMs < 20_000) return { bo_qua: "het_gio" };
  try {
    const r = await fetch(`${goc}/api/bai-viet/${duong}`, {
      method: "POST", headers: { "x-cms-bi-mat": bi }, signal: AbortSignal.timeout(Math.min(conMs - 5_000, 40_000)),
    });
    const d = await r.json().catch(() => ({})) as { moi?: { slug: string; diem: number; xuat_ban?: boolean; ly_do?: string; loi?: string }[];
      con_lai?: number; loi?: string };
    return { trang_thai: r.status, moi: d.moi?.map((m) => ({ slug: m.slug, diem: m.diem, xuat_ban: Boolean(m.xuat_ban),
      ...(m.ly_do ? { ly_do: m.ly_do } : {}), ...(m.loi ? { loi: m.loi } : {}) })) ?? [],
      con_lai: d.con_lai ?? null, ...(d.loi ? { loi: d.loi } : {}) };
  } catch (e) {
    return { loi: String((e as Error)?.name ?? e) };
  }
}

/** BN-1 (0046): chụp sổ tín hiệu theo tuần — chỉ CON SỐ TỔNG từ các bảng tầng HỌC (phiếu, phiếu sau 30 ngày, nhật ký hỏi,
 *  góp ý thần số), để /quan-tri/hoc có xu hướng theo tuần. SQL chụp lại 2 tuần đã kết thúc gần nhất (sổ trống → 26 tuần),
 *  chạy lại không trùng. Chưa chạy 0046 → bỏ qua, không lỗi cron. */
// BN-4 (0048): chấm các dòng sổ kết quả đã đến ngày kiểm. Web chỉ đọc SỐ (bn_ket_qua_den_han), gửi engine kết luận
// (luangiai/bo_nao.cham_ket_qua) rồi ghi lại (bn_ghi_cham). Engine không trả lời → để dòng lại cho hôm sau.
const KET_LUAN_HOP_LE = new Set(["dat", "khong_doi", "xau_di", "chua_du_mau"]);

export async function chamKetQua(dv: SupabaseClient): Promise<Record<string, unknown>> {
  const r = await dv.rpc("bn_ket_qua_den_han");
  if (r.error) return { bo_qua: "chưa chạy migration 0048" };
  const dong = locDongDenHan(r.data);
  if (!dong.length) return { den_han: 0 };
  const kq = await goiEngineDaKiem({ dong }, "/v1/quan-tri/bo-nao/cham",
    process.env.ENGINE_QUAN_TRI_KEY ? { "x-quan-tri-key": process.env.ENGINE_QUAN_TRI_KEY } : {}).catch(() => null);
  const tra = kq && kq.ok ? (kq.body as { dong?: { id?: unknown; ket_luan?: unknown }[] }).dong : null;
  if (!Array.isArray(tra)) return { den_han: dong.length, bo_qua: "engine chưa trả lời" };
  const theoId = new Map(dong.map((d) => [d.id, d]));
  const dem: Record<string, number> = {};
  for (const t of tra) {
    const d = typeof t?.id === "number" ? theoId.get(t.id) : undefined;
    if (!d || typeof t.ket_luan !== "string" || !KET_LUAN_HOP_LE.has(t.ket_luan)) continue;
    const g = await dv.rpc("bn_ghi_cham", { p_id: d.id, p_ket_luan: t.ket_luan, p_sau_nguoi: d.sau_nguoi, p_sau_kd: d.sau_kd });
    const ten = g.error ? "loi" : String(g.data ?? "loi");
    dem[ten] = (dem[ten] ?? 0) + 1;
  }
  return { den_han: dong.length, bo: dong.length - tra.length, ...dem };   // bo = dòng engine từ chối (số không hợp lệ)
}

export async function chupTinHieu(dv: SupabaseClient): Promise<Record<string, unknown>> {
  const r = await dv.rpc("bn_chup_tin_hieu");
  if (r.error) return { bo_qua: "chưa chạy migration 0046" };
  return (r.data ?? {}) as Record<string, unknown>;
}
