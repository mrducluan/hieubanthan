// TS-V3 tầng HỌC — "Học từ góp ý": góp ý đúng/chưa đúng của người dùng (ẩn danh, chỉ chữ ký số) gom thành cụm.
// Cụm đủ 5 lần "chưa đúng" chuyển "chờ duyệt"; người duyệt đọc mẫu ghi chú, sửa KB ở Kho tri thức (PR) rồi đánh dấu
// "đã sửa". Hệ thống KHÔNG tự bật luật. Đọc qua qt_cum_bat_thuong (migration 0016).
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { BaoCong } from "@/components/quan-tri/BaoCong";
import { congQuanTri } from "@/lib/quan-tri";
import { CumGopY } from "./CumGopY";
import { SoanLaiLech } from "./SoanLaiLech";
import { TaiBaoCaoTuan } from "./TaiBaoCaoTuan";
import { TrongTai } from "./TrongTai";
import { KhungBoNao } from "./KhungBoNao";
import { KhungHangDoi, type KetQuaHangDoi } from "./KhungHangDoi";
import { KhungKetQua, type DongKetQua } from "./KhungKetQua";
import type { DongTinHieu } from "@/lib/bo-nao";
import { duongSuaKb, tepKbCuaMa, type DongBaoCao } from "@/lib/kb-cua-ma";
import { DungKhoVec, DuyetDeXuat, DuyetVec } from "./HocTuvi";
import { mangCuaMa, nhanMau, TEN_LOAI_KIEM_CHUNG, TEN_MANG, tinhKiemChung, tinhTheoPhaiCachDoc, type DongKiemChung } from "@/lib/kiem-chung";
import { khachDichVu } from "@/lib/thanh-toan/cong";
import { goiEngineDaKiem } from "@/lib/proxy";
import { tinhTrangMigration } from "@/lib/migration-qt";
import { gomRadarToMo, MIGRATION_TRUC_HOC, tongKetMigrationHoc, type CauHoiNhatKy } from "@/lib/radar-to-mo";

export const metadata: Metadata = { title: "Học từ góp ý" };

const TT: [string, string][] = [["cho_duyet", "Chờ duyệt"], ["theo_doi", "Đang theo dõi"], ["da_sua", "Đã sửa"], ["bo_qua", "Bỏ qua"]];
const PHAI: Record<string, string> = { pitago: "Pitago", chaldea: "Chaldea", kabbalah: "Qabalah (đã bỏ)", tong_hop: "Tổng hợp" };

interface Cum {
  id: number; chu_ky_mau: string; phai: string; linh_vuc: string | null; ma_cau: string | null; so_lan: number;
  mau_ghi_chu: string[]; trang_thai: string; luat_de_xuat: string | null; cap_nhat: string;
}
interface DuLieu {
  tong_30_ngay: { gop_y: number; dung: number; co_ghi_chu: number };
  theo_phai: Record<string, { gop_y: number; dung: number }>;
  cum: Cum[];
}
const tyLe = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");

// LG-ĐS (migration 0017): thống kê kiểm chứng Tử vi + kho vectơ ý định.
const TT_VEC: [string, string][] = [["cho_duyet", "Chờ duyệt"], ["hoat_dong", "Hoạt động"], ["tat", "Đã tắt"]];
const TEN_Y_DINH: Record<string, string> = {
  di_hay_o: "Đi hay ở", tai_van: "Tài vận", hoc_hanh_con: "Học hành của con", phan_van: "Phân vân lựa chọn",
  ba_thang_toi: "3 tháng tới", chon_thoi_diem: "Chọn thời điểm", tong_quan_nam: "Tổng quan năm", hieu_ban_than: "Hiểu bản thân",
};
interface CauVec { id: number; y_dinh: string; cau: string; nguon: string; so_xac_nhan: number; trang_thai: string; cap_nhat: string }
interface HocTuvi {
  kiem_chung: DongKiemChung[];
  phieu: { tong: number; trong_30_ngay: number; nguoi: number };
  luan_giai_luu: { bai: number; nguoi: number };
  tu_luu: number;
  vec_theo_trang_thai: Record<string, number>;
  vec: CauVec[];
}

// Q7 (migration 0022): hàng đợi "đề xuất luật" máy gom + phiếu sau 30 ngày.
const TT_DX: [string, string][] = [["cho_duyet", "Chờ duyệt"], ["da_sua", "Đã sửa"], ["bo_qua", "Bỏ qua"]];
const LY_DO_DX: Record<string, string> = { ti_le_thap: "≥ 100 phiếu, dưới 40% đúng", sau_30_nhu_cu: "≥ 30 phiếu sau 30 ngày, ≥ 60% \"như cũ\"" };
interface DeXuat { id: number; loai: string; mau: string; ly_do: string; so_phieu: number; ti_le_dung: number | null; so_phieu_sau: number; ti_le_nhu_cu: number | null; trang_thai: string; ghi_chu: string | null; cap_nhat: string }
interface HocDeXuat {
  de_xuat: DeXuat[]; theo_trang_thai: Record<string, number>;
  phieu_sau: { tong: number; trong_30_ngay: number; da_lam: number; tot_hon: number };
  phieu_sau_theo_ma: { loai: string; mau: string; so_phieu: number; da_lam: number; tot_hon: number; nhu_cu: number }[];
}

