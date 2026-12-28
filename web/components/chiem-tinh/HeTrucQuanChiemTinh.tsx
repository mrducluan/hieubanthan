"use client";
// Chặng 5 — Hệ trực quan chuyên sâu Chiêm tinh (HeTrucQuanChiemTinh.tsx):
//   1. Ma trận Lưới Góc Chiếu Tương Tác 14×14 (12 thiên thể + ASC, MC) (Interactive Lower-Triangle Aspect Matrix)
//   2. Bản đồ 4 Nguyên Tố × 3 Phẩm Chất & Bảng Phẩm Giá Cổ Điển Ptolemy (Essential Dignities)
//   3. Đường Thời Gian Chu Kỳ Đời (Jupiter / Saturn / Uranus / Chiron Return Timeline)
// Bất biến bảng màu: 0% sắc đỏ — chỉ dùng Gold (#E5C76B), Jade (#34D399), Moon (#7DD3FC), Amber (#FBBF24), Slate (#94A3B8).
import { useDuong } from "@/components/khung/NgonNgu";
import { D, maHien } from "@/components/khung/cau";
import { HaiVe, ViecLam } from "./KhungTransit";
import { NutLich } from "@/components/khung/NutLich";
import { useEffect, useMemo, useState } from "react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { cn } from "@/lib/utils";
import { NhacToi } from "@/components/khung/NhacToi";
import { MAU_GOC, type GocChieuBieuDo } from "./BanDoSaoSvg";

export interface GocChieuDayDu extends GocChieuBieuDo {
  ten_diem_1: string;
  ten_diem_2: string;
  ten_loai: string;
  goc_chuan?: number;
  sai_so: number;
  dang_hoi_vao?: boolean;
  cach_doc: string;
  /** CT-NB đợt 2: việc nên làm của đúng cặp hành tinh (bản đồ gốc). */
  viec?: string | null;
  /** Hai vế của đúng cặp hành tinh (bản đồ gốc): điểm sáng + điều nên để ý. */
  diem_sang?: string | null;
  nen_de_y?: string | null;
}

export interface OHanhTinhMaTran {
  nguyen_to: "lua" | "dat" | "khi" | "nuoc";
  pham_chat: "thong_linh" | "kien_dinh" | "linh_hoat";
  cung_ma: string;
  cung_ten: string;
  cung_ky_hieu: string;
  hanh_tinh: { ma: string; ten: string; ky_hieu: string }[];
}

export interface HanhTinhPhamGia {
  ma: string;
  ten: string;
  ky_hieu: string;
  cung_ten: string;
  cung_ky_hieu: string;
  do_cung: number;
  pham_gia?: { ma: string; ten: string; giai_thich: string } | null;
}

/** "2037-08-29" → "08/2037". */
const thangNam = (iso: string) => (["vi", "en"].includes(maHien()) ? `${iso.slice(5, 7)}/${iso.slice(0, 4)}` : `${iso.slice(0, 4)}/${iso.slice(5, 7)}`);

export function khoangMoc(m: MocChuKyDoi): string {
  if (!m.tu_ngay) return String(m.nam);
  const tu = thangNam(m.tu_ngay);
  const den = m.den_ngay ? thangNam(m.den_ngay) : tu;
  return den === tu ? tu : `${tu} – ${den}`;
}

function soLan(m: MocChuKyDoi, en: boolean): string | null {
  if (!m.so_lan_di_qua || m.so_lan_di_qua < 2) return null;
  return en ? D("passes the point {0} times (retrograde)", m.so_lan_di_qua) : `đi qua điểm này ${m.so_lan_di_qua} lần (có nghịch hành)`;
}

export interface MocChuKyDoi {
  ma: string;
  hanh_tinh: string;
  ky_hieu: string;
  nam: number;
  tuoi: number;
  // Engine mới: lần đi qua đầu → cuối (nghịch hành thì 3 lần), cửa sổ tìm bị phạm vi lịch cắt. Engine cũ không có.
  tu_ngay?: string;
  den_ngay?: string;
  so_lan_di_qua?: number;
  cat_pham_vi?: boolean;
  trang_thai: "da_qua" | "dang_dien_ra" | "sap_toi";
  ten: string;
  y_nghia: string;
}

