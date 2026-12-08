// Việc chạy theo lịch (Vercel Cron, Bearer CRON_SECRET). Vercel Hobby chỉ cho 2 cron / project → gom việc hằng ngày vào
// MỘT route /api/cron/hang-ngay (8:03 sáng giờ VN: gửi nhắc Web Push rồi dọn dữ liệu hết hạn); đối soát thanh toán giữ
// cron riêng. Các route lẻ (/api/cron/nhac-day, /api/cron/don-du-lieu-hoc) vẫn còn để chạy tay từng việc.
import { timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { baoLoi } from "@/lib/giam-sat";
import { goiEngineDaKiem } from "@/lib/proxy";
import { ghepThongBao, guiPushChiTiet, laThuHai, homNayVn, khoaVapid, type DangKyPush, type GioThuanKyMon, type GoiSangNay, type KetQuaGui, type NguoiNhan, type NhaTiet, type ThangHaiLaSo, type TuanCuaToiPush } from "@/lib/web-push";
import { laSoTuHangHoSo, type HangLaSo } from "@/lib/push-thang";

export function dungKhoaCron(req: Request): boolean {
  const bi = process.env.CRON_SECRET;
  const dua = req.headers.get("authorization") ?? "";
  if (!bi || bi.length < 16) return false;
  const a = Buffer.from(dua), b = Buffer.from(`Bearer ${bi}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

type Hang = NguoiNhan & { user_id: string; thiet_bi: (DangKyPush & { id: string })[] };
type Lang = "vi" | "en";

/** EN-ALL GĐ 9: đọc `ngon_ngu` từ `push_tuy_chon` và `push_dang_ky` (0044). Chưa chạy 0044 → bỏ qua nhẹ nhàng, mặc định "vi". */
async function ganNgonNguNguoiNhan(dv: SupabaseClient, hang: Hang[]): Promise<void> {
  if (!hang.length) return;
  const map = new Map<string, Lang>();
  for (let i = 0; i < hang.length; i += 200) {
    const ids = hang.slice(i, i + 200).map((h) => h.user_id);
    const { data, error } = await dv.from("push_tuy_chon").select("user_id,ngon_ngu").in("user_id", ids);
    if (error) return;   // 0044 chưa chạy → giữ mặc định "vi"
    for (const r of (data ?? []) as { user_id: string; ngon_ngu?: string | null }[]) {
      if (r.ngon_ngu === "en" || r.ngon_ngu === "vi") map.set(r.user_id, r.ngon_ngu);
    }
    const thieu = ids.filter((id) => !map.has(id));
    if (thieu.length) {
      const { data: dk } = await dv.from("push_dang_ky").select("user_id,ngon_ngu").in("user_id", thieu);
      for (const r of (dk ?? []) as { user_id: string; ngon_ngu?: string | null }[]) {
        if (!map.has(r.user_id) && (r.ngon_ngu === "en" || r.ngon_ngu === "vi")) map.set(r.user_id, r.ngon_ngu);
      }
    }
  }
  for (const h of hang) h.ngon_ngu = map.get(h.user_id) ?? "vi";
}

const langCua = (h: Hang): Lang => (h.ngon_ngu === "en" ? "en" : "vi");
const dauLang = (lang: Lang): Record<string, string> => (lang === "en" ? { "x-ngon-ngu": "en" } : {});

/** KC-4 GĐ1–GĐ2 + EN-ALL GĐ 9: gửi Web Push buổi sáng theo đúng ngôn ngữ từng người nhận (`vi` | `en`). */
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
  await ganNgonNguNguoiNhan(dv, hang);

  const langs: Lang[] = hang.some((h) => langCua(h) === "en") ? ["vi", "en"] : ["vi"];
  const snTheo: Record<Lang, GoiSangNay | null> = { vi: null, en: null };
  for (const lang of langs) {
    const nhom = hang.filter((h) => langCua(h) === lang && (h.sang_nay || h.moc_lich?.length));
    if (!nhom.length) continue;
    const ngaySinh = [...new Set(nhom.map((h) => h.ngay_sinh).filter((x): x is string => Boolean(x)))];
    const r = await goiEngineDaKiem({ ngay_xem: ngay, ngay_sinh: ngaySinh }, "/v1/push/sang-nay", dauLang(lang));
    if (r.ok) snTheo[lang] = r.body as GoiSangNay;
  }

  let soNha = 0;
  for (const lang of langs) {
    if (snTheo[lang]?.moc_lich.some((m) => m.nhom.includes("giao_tiet"))) {
      soNha += await ganNhaTiet(dv, hang.filter((h) => langCua(h) === lang), ngay, lang);
    }
  }
  let soThang = 0;
  if (ngay.endsWith("-01")) {
    for (const lang of langs) soThang += await ganThangHaiLaSo(dv, hang.filter((h) => langCua(h) === lang), ngay, lang);
  }
  let soTuan = 0;
  if (laThuHai(ngay)) {
    for (const lang of langs) soTuan += await ganTuanCuaToi(dv, hang.filter((h) => langCua(h) === lang), ngay, lang);
  }
  const kyMonTheo: Record<Lang, GioThuanKyMon | null> = { vi: null, en: null };
  for (const lang of langs) {
    if (hang.some((h) => langCua(h) === lang && h.nhac?.length)) {
      const r = await goiEngineDaKiem({ ngay_xem: ngay }, "/v1/push/ky-mon", dauLang(lang));
      if (r.ok) kyMonTheo[lang] = ((r.body as { gio_thuan?: GioThuanKyMon | null }).gio_thuan) ?? null;
    }
  }

  const dem: Record<KetQuaGui | "loi_ghi" | "khong_co_gi", number> = { ok: 0, het_han: 0, loi: 0, loi_ghi: 0, khong_co_gi: 0 };
  const ma_loi: Record<string, number> = {};
  for (let i = 0; i < hang.length; i += 10) {
    await Promise.all(hang.slice(i, i + 10).flatMap((h) => {
      const lang = langCua(h);
      const goi = ghepThongBao(h, snTheo[lang], ngay, kyMonTheo[lang], lang);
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
  return {
    ngay, nguoi: hang.length, sang_nay: Boolean(snTheo.vi || snTheo.en), nha_tiet: soNha,
    ky_mon: Boolean(kyMonTheo.vi || kyMonTheo.en), thang_hai_la_so: soThang, tuan_cua_toi: soTuan, ...dem, ma_loi,
  };
}

const COT_LA_SO_0033 = "user_id,ngay_sinh,gio_sinh,gioi_tinh,vung,noi_sinh,gio_mua_he,do_tin_gio,utc_noi_sinh";
const COT_LA_SO_0007 = "user_id,ngay_sinh,gio_sinh,gioi_tinh,vung,noi_sinh,gio_mua_he,do_tin_gio";

async function ganThangHaiLaSo(dv: SupabaseClient, hang: Hang[], ngay: string, lang: Lang): Promise<number> {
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
    if (error) ({ data, error } = await doc(COT_LA_SO_0007));
    if (error) { if (i === 0) return 0; break; }
    for (const r of data ?? []) laSo.set(r.user_id, r);
  }
  const ds = can.map((h) => ({ h, la_so: laSoTuHangHoSo(laSo.get(h.user_id)) })).filter((x) => x.la_so);
  let gan = 0;
  for (let i = 0; i < ds.length; i += 200) {
    const lo = ds.slice(i, i + 200);
    const r = await goiEngineDaKiem({ ngay_xem: ngay, nguoi: lo.map((x) => ({ la_so: x.la_so })) }, "/v1/push/thang-hai-la-so", dauLang(lang));
    const kq = r.ok ? (r.body as { ket_qua?: (ThangHaiLaSo | null)[] }).ket_qua ?? [] : [];
    lo.forEach((x, j) => { x.h.thang_hai_la_so = kq[j] ?? null; if (kq[j]) gan += 1; });
  }
  return gan;
}

async function ganTuanCuaToi(dv: SupabaseClient, hang: Hang[], ngay: string, lang: Lang): Promise<number> {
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
    const r = await goiEngineDaKiem({ ngay_xem: ngay, nguoi: lo.map((h) => ({ ngay_sinh: sinh.get(h.user_id) })) }, "/v1/push/tuan", dauLang(lang));
    if (!r.ok) baoLoi(new Error("cron_tuan_engine"), { noi: "cron", duong: "/v1/push/tuan", ma: r.res.status });
    const kq = r.ok ? (r.body as { ket_qua?: (TuanCuaToiPush | null)[] }).ket_qua ?? [] : [];
    lo.forEach((h, j) => { h.tuan_cua_toi = kq[j] ?? null; if (kq[j]) gan += 1; });
  }
  return gan;
}

const HUONG8 = new Set(["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"]);
type HuongNha = { huong_do?: number; huong?: string };

async function ganNhaTiet(dv: SupabaseClient, hang: Hang[], ngay: string, lang: Lang): Promise<number> {
  const can = hang.filter((h) => h.moc_lich?.includes("giao_tiet"));
  if (!can.length) return 0;
  const huong = new Map<string, HuongNha>();
  for (let i = 0; i < can.length; i += 200) {
    const { data, error } = await dv.from("ho_so_nha").select("user_id, huong_do:du_lieu->huong_do, huong:du_lieu->>huong")
      .in("user_id", can.slice(i, i + 200).map((h) => h.user_id));
    if (error) return 0;
    for (const r of (data ?? []) as { user_id: string; huong_do: unknown; huong: unknown }[]) {
      if (typeof r.huong_do === "number" && r.huong_do >= 0 && r.huong_do < 360) huong.set(r.user_id, { huong_do: r.huong_do });
      else if (typeof r.huong === "string" && HUONG8.has(r.huong)) huong.set(r.user_id, { huong: r.huong });
    }
  }
  const ds = can.filter((h) => huong.has(h.user_id));
  if (!ds.length) return 0;
  const r = await goiEngineDaKiem({ ngay_xem: ngay, nha: ds.map((h) => huong.get(h.user_id)!) }, "/v1/push/sang-nay", dauLang(lang));
  const kq = r.ok ? (r.body as { nha_tiet?: (NhaTiet | null)[] }).nha_tiet ?? [] : [];
  ds.forEach((h, i) => { h.nha_tiet = kq[i] ?? null; });
  return kq.filter(Boolean).length;
}

export async function capSaoHoiVien(dv: SupabaseClient): Promise<number | null> {
  const { data, error } = await dv.rpc("hoi_vien_cap_sao_thang_tat_ca");
  if (error) {
    if (error.code !== "PGRST202") baoLoi(new Error("cron_hoi_vien_cap_sao_thang"), { noi: "cron", duong: "/api/cron/hang-ngay" });
    return null;
  }
  return typeof data === "number" ? data : 0;
}

export async function donDuLieuHoc(dv: SupabaseClient): Promise<{ ok: boolean; ket_qua: Record<string, unknown> }> {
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