export default async function Page({ searchParams }: { searchParams: Promise<{ tt?: string; vec?: string; dx?: string }> }) {
  const p = await congQuanTri();
  if (p.trang !== "ok") return <BaoCong trang={p.trang} email={"email" in p ? p.email : null} />;
  const sp = await searchParams;
  const tt = TT.some(([k]) => k === sp.tt) ? sp.tt! : "cho_duyet";
  const ttVec = TT_VEC.some(([k]) => k === sp.vec) ? sp.vec! : "cho_duyet";
  const ttDx = TT_DX.some(([k]) => k === sp.dx) ? sp.dx! : "cho_duyet";
  const [{ data, error }, tv, dx, nn, ttMig, nhatKyChuaPhu, boNao] = await Promise.all([
    p.sb.rpc("qt_cum_bat_thuong", { p_trang_thai: tt }),
    p.sb.rpc("thong_ke_hoc_tuvi", { p_trang_thai: ttVec }),
    p.sb.rpc("thong_ke_de_xuat_luat", { p_trang_thai: ttDx }),
    docTheoNgonNgu(),
    tinhTrangMigration(),
    p.sb.rpc("nhat_ky_hoi_gan_day", { p_mo_dun: null, p_chi_khong_phu: true, p_gioi_han: 40 }),
    p.sb.rpc("bn_tin_hieu", { p_tuan: 12 }),   // BN-1 (0046): sổ tín hiệu theo tuần — chỉ số tổng
  ]);
  const lech = await lechNgonNgu(nn);
  const hangDoi = await docHangDoi(p.sb);
  const soKq = await p.sb.rpc("bn_ket_qua_xem");   // BN-4 (0048): sổ kết quả — chỉ số tổng
  const dongThuan = await docDongThuan();
  const sucKhoeMig = tongKetMigrationHoc(ttMig);
  const radar = !nhatKyChuaPhu.error && Array.isArray(nhatKyChuaPhu.data) ? gomRadarToMo(nhatKyChuaPhu.data as CauHoiNhatKy[]).slice(0, 4) : [];
  const khungTrucHoc = (<>
    <KhungSucKhoeTrucHoc mig={sucKhoeMig} radar={radar} />
    <KhungBoNao dong={boNao.error || !Array.isArray(boNao.data) ? null : (boNao.data as DongTinHieu[])} />
    <KhungHangDoi d={hangDoi} />
    <KhungKetQua dong={soKq.error || !Array.isArray(soKq.data) ? null : (soKq.data as DongKetQua[])} />
  </>);
  const khungTuvi = (<>
    <KhungTuvi d={tv.error ? null : (tv.data as HocTuvi)} ttVec={ttVec} tt={tt} />
    <KhungDeXuat d={dx.error ? null : (dx.data as HocDeXuat)} ttDx={ttDx} tt={tt} ttVec={ttVec} />
    <KhungLechNgonNgu d={lech} />
    <KhungDongThuan d={dongThuan} />
  </>);
  if (error) {
    return (
      <div className="space-y-6">
        {khungTrucHoc}
        <Card><p role="alert" className="text-sm text-cinnabar">Chưa đọc được góp ý (chạy migration 0016 trên Supabase; vai trò chủ sở hữu, biên tập hoặc thẩm định).</p></Card>
        {khungTuvi}
      </div>
    );
  }
  const d = data as DuLieu;
  return (
    <div className="space-y-6" data-testid="qt-hoc">
      <div>
        <h1 className="text-2xl">Học từ góp ý &amp; Trục tri thức tự tiến hóa</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Góp ý "đúng / chưa đúng" dưới mỗi hộp luận giải &amp; câu trả lời hỏi đáp — chỉ lưu mã định danh, không tên, không ngày sinh.
          Cụm đủ ngưỡng sẽ vào hàng chờ duyệt. Sửa nội dung ở
          <Link href="/quan-tri/tri-thuc" className="mx-1 text-gold hover:underline">Kho tri thức</Link>rồi đánh dấu "Đã sửa".
        </p>
      </div>
      {khungTrucHoc}
      <div className="grid gap-3 sm:grid-cols-3">
        <Card><p className="text-xs text-fg-muted">Góp ý 30 ngày</p><p className="text-2xl">{d.tong_30_ngay.gop_y}</p></Card>
        <Card><p className="text-xs text-fg-muted">Tỉ lệ "đúng"</p><p className="text-2xl">{tyLe(d.tong_30_ngay.dung, d.tong_30_ngay.gop_y)}</p></Card>
        <Card><p className="text-xs text-fg-muted">Có ghi chú (đã đồng ý)</p><p className="text-2xl">{d.tong_30_ngay.co_ghi_chu}</p></Card>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        {Object.entries(d.theo_phai).map(([ph, v]) => (
          <Badge key={ph}>{PHAI[ph] ?? ph}: {v.gop_y} góp ý · {tyLe(v.dung, v.gop_y)} đúng</Badge>
        ))}
      </div>
      <nav aria-label="Trạng thái cụm" className="flex flex-wrap gap-2 text-sm">
        {TT.map(([k, ten]) => (
          <Link key={k} href={`/quan-tri/hoc?tt=${k}`} aria-current={k === tt ? "page" : undefined}
            className={k === tt ? "rounded-full bg-gold/15 px-3 py-1 text-gold" : "rounded-full border border-line px-3 py-1 text-fg-muted"}>{ten}</Link>
        ))}
      </nav>
      {d.cum.length === 0 ? <p className="text-sm text-fg-muted">Chưa có cụm nào ở trạng thái này.</p> : (
        <div className="grid gap-3">
          {d.cum.map((c) => (
            <Card key={c.id} data-testid="cum-gop-y">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono text-sm">{c.chu_ky_mau}</p>
                <span className="text-xs text-gold">{c.so_lan} lần "chưa đúng" · {PHAI[c.phai] ?? c.phai}</span>
              </div>
              {c.mau_ghi_chu.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-fg-muted">{c.mau_ghi_chu.map((g, i) => <li key={i}>{g}</li>)}</ul>
              )}
              {c.trang_thai !== "bo_qua" && <CumGopY id={c.id} luat={c.luat_de_xuat} />}
            </Card>
          ))}
        </div>
      )}
      {khungTuvi}
    </div>
  );
}