const KY_HIEU_GOC: Record<string, { ky: string; lop: string }> = {
  trung_hop: { ky: "☌", lop: "text-moon bg-moon/10 border-moon/35" },
  luc_hop: { ky: "⚹", lop: "text-jade bg-jade/10 border-jade/35" },
  tam_hop: { ky: "△", lop: "text-jade bg-jade/15 border-jade/45" },
  vuong_goc: { ky: "□", lop: "text-gold bg-gold/10 border-gold/40" },
  doi_xung: { ky: "☍", lop: "text-gold bg-gold/15 border-gold/45" },
};

const NHAN_NGUYEN_TO: Record<string, { vi: string; en: string; mau: string; thanh: string }> = {
  lua: { vi: "Lửa (Nhiệt huyết)", get en() { return D("Fire (Initiative)"); }, mau: "text-gold border-gold/40 bg-gold/10", thanh: "bg-gold" },
  dat: { vi: "Đất (Thực chất)", get en() { return D("Earth (Grounded)"); }, mau: "text-fg border-line bg-surface-2", thanh: "bg-fg-muted" },
  khi: { vi: "Khí (Tư duy)", get en() { return D("Air (Dialogue)"); }, mau: "text-moon border-moon/35 bg-moon/10", thanh: "bg-moon" },
  nuoc: { vi: "Nước (Thấu cảm)", get en() { return D("Water (Empathy)"); }, mau: "text-jade border-jade/35 bg-jade/10", thanh: "bg-jade" },
};

const NHAN_PHAM_CHAT: Record<string, { vi: string; en: string }> = {
  thong_linh: { vi: "Thống lĩnh (Khởi xướng)", get en() { return D("Cardinal (Initiating)"); } },
  kien_dinh: { vi: "Kiên định (Bền gốc)", get en() { return D("Fixed (Sustaining)"); } },
  linh_hoat: { vi: "Linh hoạt (Thích ứng)", get en() { return D("Mutable (Adapting)"); } },
};

const satNhat = (ds: GocChieuDayDu[]) => ds.reduce<GocChieuDayDu | null>((m, g) => (!m || g.sai_so < m.sai_so ? g : m), null);

const COT_NGUYEN_TO = { gridTemplateColumns: "4.25rem repeat(3, minmax(0, 1fr))" } as const;
const TUOI_TOI_DA = 90;
const TT_MOC = {
  dang_dien_ra: { vi: "Đang diễn ra", get en() { return D("Active now"); }, mau: "rgb(var(--gold))" },
  sap_toi: { vi: "Sắp tới", get en() { return D("Upcoming"); }, mau: "rgb(var(--jade))" },
  da_qua: { vi: "Đã qua", get en() { return D("Completed"); }, mau: "rgb(var(--fg-muted))" },
} as const;