// HTT-1 — lệch tỉ lệ "Đúng với mình" theo ngôn ngữ: web đọc số từ Supabase (0034) rồi đưa engine tính z-test (engine không chạm
// DB); kết quả là hàng đợi cho NGƯỜI DUYỆT xem lại bản chuyển ngữ — máy không tự sửa lời.
interface DongNgonNgu { mau: string; ngon_ngu: string; dung: number; chua_dung: number }
interface MaLech { mau: string; ngon_ngu: string; so_voi?: string; n_goc: number; ti_le_goc: number; n: number; ti_le: number; delta: number; z: number; p: number; de_xuat: string }
interface KetQuaLech { lech: MaLech[]; so_ma_so: number; so_cap_du: number; nguong: { toi_thieu: number; delta: number; z: number } }

/** HTT-1 (migration 0034): hàm chỉ cấp quyền cho service role (bảng phiếu không mở cho người dùng) → gọi bằng khoá máy chủ, SAU cổng
 *  quản trị + MFA của trang. Gọi bằng phiên người xem (`p.sb`) luôn bị từ chối và trang báo nhầm "chưa chạy migration". */
async function docTheoNgonNgu(): Promise<DongNgonNgu[] | null> {
  const r = await khachDichVu()?.rpc("ty_le_kiem_chung_ngon_ngu", { p_toi_thieu: 30 });
  return r && !r.error ? (r.data as DongNgonNgu[]) : null;
}

async function lechNgonNgu(dong: DongNgonNgu[] | null): Promise<KetQuaLech | null | "chua_bat"> {
  if (!dong) return "chua_bat";
  const nnKhac = new Set(dong.filter((d) => d.ngon_ngu !== "vi").map((d) => d.mau));
  const gui = dong.filter((d) => nnKhac.has(d.mau));
  if (!gui.length) return { lech: [], so_ma_so: 0, so_cap_du: 0, nguong: { toi_thieu: 100, delta: 0.15, z: 1.96 } };
  const kq = await goiEngineDaKiem({ dong: gui.slice(0, 10_000) }, "/v1/quan-tri/lech-ngon-ngu",
    process.env.ENGINE_QUAN_TRI_KEY ? { "x-quan-tri-key": process.env.ENGINE_QUAN_TRI_KEY } : {}).catch(() => null);
  return kq && kq.ok ? (kq.body as KetQuaLech) : null;
}

/** BN-2 (migration 0047): phiếu gộp theo nhóm mã (đếm theo người) chỉ service role đọc — gọi bằng khoá máy chủ, SAU cổng quản
 *  trị + MFA của trang; loại câu hỏi không phủ 30 ngày đọc bằng phiên người xem (thong_ke_hoi). Engine xếp hàng đợi. */
async function docHangDoi(sb: { rpc: (ten: string, tham?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }> }): Promise<KetQuaHangDoi | null | "chua_bat"> {
  const r = await khachDichVu()?.rpc("bn_phieu_theo_nhom", { p_toi_thieu: 5 });
  if (!r || r.error || !Array.isArray(r.data)) return "chua_bat";
  const h = await sb.rpc("thong_ke_hoi", { p_ngay: 30 });
  const hoi = !h.error && h.data && Array.isArray((h.data as { loai_khong_phu?: unknown }).loai_khong_phu)
    ? ((h.data as { loai_khong_phu: { mo_dun: string; loai: string; so: number }[] }).loai_khong_phu) : [];
  const kq = await goiEngineDaKiem({ nhom: (r.data as unknown[]).slice(0, 5_000), hoi: hoi.slice(0, 500) }, "/v1/quan-tri/bo-nao/hang-doi",
    process.env.ENGINE_QUAN_TRI_KEY ? { "x-quan-tri-key": process.env.ENGINE_QUAN_TRI_KEY } : {}).catch(() => null);
  return kq && kq.ok ? (kq.body as KetQuaHangDoi) : null;
}

function KhungSucKhoeTrucHoc({ mig, radar }: {
  mig: ReturnType<typeof tongKetMigrationHoc>;
  radar: ReturnType<typeof gomRadarToMo>;
}) {
  return (
    <Card data-testid="qt-truc-hoc-db-kb">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl">Trục sống DB ↔ KB tự tiến hóa</h2>
        <span className="text-xs text-fg-muted">
          {mig.doc_duoc ? `${mig.da_chay.length}/${MIGRATION_TRUC_HOC.length} bảng tự học đã bật` : "Chưa đọc được trạng thái migration"}
        </span>
      </div>
      {mig.doc_duoc && mig.con_thieu.length > 0 && (
        <div className="mt-3 rounded-xl border border-cinnabar/40 bg-cinnabar/10 p-3 text-xs text-fg">
          <p className="font-medium text-cinnabar">Còn {mig.con_thieu.length} migration tầng HỌC cần chạy trong Supabase SQL Editor để bật 100% trí nhớ tự học:</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-fg-muted">
            {mig.con_thieu.map((m) => (
              <li key={m.so}><code>supabase/migrations/{m.so}_*.sql</code> — {m.vai_tro}</li>
            ))}
          </ul>
        </div>
      )}
      {mig.doc_duoc && mig.con_thieu.length === 0 && (
        <p className="mt-2 text-xs text-jade">Tất cả 8 bảng/hàm cốt lõi của tầng HỌC trên DB đã sẵn sàng thu nhận tín hiệu thực chứng.</p>
      )}
      {radar.length > 0 && (
        <div className="mt-4 border-t border-line/60 pt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-fg">Mạch tò mò người dùng đang hỏi mà KB chưa phủ sâu</p>
            <Link href="/quan-tri/hoi-dap" className="text-xs text-gold hover:underline">Mở toàn bộ Radar Hỏi đáp →</Link>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
            {radar.map((r) => (
              <Link key={r.ma} href={r.tep_kb[0]?.duong ?? "/quan-tri/tri-thuc"}
                className="rounded-full border border-gold/40 bg-gold/5 px-3 py-1 text-fg hover:border-gold">
                {r.ten} ({r.so_cau}) · <span className="text-gold">{r.tep_kb[0]?.nhan}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function KhungLechNgonNgu({ d }: { d: KetQuaLech | null | "chua_bat" }) {
  return (
    <Card data-testid="qt-lech-ngon-ngu">
      <h2 className="text-xl">Lệch theo ngôn ngữ — bản dịch có được thấy đúng như bản Việt?</h2>
      <p className="mt-1 text-sm text-fg-muted">
        Cùng một mã hộp, so tỉ lệ "Đúng với mình" ở bản tiếng Anh với bản Việt (kiểm định hai tỉ lệ, một phía: cần ≥ 100 phiếu mỗi bên,
        lệch hơn 15 điểm và Z ≥ 1,96); biến thể thị trường (en-us) còn được so với chính bản en (A/B bản phủ, Ý7). Mã lệch = NGƯỜI DUYỆT xem lại lời ở <code>kb/data/en/</code>; máy không tự viết lại — nút "Soạn lại nháp" chỉ gọi máy chuyển ngữ
        soạn bản nháp cho đúng cụm KB của mã, người duyệt chọn chuỗi rồi mở PR (HTT-2 H6).
      </p>
      {d === "chua_bat" ? (
        <p role="alert" className="mt-2 text-sm text-cinnabar">Chưa đọc được (chạy migration 0034 trên Supabase; phiếu bản /en mới mang ngôn ngữ).</p>
      ) : d === null ? (
        <p role="alert" className="mt-2 text-sm text-cinnabar">Engine chưa trả kết quả — thử tải lại.</p>
      ) : (
        <>
          <p className="mt-2 text-sm text-fg-muted">{d.so_ma_so} mã có phiếu ở ngôn ngữ khác · {d.so_cap_du} cặp đủ mẫu · <b className="text-fg">{d.lech.length}</b> mã lệch.</p>
          {d.lech.length > 0 && (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs text-fg-muted"><th className="py-1 pr-3">Mã</th><th className="py-1 pr-3">Bản</th><th className="py-1 pr-3">So với</th><th className="py-1 pr-3">Bản dịch</th><th className="py-1 pr-3">Lệch</th><th className="py-1">Z</th></tr></thead>
                <tbody>
                  {d.lech.map((x) => (
                    <tr key={`${x.mau}|${x.ngon_ngu}|${x.so_voi ?? "vi"}`} className="border-t border-line/50 align-top" data-testid="ma-lech">
                      <td className="py-1.5 pr-3"><span className="font-mono text-xs">{x.mau}</span><br /><span className="text-xs text-fg-muted">{nhanMau("doi_song", x.mau)}</span>
                        <SoanLaiLech ma={x.mau} ngonNgu={x.ngon_ngu} /></td>
                      <td className="py-1.5 pr-3">{x.ngon_ngu}</td>
                      <td className="py-1.5 pr-3">{x.so_voi ?? "vi"}: {Math.round(x.ti_le_goc * 100)}% / {x.n_goc}</td>
                      <td className="py-1.5 pr-3">{Math.round(x.ti_le * 100)}% / {x.n}</td>
                      <td className="py-1.5 pr-3 text-gold">−{Math.round(x.delta * 100)} điểm</td>
                      <td className="py-1.5">{x.z}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function KhungTuvi({ d, ttVec, tt }: { d: HocTuvi | null; ttVec: string; tt: string }) {
  if (!d) {
    return (
      <Card data-testid="qt-hoc-tuvi">
        <h2 className="text-xl">Tử vi — kiểm chứng &amp; kho ý định</h2>
        <p role="alert" className="mt-2 text-sm text-cinnabar">Chưa đọc được (bật extension vector + chạy migration 0017 trên Supabase).</p>
      </Card>
    );
  }
  const kc = tinhKiemChung(d.kiem_chung);
  // HỌC-ĐS: phiếu theo mảng (Tử vi · Bát tự · Phong thuỷ · Kinh Dịch · Thần số) — cùng một bảng, gom theo mã.
  const theoMang: Record<string, { phieu: number; ma: number; xemLai: number }> = {};
  for (const r of d.kiem_chung) {
    const m = mangCuaMa(r.loai, r.mau);
    const t = (theoMang[m] ??= { phieu: 0, ma: 0, xemLai: 0 });
    t.phieu += r.dung + r.chua_dung; t.ma += 1;
    if (r.dung + r.chua_dung >= 100 && r.dung / (r.dung + r.chua_dung) < 0.4) t.xemLai += 1;
  }
  return (
    <section className="space-y-4" data-testid="qt-hoc-tuvi">
      <div>
        <h2 className="text-xl">Kiểm chứng mọi mảng &amp; kho ý định</h2>
        <p className="mt-1 text-sm text-fg-muted">
          Phiếu "Đúng với mình / Chưa đúng" theo mã thẻ (một phiếu mỗi người mỗi mã, chỉ mã — không chữ, không lá số, không
          ngày sinh). Mã đủ 30 phiếu mới có tỉ lệ; ≥ 100 phiếu mà dưới 40% đúng → hộp tự xuống "Vì sao nói vậy" và xếp lên
          đầu bảng này để xem lại KB (sửa qua Kho tri thức bằng PR, máy không tự sửa).
        </p>
      </div>
      <div className="flex flex-wrap gap-2 text-sm" data-testid="qt-kiem-chung-mang">
        {Object.entries(theoMang).map(([m, t]) => (
          <Badge key={m}>{TEN_MANG[m] ?? m}: {t.phieu} phiếu · {t.ma} mã{t.xemLai ? ` · ${t.xemLai} đang xem lại` : ""}</Badge>
        ))}
        {Object.keys(theoMang).length === 0 && <span className="text-fg-muted">Chưa có phiếu nào.</span>}
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <Card><p className="text-xs text-fg-muted">Phiếu còn hạn</p><p className="text-2xl">{d.phieu.tong}</p></Card>
        <Card><p className="text-xs text-fg-muted">Phiếu 30 ngày · người bấm</p><p className="text-2xl">{d.phieu.trong_30_ngay} · {d.phieu.nguoi}</p></Card>
        <Card><p className="text-xs text-fg-muted">Bài luận đã lưu · người</p><p className="text-2xl">{d.luan_giai_luu.bai} · {d.luan_giai_luu.nguoi}</p></Card>
        <Card><p className="text-xs text-fg-muted">Bật tự lưu</p><p className="text-2xl">{d.tu_luu}</p></Card>
      </div>
      {(() => {
        const theoPhaiCd = tinhTheoPhaiCachDoc(d.kiem_chung);
        if (!theoPhaiCd.length) return null;
        return (
          <Card data-testid="qt-cach-doc-theo-phai">
            <h3 className="text-base font-medium">Các cách đọc — tỉ lệ &ldquo;Đúng với mình&rdquo; theo từng trường phái</h3>
            <p className="mt-0.5 text-xs text-fg-muted">Gom từ mã <code>*.cd.&lt;phái&gt;.*</code> để theo dõi phái nào người dùng thấy sát thực tế nhất.</p>
            <table className="mt-2 w-full text-sm">
              <thead><tr className="text-left text-xs text-fg-muted"><th className="py-1">Trường phái</th><th className="text-right">Đúng</th><th className="text-right">Chưa đúng</th><th className="text-right">Tổng phiếu</th><th className="text-right">Tỉ lệ đúng</th></tr></thead>
              <tbody>
                {theoPhaiCd.map((p) => (
                  <tr key={p.ma} className="border-t border-line">
                    <td className="py-1">{p.ten}</td>
                    <td className="text-right">{p.dung}</td>
                    <td className="text-right">{p.chua_dung}</td>
                    <td className="text-right">{p.tong}</td>
                    <td className={`text-right font-medium ${p.tong >= 30 && p.ti_le_dung < 0.4 ? "text-cinnabar" : ""}`}>{Math.round(p.ti_le_dung * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        );
      })()}
      {kc.du.length === 0 ? (
        <p className="text-sm text-fg-muted">Chưa mã nào đủ 30 phiếu ({kc.chuaDu} mã đang gom phiếu).</p>
      ) : (
        <Card>
          <table className="w-full text-sm" data-testid="qt-kiem-chung-tuvi">
            <thead><tr className="text-left text-xs text-fg-muted"><th className="py-1">Mảng</th><th>Mã</th><th>Nghĩa</th><th className="text-right">Đúng</th><th className="text-right">Phiếu</th><th className="pl-2">Sửa ở</th></tr></thead>
            <tbody>
              {kc.du.slice(0, 100).map((r) => (
                <tr key={`${r.loai}|${r.mau}`} className="border-t border-line">
                  <td className="py-1 text-xs">{TEN_MANG[mangCuaMa(r.loai, r.mau)]}</td>
                  <td className="py-1 font-mono text-xs">{r.mau}</td>
                  <td>{r.nhan}<span className="block text-xs text-fg-faint">{TEN_LOAI_KIEM_CHUNG[r.loai] ?? r.loai}</span></td>
                  <td className={`text-right ${r.ti_le_dung < 0.4 ? "text-cinnabar" : ""}`}>{Math.round(r.ti_le_dung * 100)}%</td>
                  <td className="text-right">{r.tong}</td>
                  <td className="pl-2"><LinkSuaKb loai={r.loai} mau={r.mau} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {kc.chuaDu > 0 && <p className="mt-2 text-xs text-fg-muted">+ {kc.chuaDu} mã chưa đủ 30 phiếu.</p>}
        </Card>
      )}
      {d.kiem_chung.length > 0 && (
        <TrongTai dong={d.kiem_chung.map(({ loai, mau, dung, chua_dung }) => ({ loai, mau, dung, chua_dung, mang: mangCuaMa(loai, mau), nhan: nhanMau(loai, mau) }))} />
      )}
      <div className="space-y-3">
        <h3 className="text-lg">Kho vectơ ý định câu hỏi</h3>
        <p className="text-sm text-fg-muted">
          Câu hỏi luật từ khoá chưa nhận ra được so với kho (cos ≥ 0,82). Người dùng bấm "Đúng ý tôi hỏi" → câu (đã lọc tên,
          ngày, số) vào hàng chờ; đủ 3 người khác nhau xác nhận thì tự hoạt động. Tắt câu sai ở đây.
        </p>
        <div className="flex flex-wrap gap-2 text-xs">
          {Object.entries(d.vec_theo_trang_thai).map(([k, n]) => <Badge key={k}>{k}: {n}</Badge>)}
        </div>
        <DungKhoVec />
        <nav aria-label="Trạng thái câu vectơ" className="flex flex-wrap gap-2 text-sm">
          {TT_VEC.map(([k, ten]) => (
            <Link key={k} href={`/quan-tri/hoc?tt=${tt}&vec=${k}`} aria-current={k === ttVec ? "page" : undefined}
              className={k === ttVec ? "rounded-full bg-gold/15 px-3 py-1 text-gold" : "rounded-full border border-line px-3 py-1 text-fg-muted"}>{ten}</Link>
          ))}
        </nav>
        {d.vec.length === 0 ? <p className="text-sm text-fg-muted">Không có câu người dùng nào ở trạng thái này.</p> : (
          <div className="grid gap-2">
            {d.vec.map((c) => (
              <Card key={c.id} data-testid="cau-vec">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm">{c.cau}</p>
                  <span className="text-xs text-gold">{TEN_Y_DINH[c.y_dinh] ?? c.y_dinh} · {c.so_xac_nhan} xác nhận · {c.nguon}</span>
                </div>
                <div className="mt-2"><DuyetVec id={c.id} trangThai={c.trang_thai} /></div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}


function KhungDeXuat({ d, ttDx, tt, ttVec }: { d: HocDeXuat | null; ttDx: string; tt: string; ttVec: string }) {
  const pt = (a: number | null) => (a == null ? "—" : `${Math.round(a * 100)}%`);
  return (
    <section className="space-y-4" data-testid="qt-de-xuat-luat">
      <div>
        <h2 className="text-xl">Đề xuất luật (máy gom, người duyệt) &amp; phiếu sau 30 ngày</h2>
        <p className="mt-1 text-sm text-fg-muted">
          Máy chỉ GOM: hộp ≥ 100 phiếu mà dưới 40% đúng, hoặc ≥ 30 phiếu "sau 30 ngày" mà ≥ 60% thấy "như cũ" → một dòng chờ duyệt
          (chỉ mã + con số, không lời luận). Người đọc, sửa KB ở <Link href="/quan-tri/tri-thuc" className="text-gold hover:underline">Kho tri thức</Link> hoặc
          viết luật RULES qua PR, rồi đánh dấu "Đã sửa". Không có gì tự bật.
        </p>
      </div>
      {!d ? (
        <p role="alert" className="text-sm text-cinnabar">Chưa đọc được (chạy migration 0022 trên Supabase).</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <Card><p className="text-xs text-fg-muted">Phiếu sau 30 ngày</p><p className="text-2xl">{d.phieu_sau.tong}</p></Card>
            <Card><p className="text-xs text-fg-muted">Trong 30 ngày</p><p className="text-2xl">{d.phieu_sau.trong_30_ngay}</p></Card>
            <Card><p className="text-xs text-fg-muted">Đã làm theo (cả một phần)</p><p className="text-2xl">{d.phieu_sau.da_lam}</p></Card>
            <Card><p className="text-xs text-fg-muted">Thấy dễ chịu hơn</p><p className="text-2xl">{d.phieu_sau.tot_hon}</p></Card>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <TaiBaoCaoTuan dong={d.de_xuat.filter((x) => x.trang_thai === "cho_duyet").map((x): DongBaoCao => ({
              mau: x.mau, loai: x.loai, mang: mangCuaMa(x.loai, x.mau), tong: x.so_phieu, ti_le_dung: x.ti_le_dung, ly_do: LY_DO_DX[x.ly_do] ?? x.ly_do,
            }))} />
            <span className="text-xs text-fg-muted">Tạo tệp .md trên máy bạn từ các đề xuất đang chờ duyệt (chỉ mã + số).</span>
          </div>
          <nav aria-label="Trạng thái đề xuất luật" className="flex flex-wrap gap-2 text-sm">
            {TT_DX.map(([k, ten]) => (
              <Link key={k} href={`/quan-tri/hoc?tt=${tt}&vec=${ttVec}&dx=${k}`} aria-current={k === ttDx ? "page" : undefined}
                className={k === ttDx ? "rounded-full bg-gold/15 px-3 py-1 text-gold" : "rounded-full border border-line px-3 py-1 text-fg-muted"}>{ten} ({d.theo_trang_thai[k] ?? 0})</Link>
            ))}
          </nav>
          {d.de_xuat.length === 0 ? <p className="text-sm text-fg-muted">Chưa có đề xuất nào ở trạng thái này.</p> : (
            <div className="grid gap-2">
              {d.de_xuat.map((x) => (
                <Card key={x.id} data-testid="de-xuat-luat">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-mono text-sm">{x.mau} <span className="text-xs text-fg-faint">· {TEN_MANG[mangCuaMa(x.loai, x.mau)] ?? x.loai}</span></p>
                    <span className="text-xs text-gold">{LY_DO_DX[x.ly_do] ?? x.ly_do}</span>
                  </div>
                  <p className="mt-1 text-xs text-fg-muted">{x.so_phieu} phiếu · {pt(x.ti_le_dung)} đúng · {x.so_phieu_sau} phiếu sau · {pt(x.ti_le_nhu_cu)} như cũ{x.ghi_chu ? ` · ${x.ghi_chu}` : ""} · <LinkSuaKb loai={x.loai} mau={x.mau} /></p>
                  <div className="mt-2"><DuyetDeXuat id={x.id} trangThai={x.trang_thai} /></div>
                </Card>
              ))}
            </div>
          )}
          {d.phieu_sau_theo_ma.length > 0 && (
            <Card>
              <table className="w-full text-sm" data-testid="qt-phieu-sau">
                <thead><tr className="text-left text-xs text-fg-muted"><th className="py-1">Mã</th><th className="text-right">Phiếu sau</th><th className="text-right">Đã làm</th><th className="text-right">Dễ chịu hơn</th><th className="text-right">Như cũ</th></tr></thead>
                <tbody>
                  {d.phieu_sau_theo_ma.slice(0, 50).map((r) => (
                    <tr key={`${r.loai}|${r.mau}`} className="border-t border-line">
                      <td className="py-1 font-mono text-xs">{r.mau}</td><td className="text-right">{r.so_phieu}</td><td className="text-right">{r.da_lam}</td><td className="text-right">{r.tot_hon}</td><td className="text-right">{r.nhu_cu}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}
    </section>
  );
}


// ---------------------------------------------------------------- Ý4: thước "đồng thuận liên môn" (Tử vi–Bát tự cùng mức theo mảng trên lá số mẫu)
interface ThongKeMang { ten: string; n: number; cung: number; ti_le_cung: number | null; ngau_nhien: number | null; kappa: number | null; nhan: string }
interface DongThuan { co: boolean; ngay?: string; n?: number; nguon_la?: string; nguong: { kappa_thap: number; kappa_cao: number; n_toi_thieu: number }; mang: Record<string, ThongKeMang> }
const NHAN_KAPPA: Record<string, [string, string]> = {
  gan_ngau_nhien: ["Gần ngẫu nhiên", "text-gold"], trung_it: ["Trùng ít", "text-fg"], trung_dang_ke: ["Trùng đáng kể", "text-jade"], chua_du: ["Chưa đủ mẫu", "text-fg-faint"],
};

async function docDongThuan(): Promise<DongThuan | null> {
  const kq = await goiEngineDaKiem({}, "/v1/quan-tri/dong-thuan",
    process.env.ENGINE_QUAN_TRI_KEY ? { "x-quan-tri-key": process.env.ENGINE_QUAN_TRI_KEY } : {}).catch(() => null);
  return kq && kq.ok ? (kq.body as DongThuan) : null;
}

function KhungDongThuan({ d }: { d: DongThuan | null }) {
  const pt = (x: number | null) => (x == null ? "—" : `${Math.round(x * 100)}%`);
  return (
    <Card data-testid="qt-dong-thuan">
      <h2 className="text-xl">Đồng thuận liên môn — Tử vi và Bát tự có hay cùng mức không?</h2>
      <p className="mt-1 text-sm text-fg-muted">
        Trên lá số mẫu (không phải thống kê người dùng), mỗi mảng đời của Chân dung tổng hợp: tỉ lệ hai lá số cùng mức, kỳ vọng nếu hai bên độc lập
        (Σ p·q theo phân bố biên) và Cohen&apos;s kappa. Mảng <b className="text-fg">gần ngẫu nhiên</b> (kappa &lt; {d?.nguong.kappa_thap ?? 0.1}) → hộp
        &quot;nhìn khác nhau&quot; tự thêm câu &quot;hai lá số hiếm khi trùng ở mảng này&quot;; mảng trùng đáng kể là cơ sở đặt ngưỡng hộp &quot;cùng thấy&quot;.
        Sinh lại bằng <code>engine/scripts/dong_thuan_lien_mon.py</code> sau mỗi lần đổi luật chấm mức.
      </p>
      {!d ? (
        <p role="alert" className="mt-2 text-sm text-cinnabar">Engine chưa trả kết quả — thử tải lại.</p>
      ) : !d.co ? (
        <p role="alert" className="mt-2 text-sm text-cinnabar">Chưa có tệp thống kê (chạy script trong engine rồi commit).</p>
      ) : (
        <>
          <p className="mt-2 text-sm text-fg-muted">{d.n} lá số mẫu · sinh ngày {d.ngay}</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-fg-muted"><th className="py-1 pr-3">Mảng</th><th className="py-1 pr-3 text-right">n</th><th className="py-1 pr-3 text-right">Cùng mức</th><th className="py-1 pr-3 text-right">Ngẫu nhiên</th><th className="py-1 pr-3 text-right">Kappa</th><th className="py-1">Đọc</th></tr></thead>
              <tbody>
                {Object.entries(d.mang).map(([ma, t]) => {
                  const [nhan, mau] = NHAN_KAPPA[t.nhan] ?? [t.nhan, "text-fg"];
                  return (
                    <tr key={ma} className="border-t border-line/50" data-testid="dong-thuan-mang">
                      <td className="py-1.5 pr-3">{t.ten}</td><td className="py-1.5 pr-3 text-right">{t.n}</td>
                      <td className="py-1.5 pr-3 text-right">{pt(t.ti_le_cung)}</td><td className="py-1.5 pr-3 text-right">{pt(t.ngau_nhien)}</td>
                      <td className="py-1.5 pr-3 text-right">{t.kappa == null ? "—" : t.kappa.toFixed(2)}</td><td className={`py-1.5 ${mau}`}>{nhan}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}


/** Chỗ mở gợi ý trong Kho tri thức cho một mã hộp; không suy được thì không hiện gì. */
function LinkSuaKb({ loai, mau }: { loai: string; mau: string }) {
  const tep = tepKbCuaMa(loai, mau, mangCuaMa(loai, mau));
  if (!tep) return null;
  return <Link href={duongSuaKb(tep)} className="font-mono text-xs text-gold hover:underline">{tep.replace(/\.json$/, "")}</Link>;
}