/** Cung đời 0–90 tuổi: mọi mốc hồi quy trên MỘT đường (máy tính), danh sách dọc có đường nối (điện thoại). Chỉ vẽ dữ liệu engine. */
function CungDoi({
  moc, dangXem, onChon, tuoiHienTai, en,
}: { moc: MocChuKyDoi[]; dangXem: MocChuKyDoi | null; onChon: (m: MocChuKyDoi) => void; tuoiHienTai: number | null; en: boolean }) {
  const ds = useMemo(() => [...moc].sort((a, b) => a.tuoi - b.tuoi), [moc]);
  // Xếp mốc vào tối đa 3 hàng để không đè nhau: mốc vào hàng đầu tiên còn cách mốc trước ≥ 8% bề ngang.
  const hang = useMemo(() => {
    const cuoi: number[] = [];
    return ds.map((m) => {
      const x = Math.min(m.tuoi, TUOI_TOI_DA) / TUOI_TOI_DA * 100;
      let h = cuoi.findIndex((c) => x - c >= 8);
      if (h < 0) h = cuoi.length < 3 ? cuoi.length : cuoi.indexOf(Math.min(...cuoi));
      cuoi[h] = x;
      return h;
    });
  }, [ds]);
  const pct = (t: number) => `${Math.max(0, Math.min(TUOI_TOI_DA, t)) / TUOI_TOI_DA * 100}%`;
  const tt = (m: MocChuKyDoi) => TT_MOC[m.trang_thai];
  const nhan = (m: MocChuKyDoi) => (en ? tt(m).en : tt(m).vi);
  const tuoiTxt = (m: MocChuKyDoi) => (en ? D("age ~{0}", m.tuoi) : `~${m.tuoi} tuổi`);
  return (
    <div data-testid="cung-doi">
      {/* Máy tính / máy tính bảng: một đường 0–90 tuổi */}
      <div className="relative mx-3 hidden sm:block" style={{ height: 188 }} role="group" aria-label={en ? D("Life arc, age 0 to 90") : "Cung đời từ 0 đến 90 tuổi"}>
        <div className="absolute inset-x-0 h-1.5 rounded-full bg-line/70" style={{ top: 132 }} />
        {tuoiHienTai != null && (
          <div className="absolute left-0 h-1.5 rounded-full bg-gold/55" style={{ top: 132, width: pct(tuoiHienTai) }} />
        )}
        {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((t) => (
          <span key={t} className="absolute -translate-x-1/2 text-xs text-fg-faint" style={{ top: 146, left: pct(t) }}>{t}</span>
        ))}
        {ds.map((m, i) => {
          const h = hang[i]!; const sel = dangXem?.ma === m.ma; const c = tt(m).mau;
          return (
            <div key={m.ma} className="absolute -translate-x-1/2" style={{ left: pct(m.tuoi), top: 6 + h * 40 }}>
              <button
                type="button"
                aria-pressed={sel}
                aria-label={`${m.ten}, ${tuoiTxt(m)}, ${nhan(m)}`}
                onClick={() => onChon(m)}
                className="peer grid size-10 place-items-center rounded-full border-2 bg-surface text-lg transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ borderColor: c, color: m.trang_thai === "dang_dien_ra" ? "rgb(var(--gold-chu))" : c, background: sel || m.trang_thai === "dang_dien_ra" ? "rgb(var(--gold) / 0.2)" : undefined, boxShadow: sel ? "0 0 0 3px rgb(var(--gold) / 0.45)" : undefined }}
              >
                {m.ky_hieu}
              </button>
              <span aria-hidden className="pointer-events-none absolute left-1/2 w-px -translate-x-1/2 border-l border-dotted" style={{ top: 40, height: 132 - (6 + h * 40) - 40 + 2, borderColor: c }} />
            </div>
          );
        })}
        {tuoiHienTai != null && (
          <div className="absolute -translate-x-1/2" style={{ top: 126, left: pct(tuoiHienTai) }}>
            <span className="block size-4 rounded-full border-2 border-bg bg-gold" />
            <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold text-gold" style={{ top: 44 }}>
              {en ? D("You are here · {0}", tuoiHienTai) : `Bạn đang ở đây · ${tuoiHienTai} tuổi`}
            </span>
          </div>
        )}
      </div>
      {/* Điện thoại: đường dọc, mỗi mốc một dòng cao ≥ 48px */}
      <ol className="relative ml-4 border-l-2 border-line/70 sm:hidden" aria-label={en ? D("Life milestones in order") : "Các mốc đời theo thứ tự"}>
        {ds.map((m, i) => {
          const sel = dangXem?.ma === m.ma; const c = tt(m).mau;
          const chen = tuoiHienTai != null && (i === 0 ? tuoiHienTai < m.tuoi : ds[i - 1]!.tuoi <= tuoiHienTai && tuoiHienTai < m.tuoi);
          return (
            <li key={m.ma} className="relative pb-2.5 pl-6 last:pb-0">
              {chen && (
                <p className="mb-2 flex items-center gap-2 text-xs font-bold text-gold" style={{ marginLeft: "-1.65rem" }}>
                  <span className="size-3.5 rounded-full border-2 border-bg bg-gold" aria-hidden />
                  {en ? D("You are here · {0}", tuoiHienTai) : `Bạn đang ở đây · ${tuoiHienTai} tuổi`}
                </p>
              )}
              <span aria-hidden className="absolute top-4 size-3 rounded-full border-2 bg-bg" style={{ left: -7, borderColor: c, background: m.trang_thai === "dang_dien_ra" ? c : undefined }} />
              <button
                type="button"
                aria-pressed={sel}
                onClick={() => onChon(m)}
                className={cn("flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition-colors", sel ? "border-gold bg-gold/15" : "border-line/70 bg-bg/45")}
              >
                <span className="text-xl" style={{ color: c }} aria-hidden>{m.ky_hieu}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-fg">{m.ten}</span>
                  <span className="block text-xs text-fg-muted">{tuoiTxt(m)} · {khoangMoc(m)}</span>
                </span>
                <span className="shrink-0 text-xs font-semibold uppercase tracking-wider" style={{ color: c }}>{nhan(m)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {tuoiHienTai != null && ds.length > 0 && tuoiHienTai >= ds[ds.length - 1]!.tuoi && (
        <p className="mt-2 flex items-center gap-2 pl-1 text-xs font-bold text-gold sm:hidden">
          <span className="size-3.5 rounded-full border-2 border-bg bg-gold" aria-hidden />
          {en ? D("You are here · {0}", tuoiHienTai) : `Bạn đang ở đây · ${tuoiHienTai} tuổi`}
        </p>
      )}
    </div>
  );
}

export function HeTrucQuanChiemTinh({
  hanhTinh,
  truc,
  tatCaGocChieu,
  phanBoNguyenTo,
  phanBoPhamChat,
  maTranNguyenTo,
  nguonPhamGia,
  mocChuKyDoi,
  tuoiHienTai,
  onChonHanhTinh,
  onChonCapGoc,
}: {
  hanhTinh: HanhTinhPhamGia[];
  truc?: { asc: { cung_ten: string }; mc: { cung_ten: string } } | null;
  tatCaGocChieu: GocChieuDayDu[];
  phanBoNguyenTo?: { lua: number; dat: number; khi: number; nuoc: number };
  phanBoPhamChat?: { thong_linh: number; kien_dinh: number; linh_hoat: number };
  maTranNguyenTo?: OHanhTinhMaTran[][];
  nguonPhamGia?: string | null;
  mocChuKyDoi?: MocChuKyDoi[];
  /** Tuổi (số nguyên) ở ngày xem, để đánh dấu "bạn đang ở đây" trên cung đời. */
  tuoiHienTai?: number | null;
  onChonHanhTinh?: (ma: string) => void;
  onChonCapGoc?: (cap: [string, string] | null) => void;
}) {
  const d = useDuong();
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const [gocDangXem, setGocDangXem] = useState<GocChieuDayDu | null>(() => satNhat(tatCaGocChieu));
  const mocMacDinh = (ds?: MocChuKyDoi[]) =>
    ds?.find((m) => m.trang_thai === "dang_dien_ra") ?? ds?.find((m) => m.trang_thai === "sap_toi") ?? ds?.[0] ?? null;
  const [phamGiaMo, setPhamGiaMo] = useState<string | null>(null);
  const [mocDangXem, setMocDangXem] = useState<MocChuKyDoi | null>(() => mocMacDinh(mocChuKyDoi));
  // Bản đồ mới (hoặc đổi ngày vận hạn) → bỏ góc / mốc đang xem của bản đồ trước.
  useEffect(() => {
    setGocDangXem(satNhat(tatCaGocChieu));
    setMocDangXem(mocMacDinh(mocChuKyDoi));
  }, [tatCaGocChieu, mocChuKyDoi]);

  // Tập trục của ma trận góc chiếu (12 điểm chính + Asc/MC nếu có giờ sinh)
  const trucMaTran = useMemo(() => {
    const ds = hanhTinh
      .filter((p) => p.ma !== "ke_do")
      .map((p) => ({ ma: p.ma, ky: p.ky_hieu, ten: p.ten }));
    if (truc) {
      ds.push({ ma: "asc", ky: "AC", ten: en ? D("Ascendant") : "Cung Mọc" });
      ds.push({ ma: "mc", ky: "MC", ten: en ? D("Midheaven") : "Thiên Đỉnh" });
    }
    return ds;
  }, [hanhTinh, truc, en]);

  const bangTraGoc = useMemo(() => {
    const m = new Map<string, GocChieuDayDu>();
    for (const g of tatCaGocChieu) {
      m.set(`${g.diem_1}:${g.diem_2}`, g);
      m.set(`${g.diem_2}:${g.diem_1}`, g);
    }
    return m;
  }, [tatCaGocChieu]);

  const dsPhamGia = useMemo(
    () => hanhTinh.filter((p) => Boolean(p.pham_gia)),
    [hanhTinh],
  );

  // 5 góc chiếu sát đúng góc nhất (sai số nhỏ nhất) — đọc trước; lưới đủ để gập (điện thoại phần lớn là ô trống).
  const gocSatNhat = useMemo(() => [...tatCaGocChieu].sort((a, b) => a.sai_so - b.sai_so).slice(0, 5), [tatCaGocChieu]);

  function chonO(g: GocChieuDayDu) {
    setGocDangXem(g);
    onChonCapGoc?.([g.diem_1, g.diem_2]);
  }

  return (
    <div className="space-y-6">
      {/* 1. BẢN ĐỒ 4 NGUYÊN TỐ × 3 PHẨM CHẤT & PHẨM GIÁ CỔ ĐIỂN PTOLEMY */}
      {maTranNguyenTo && maTranNguyenTo.length > 0 && (
        <section
          className="space-y-4 rounded-2xl border border-line/80 bg-surface/40 p-5"
          id="ct-khi-chat"
          data-testid="ban-do-nguyen-to-pham-gia"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                {en ? D("4 Elements × 3 Modalities & Classical Dignities") : "Bốn nguyên tố, ba nhịp và cung mạnh yếu"}
              </p>
              <h3 className="mt-0.5 font-serif text-lg text-fg">
                {en ? D("Where your 10 planets concentrate") : "10 hành tinh tập trung ở vùng khí chất nào?"}
              </h3>
            </div>
            {phanBoPhamChat && (
              <div className="flex flex-wrap gap-2 text-xs text-fg-muted">
                {(["thong_linh", "kien_dinh", "linh_hoat"] as const).map((pc) => (
                  <span key={pc} className="rounded-full border border-line/70 bg-bg/50 px-2.5 py-1">
                    {en ? NHAN_PHAM_CHAT[pc]!.en : NHAN_PHAM_CHAT[pc]!.vi}:{" "}
                    <b className="text-fg">{phanBoPhamChat[pc]}</b>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Thanh tỷ lệ 4 nguyên tố */}
          {phanBoNguyenTo && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(["lua", "dat", "khi", "nuoc"] as const).map((nt) => {
                const sl = phanBoNguyenTo[nt];
                const meta = NHAN_NGUYEN_TO[nt]!;
                return (
                  <div key={nt} className={cn("rounded-xl border p-3 text-sm", meta.mau)}>
                    <div className="flex items-center justify-between font-medium">
                      <span>{en ? meta.en : meta.vi}</span>
                      <span>{sl}/10</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg/60">
                      <div
                        className={cn("h-full rounded-full motion-safe:transition-all", meta.thanh)}
                        style={{ width: `${Math.min(100, sl * 10)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Lưới chấm 4 nguyên tố × 3 nhịp: mỗi chấm một hành tinh (chạm để chọn), vừa màn hình 360px */}
          <div className="space-y-1.5" data-testid="luoi-nguyen-to">
            <div className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-fg-faint" style={COT_NGUYEN_TO}>
              <span />
              {(["thong_linh", "kien_dinh", "linh_hoat"] as const).map((pc) => (
                <span key={pc} className="min-w-0 px-1">{(en ? NHAN_PHAM_CHAT[pc]!.en : NHAN_PHAM_CHAT[pc]!.vi).split(/\s*[(（]/)[0]}<span className="hidden sm:inline"> {(en ? NHAN_PHAM_CHAT[pc]!.en : NHAN_PHAM_CHAT[pc]!.vi).replace(/^[^(（]*/, "")}</span></span>
              ))}
            </div>
            {maTranNguyenTo.map((hang, idx) => {
              const nt = hang[0]?.nguyen_to ?? "lua";
              const meta = NHAN_NGUYEN_TO[nt]!;
              const tong = hang.reduce((a, o) => a + o.hanh_tinh.length, 0);
              return (
                <div key={idx} className="grid items-stretch gap-1.5" style={COT_NGUYEN_TO}>
                  <div className="flex flex-col justify-center">
                    <span className={cn("text-sm font-semibold", meta.mau.split(" ")[0])}>{(en ? meta.en : meta.vi).split(/\s*[(（]/)[0]}</span>
                    <span className="text-xs text-fg-muted">{tong}/10</span>
                  </div>
                  {hang.map((o) => (
                    <div key={o.cung_ma} className="flex flex-col gap-1 rounded-xl border border-line/60 bg-bg/45 p-1.5" style={{ minHeight: "3.25rem" }}>
                      <span className="text-xs text-fg-muted max-sm:break-words sm:truncate"><span className="text-gold" aria-hidden>{o.cung_ky_hieu}</span> {o.cung_ten}</span>
                      <span className="flex flex-wrap gap-1">
                        {o.hanh_tinh.map((p) => (
                          <button
                            key={p.ma}
                            type="button"
                            onClick={() => onChonHanhTinh?.(p.ma)}
                            title={p.ten}
                            aria-label={`${p.ten} · ${o.cung_ten}`}
                            className={cn("grid size-8 place-items-center rounded-full border text-base font-medium hover:brightness-110", meta.mau)}
                          >
                            {p.ky_hieu}
                          </button>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Bảng Phẩm giá hành tinh cổ điển Ptolemy */}
          {dsPhamGia.length > 0 && (
            <div className="space-y-2 border-t border-line/50 pt-3">
              <p className="text-sm font-semibold text-fg">
                {en ? D("Classical Essential Dignities (7 Traditional Bodies)") : "Hành tinh nào đang ở cung mạnh, cung yếu"}
              </p>
              <ul className="divide-y divide-line/50 rounded-xl border border-line/60" data-testid="thang-pham-gia">
                {dsPhamGia.map((p) => {
                  const pg = p.pham_gia!;
                  const thuan = pg.ma.startsWith("vuong");
                  const bac = pg.ma.includes("kiem_suy") ? 0 : pg.ma.includes("kiem_vuong") ? 4 : thuan ? 3 : 1;
                  const mo = phamGiaMo === p.ma;
                  return (
                    <li key={p.ma}>
                      <button
                        type="button"
                        aria-expanded={mo}
                        onClick={() => { setPhamGiaMo(mo ? null : p.ma); onChonHanhTinh?.(p.ma); }}
                        className="grid min-h-12 w-full grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1 px-3 py-2 text-left text-sm sm:grid-cols-[1.75rem_minmax(0,1fr)_auto]"
                      >
                        <span className="text-lg text-gold" aria-hidden>{p.ky_hieu}</span>
                        <span className="min-w-0">
                          <span className="font-medium text-fg">{p.ten}</span>
                          <span className="text-fg-muted"> · {p.cung_ky_hieu} {p.cung_ten} ({en ? p.do_cung : String(p.do_cung).replace(".", ",")}°)</span>
                        </span>
                        <span className="col-start-2 flex items-center gap-2 sm:col-start-auto">
                          <span aria-hidden className="hidden gap-0.5 sm:flex">
                            {[0, 1, 2, 3].map((k) => (
                              <span key={k} className={cn("h-2 w-4 rounded-full", k < bac ? (thuan ? "bg-jade" : "bg-gold") : "bg-line/70")} />
                            ))}
                          </span>
                          <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", thuan ? "bg-jade/15 text-jade" : "bg-gold/15 text-gold")}>{pg.ten}</span>
                        </span>
                      </button>
                      {mo && <p className="px-3 pb-3 text-sm leading-relaxed text-fg-muted" style={{ paddingLeft: "2.75rem" }}>{pg.giai_thich}</p>}
                    </li>
                  );
                })}
              </ul>
              {nguonPhamGia && (
                <details className="text-xs text-fg-faint">
                  <summary className="cursor-pointer">{en ? D("Why we say this") : "Vì sao nói vậy"}</summary>
                  <p className="mt-1">{nguonPhamGia}</p>
                </details>
              )}
            </div>
          )}
        </section>
      )}

      {/* 2. MA TRẬN LƯỚI GÓC CHIẾU TƯƠNG TÁC */}
      {tatCaGocChieu.length > 0 && (
        <section
          className="space-y-4 rounded-2xl border border-line/80 bg-surface/40 p-5"
          id="ct-goc-chieu"
          data-testid="ma-tran-goc-chieu"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-jade">
              {en ? D("Interactive Aspect Grid") : "Góc chiếu giữa các hành tinh"}
            </p>
            <h3 className="mt-0.5 font-serif text-lg text-fg">
              {en ? D("The tightest aspects in your chart") : "Những góc chiếu sát nhất trong bản đồ của bạn"}
            </h3>
            <p className="mt-1 text-sm text-fg-muted">
              {en ? D("The closer two points are to the exact angle, the more clearly they act on each other. Tap one to read it.") : "Hai điểm càng sát đúng góc thì càng tác động lên nhau rõ. Chạm một dòng để đọc."}
            </p>
          </div>

          <ul className="grid gap-2 sm:grid-cols-2" data-testid="goc-chieu-sat-nhat">
            {gocSatNhat.map((g) => {
              const chon = gocDangXem === g;
              return (
                <li key={`${g.diem_1}-${g.diem_2}-${g.loai}`}>
                  <button type="button" onClick={() => chonO(g)} aria-pressed={chon}
                    className={cn("flex min-h-11 w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                      chon ? "border-gold/70 bg-gold/10 text-fg" : "border-line/70 text-fg-muted hover:border-gold/40")}>
                    <span className="text-base text-gold" aria-hidden>{KY_HIEU_GOC[g.loai]?.ky ?? "•"}</span>
                    <span className="flex-1"><span className="font-medium text-fg">{g.ten_diem_1} — {g.ten_diem_2}</span> · {g.ten_loai}</span>
                    <span className="tabular-nums text-fg-faint">{en ? `${g.sai_so}°` : `lệch ${String(g.sai_so).replace(".", ",")}°`}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <details className="group" data-testid="luoi-goc-chieu">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-gold">
              {en ? D("Show the full aspect grid") : "Xem cả lưới góc chiếu"}
            </summary>
          <div className="mt-3 overflow-x-auto pb-1">
            <table className="border-collapse text-center text-xs">
              <tbody>
                {trucMaTran.map((dong, i) => (
                  <tr key={dong.ma}>
                    {trucMaTran.slice(0, i + 1).map((cot, j) => {
                      if (i === j) {
                        return (
                          <th
                            key={cot.ma}
                            scope="row"
                            title={dong.ten}
                            className="size-10 rounded-lg border border-gold/35 bg-gold/10 font-semibold text-gold"
                          >
                            {dong.ky}
                          </th>
                        );
                      }
                      const g = bangTraGoc.get(`${dong.ma}:${cot.ma}`);
                      if (!g) {
                        return (
                          <td key={cot.ma} className="size-10 border border-line/40 bg-bg/30 text-xs text-fg-faint">
                            ·
                          </td>
                        );
                      }
                      const kh = KY_HIEU_GOC[g.loai] ?? { ky: "•", lop: "text-gold border-gold/40 bg-gold/10" };
                      const dangChonO =
                        gocDangXem &&
                        ((gocDangXem.diem_1 === dong.ma && gocDangXem.diem_2 === cot.ma) ||
                          (gocDangXem.diem_1 === cot.ma && gocDangXem.diem_2 === dong.ma));
                      return (
                        <td key={cot.ma} className="size-10 border border-line/50 p-0.5">
                          <button
                            type="button"
                            onClick={() => chonO(g)}
                            title={`${g.ten_diem_1} ${g.ten_loai} ${g.ten_diem_2} (${g.sai_so}°)`}
                            aria-label={`${g.ten_diem_1} ${g.ten_loai} ${g.ten_diem_2}, ${en ? D("orb") : "lệch"} ${g.sai_so}°`}
                            className={cn(
                              "flex size-full flex-col items-center justify-center rounded border text-sm font-semibold leading-none motion-safe:transition-transform hover:scale-105",
                              kh.lop,
                              dangChonO ? "ring-2 ring-gold" : "",
                            )}
                            // Ô càng sát đúng góc càng đậm (màu theo tính chất góc: êm / căng / trùng tụ).
                            style={{ background: `color-mix(in srgb, ${MAU_GOC[g.tinh_chat]} ${Math.round(Math.max(10, 48 - g.sai_so * 7))}%, transparent)` }}
                          >
                            <span>{kh.ky}</span>
                            <span className="mt-0.5 font-normal tabular-nums opacity-90" style={{ fontSize: 8.5 }}>{en ? g.sai_so : String(g.sai_so).replace(".", ",")}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </details>

          {gocDangXem && (
            <div className="rounded-xl border border-gold/40 bg-bg/55 p-3.5 text-sm" data-testid="chi-tiet-o-goc-chieu">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-gold">
                  {KY_HIEU_GOC[gocDangXem.loai]?.ky ?? "•"} {gocDangXem.ten_diem_1} — {gocDangXem.ten_loai} — {gocDangXem.ten_diem_2}
                </p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full border border-line px-2 py-0.5 text-fg-muted">
                    {en ? D("orb {0}°", gocDangXem.sai_so) : `lệch ${String(gocDangXem.sai_so).replace(".", ",")}°`}
                  </span>
                  {typeof gocDangXem.dang_hoi_vao === "boolean" && (
                    <span className="rounded-full border border-jade/40 bg-jade/10 px-2 py-0.5 text-jade">
                      {gocDangXem.dang_hoi_vao
                        ? (en ? D("Applying") : "Đang hội vào")
                        : (en ? D("Separating") : "Đang tách ra")}
                    </span>
                  )}
                </div>
              </div>
              {gocDangXem.diem_sang || gocDangXem.nen_de_y ? (
                <HaiVe sang={gocDangXem.diem_sang} y={gocDangXem.nen_de_y} en={en} />
              ) : (
                <p className="mt-1.5 leading-relaxed text-fg-muted">{gocDangXem.cach_doc}</p>
              )}
              {gocDangXem.viec && <div data-testid="goc-viec"><ViecLam chu={gocDangXem.viec} en={en} nho /></div>}
            </div>
          )}
        </section>
      )}

      {/* 3. ĐƯỜNG THỜI GIAN CHU KỲ ĐỜI (PLANETARY RETURN TIMELINE) */}
      {mocChuKyDoi && mocChuKyDoi.length > 0 && (
        <section
          className="space-y-4 rounded-2xl border border-line/80 bg-surface/40 p-5"
          data-testid="chu-ky-doi-timeline"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-moon">
              {en ? D("Planetary Life-Cycle Milestones (1926–2049)") : "Đường thời gian Cột mốc Chu kỳ Hành tinh"}
            </p>
            <h3 className="mt-0.5 font-serif text-lg text-fg">
              {en ? D("Major Jupiter, Saturn, Uranus & Chiron thresholds across your timeline") : "Các ngưỡng hồi quy Mộc tinh, Thổ tinh, Thiên Vương & Chiron theo năm"}
            </h3>
          </div>

          <CungDoi moc={mocChuKyDoi} dangXem={mocDangXem} onChon={setMocDangXem} tuoiHienTai={tuoiHienTai ?? null} en={en} />

          {mocDangXem && (
            <div className="rounded-xl border border-moon/35 bg-moon/5 p-3.5 text-sm">
              <p className="font-semibold text-fg">
                {mocDangXem.ky_hieu} {mocDangXem.ten} · {khoangMoc(mocDangXem)} ({en ? D("from age {0}", mocDangXem.tuoi) : `từ ${mocDangXem.tuoi} tuổi`})
              </p>
              {soLan(mocDangXem, en) && <p className="mt-0.5 text-xs text-fg-muted">{soLan(mocDangXem, en)}</p>}
              {mocDangXem.cat_pham_vi && (
                <p className="mt-0.5 text-xs text-gold">
                  {en ? D("Part of this window lies beyond 2049, outside the calculation range — there may be later passes.") : "Một phần khoảng này nằm sau năm 2049, ngoài phạm vi lịch tính — có thể còn lần đi qua sau đó."}
                </p>
              )}
              <p className="mt-1 leading-relaxed text-fg-muted">{mocDangXem.y_nghia}</p>
              {/* Ý C (RS-4): mốc sắp tới → nhắc ở Hôm nay / vào lịch điện thoại (lưu trên máy, KC-4). Chỉ ngày + mã + nhãn. */}
              {!en && mocDangXem.trang_thai === "sap_toi" && mocDangXem.tu_ngay && /^\d{4}-\d{2}-\d{2}$/.test(mocDangXem.tu_ngay) && (
                <NhacToi className="mt-2" ngay={mocDangXem.tu_ngay} ma={`ct.${mocDangXem.ma}`} moDun="hom_nay"
                  nhan={`${mocDangXem.ten} bắt đầu (bản đồ sao)`} duong="/chiem-tinh" />
              )}
              {en && mocDangXem.trang_thai === "sap_toi" && mocDangXem.tu_ngay && /^\d{4}-\d{2}-\d{2}$/.test(mocDangXem.tu_ngay) && (
                <NutLich className="mt-2" moDun="chiem_tinh" duong={d("/chiem-tinh")}
                  moc={[{ ma: `ct-${mocDangXem.ma}-${mocDangXem.tu_ngay}`, tu: mocDangXem.tu_ngay, ten: D("{0} begins", mocDangXem.ten), loi: mocDangXem.y_nghia }]} />
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
