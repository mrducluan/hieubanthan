"use client";
// UI-V2 Phương án C ("Bento Thần Số Lăng Kính") × Phương án B Centered Emblem + Hình học thiêng Pitago 3–6–9.
// - Thẻ trái: danh tính hồ sơ + Số Chủ Đạo (số ENGINE trả cho phái đang xem) trên vòng trang trí trung tính.
// - Thẻ phải: Dock điều khiển "Cách xem · Đổi 1 chạm" (chuyển phái trực tiếp 1 chạm) + ma trận 2×2 động (4 Đỉnh Kim Tự Tháp
//   hoặc 4 Số Cốt Lõi) + ngăn thu gọn "Chi tiết & quy ước tính" (giữ đủ data-testid cho E2E).
import { useId, type ReactNode } from "react";
import { ChevronDown, Hash, Layers } from "lucide-react";
import { ChonPhai, DongPhai, NguonTheoMa } from "@/components/huyen-hoc/KhungPhai";
import type { SoLonDl } from "@/components/than-so/SoLon";
import type { BaiPhillips } from "@/components/than-so/PhillipsDoc";
import type { PhaiThanSo } from "@/app/than-so/ThanSo";
import type { LuanGiaiResult, ViTriLuanGiai } from "@/lib/engine";
import { TEN_VI_TRI } from "@/lib/bai-doc";
import type { QuyUocDD } from "@/lib/quy-uoc-dd";
import type { DocChu } from "@/lib/chu-trang";
import type { CHU_THAN_SO_UI } from "@/lib/chu/than-so";
import { cn } from "@/lib/utils";

type ChuTS = DocChu<typeof CHU_THAN_SO_UI>;

const CX = 160;
const CY = 130;
const ORBIT_SO = [9, 1, 2, 3, 4, 5, 6, 7, 8] as const;

/** Toạ độ trên vòng tròn tâm (160, 130) với 0° là đỉnh trên (12 giờ), đi theo chiều kim đồng hồ. */
function pt(deg: number, r: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [+(CX + r * Math.cos(rad)).toFixed(2), +(CY + r * Math.sin(rad)).toFixed(2)];
}

/** Vòng trang trí quanh Số Chủ Đạo (viewBox 320×260): quầng sáng + vòng chảy + 9 chữ số đều nhau.
 *  Soát #469: KHÔNG tự rút số của người đọc về 1–9 để đánh dấu (33 → 6 là phép tính — chỉ engine được tính, và phái
 *  đang xem có thể giữ số kép), KHÔNG tô nổi 3–6–9 hay "Hoa Sự Sống" (kho tri thức không có nghĩa nào cho chúng).
 *  Mọi chữ số cùng một kiểu → hình chỉ là trang trí, không nói điều gì về người đọc. */
function VongTrangTri() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 320 260" className="pointer-events-none absolute inset-0 size-full select-none" aria-hidden>
      <defs>
        <radialGradient id={`hs-glow-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgb(var(--jade))" stopOpacity="0.18" />
          <stop offset="55%" stopColor="rgb(var(--gold))" stopOpacity="0.06" />
          <stop offset="100%" stopColor="rgb(var(--bg))" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={CX} cy={CY} r="118" fill={`url(#hs-glow-${id})`} />
      <circle cx={CX} cy={CY} r="82" fill="none" stroke="rgb(var(--jade) / 0.28)" strokeWidth="0.85" strokeDasharray="2 6" className="svg-tam quay-nguoc" />
      <circle cx={CX} cy={CY} r="82" pathLength={1} fill="none" stroke="rgb(var(--jade) / 0.6)" strokeWidth="1.3" strokeLinecap="round" className="dong-chay" />
      <circle cx={CX} cy={CY} r="98" fill="none" stroke="rgb(var(--line))" strokeWidth="0.7" />
      {ORBIT_SO.map((num, k) => {
        const deg = k * 40;
        const [tx, ty] = pt(deg, 112);
        const [a1, b1] = pt(deg, 98);
        const [a2, b2] = pt(deg, 102);
        return (
          <g key={num}>
            <line x1={a1} y1={b1} x2={a2} y2={b2} stroke="rgb(var(--fg-faint) / 0.4)" strokeWidth="0.75" />
            <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" fontSize="9.5" fontWeight={500} fill="rgb(var(--fg-faint) / 0.6)">{num}</text>
          </g>
        );
      })}
    </svg>
  );
}

const MAU_COT_LOI: Record<string, { o: string; so: string; nhan: string }> = {
  duong_doi: { o: "the-tot", so: "text-[rgb(var(--tot-chu))]", nhan: "text-[rgb(var(--tot-chu))]" },
  su_menh: { o: "border-gold/45 bg-gold/10 hover:border-gold", so: "text-gold", nhan: "text-gold" },
  linh_hon: { o: "border-moon/40 bg-moon/10 hover:border-moon/70", so: "text-moon", nhan: "text-moon" },
  nhan_cach: { o: "border-line/80 bg-surface/75 hover:border-jade/50", so: "text-fg", nhan: "text-fg-muted" },
};

export interface HeroSoChuDaoProps {
  t: ChuTS;
  en: boolean;
  /** Thẻ của tên người xem: "h2" khi trang đã có H1 riêng (ba bản Hán / Hàn). */
  capTen?: "h1" | "h2";
  nhanTren: string;
  tenChinh: string;
  ngaySinhHien: string;
  tenLech?: string | null;
  dl: SoLonDl | null;
  hienSoLon: boolean;
  phai: PhaiThanSo;
  dsPhai: PhaiThanSo[];
  doiPhai: (p: PhaiThanSo) => void;
  quyUoc: QuyUocDD;
  doiQuyUoc: (q: QuyUocDD) => void;
  moPhai: boolean;
  doiMoPhai: (v: boolean) => void;
  goiYPhai: string;
  kq: LuanGiaiResult;
  phKq: BaiPhillips | null;
  ddVt?: ViTriLuanGiai;
  /** Khoảnh khắc hé lộ (lần nhập đầu): đặt NGAY TRONG thẻ trái, thay vì một khối riêng phía trên để thẻ trái trống. */
  soLon?: ReactNode;
}

export function HeroSoChuDao({
  t, en, capTen: Ten = "h1", nhanTren, tenChinh, ngaySinhHien, tenLech, dl, hienSoLon,
  phai, dsPhai, doiPhai, quyUoc, doiQuyUoc, moPhai, doiMoPhai, goiYPhai,
  kq, phKq, ddVt, soLon,
}: HeroSoChuDaoProps) {
  const vungId = "truong-phai-than-so-chon";
  const tongGoc = ddVt?.cach_tinh?.tong && ddVt.cach_tinh.tong !== ddVt.gia_tri ? `${ddVt.cach_tinh.tong} / ${ddVt.gia_tri}` : undefined;
  const nhanPhu = dl?.dayDu ? dl.dayDu.replace("/", " / ") : dl?.nhan ?? (phai === "pitago" ? tongGoc : undefined);
  const tuKhoa = phai === "phillips" && phKq
    ? phKq.so_chu_dao.nghia.tu_khoa.slice(0, 3)
    : ddVt?.nghia?.tu_khoa
      ? ddVt.nghia.tu_khoa.split(/[·,–—]/).map((s) => s.trim()).filter(Boolean).slice(0, 3)
      : [];
  const tenViTri = (vt: ViTriLuanGiai) => (en ? (TEN_VI_TRI[vt.vi_tri] ? t(`vi_tri.${vt.vi_tri}`) : vt.ten) : TEN_VI_TRI[vt.vi_tri] ?? vt.ten);
  const nhanPhaiGon = phai === "phillips" ? t("phai.phillips_gon") : t(`phai.${phai}`);

  return (
    <header className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
      {/* BENTO TRÁI: Danh tính + Số Chủ Đạo trên vòng trang trí trung tính */}
      <div className="ktt-san glass relative flex flex-col justify-between overflow-hidden rounded-3xl border border-jade/25 p-5 sm:p-7 lg:col-span-7">
        {/* Thanh trên: # + tên + ngày sinh (trái) và nhãn phái hiện tại (phải) */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-2xl bg-jade/15 text-jade">
              <Hash className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="eyebrow">{nhanTren}</p>
              <Ten className="mt-0.5 text-2xl leading-tight text-fg sm:text-3xl" data-testid="ten-chinh">{tenChinh}</Ten>
              <p className="mt-0.5 text-xs text-fg-muted" data-testid="ngay-sinh">{ngaySinhHien}</p>
              {tenLech && <p className="mt-1 text-xs text-moon" data-testid="ten-lech">{tenLech}</p>}
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] px-3 py-1 text-xs font-semibold text-[rgb(var(--tot-chu))]">
            <span className="size-1.5 rounded-full bg-[rgb(var(--tot))]" aria-hidden />
            {nhanPhaiGon}
          </span>
        </div>

        {/* Lần nhập đầu: số lớn + câu diễn giải hiện ngay trong thẻ (trước nằm riêng phía trên, thẻ này chỉ còn tên → khoảng trống). */}
        {hienSoLon && soLon && <div className="mt-3 flex flex-1 items-center justify-center">{soLon}</div>}
        {/* Trung tâm: Biểu trưng Số Chủ Đạo do engine trả cho phái đang xem */}
        {!hienSoLon && dl && (
          <div className="mt-3 flex flex-1 flex-col items-center justify-center" data-testid="so-cua-ban">
            <div className="relative mx-auto flex min-h-64 w-full max-w-xs flex-col items-center justify-center py-6">
              <VongTrangTri />
              <div className="relative z-10 flex flex-col items-center text-center">
                <span className="eyebrow !text-[rgb(var(--tot-chu))]">
                  {t("hero.so_chu_dao")}
                </span>
                <span
                  className={cn(
                    "chu-sao mt-1 font-serif font-semibold leading-none tracking-tight",
                    dl.so.length > 2 ? "text-6xl sm:text-7xl" : "text-8xl"
                  )}
                  data-testid="so-cua-ban-so"
                >
                  {dl.so}
                </span>
                {nhanPhu && (
                  <span className="nhan-sao mt-2 inline-flex rounded-full px-3 py-0.5 text-xs font-semibold tracking-wide">
                    {nhanPhu}
                  </span>
                )}
              </div>
            </div>

            {dl.tieuDe && (
              <h2 className="mt-1 max-w-md text-center font-serif text-2xl font-medium leading-snug text-fg">
                {dl.tieuDe}
              </h2>
            )}
            <p className="mt-1.5 text-center text-xs text-fg-muted">{dl.theo}</p>
            {dl.khac && (
              <p className="mt-1 text-center text-xs text-moon" data-testid="so-cua-ban-khac">
                {dl.khac}
                {phai === "phillips" && <> · <a href="#vi-sao-hai-so" className="underline underline-offset-2">{t("so_lon.vi_sao")}</a></>}
              </p>
            )}
            {tuKhoa.length > 0 && (
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {tuKhoa.map((kw) => (
                  <span key={kw} className="rounded-full border border-jade/30 bg-surface/75 px-3 py-0.5 text-xs font-medium text-fg-muted">
                    {kw}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* BENTO PHẢI: Dock "Cách xem · Đổi 1 chạm" + Ma trận 2×2 động + Ngăn quy ước tính */}
      <section
        id="cach-xem"
        aria-label={t("phai.cach_xem")}
        data-testid="truong-phai-than-so"
        data-mo={moPhai ? "1" : "0"}
        className="glass flex scroll-mt-28 flex-col justify-between gap-4 rounded-3xl border border-line/80 p-5 lg:col-span-5"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-fg">
              <Layers className="size-4 text-gold" aria-hidden />
              {t("phai.doi_nhanh")}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-fg-muted" data-testid="dang-xem">
            {t("phai.dang_xem")} <b className="text-fg">{t(`phai.${phai}`)}</b>
            {(phai === "pitago" || phai === "tong_hop") && (
              <> {t("phai.so_dd")} <b className="text-fg">{quyUoc === "tung_phan" ? t("phai.rut_gon") : t("phai.cong_het")}</b></>
            )}
            {(phai === "pitago" || phai === "tong_hop") && kq.duong_doi_hai_cach?.lech && (
              <span className="text-moon">
                {t("phai.cach_con_lai", { so: String(quyUoc === "tung_phan" ? kq.duong_doi_hai_cach.tong_het : kq.duong_doi_hai_cach.tung_phan) })}
              </span>
            )}
          </p>

          {/* Chuyển trường phái 1 chạm trực tiếp */}
          <ChonPhai
            giaTri={phai}
            doi={doiPhai}
            nhan={t("phai.chon_truong_phai")}
            luaChon={dsPhai.map((p) => [p, t(p === "tong_hop" ? "phai.tong_hop_chon" : `phai.${p}`)] as [PhaiThanSo, string])}
          />
        </div>

        {/* Ma trận 2×2 động: 4 Đỉnh Kim Tự Tháp (Phillips) hoặc 4 Số Cốt Lõi (Pitago/khác) */}
        <div className="space-y-2">
          {phai === "phillips" && phKq ? (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="eyebrow">{t("hero.ktt")}</span>
                <a href="#ktt-tieu-de" className="font-medium text-[rgb(var(--tot-chu))] hover:underline">{t("hero.xem_so_do")}</a>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {phKq.kim_tu_thap.dinh.map((p) => {
                  const dang = p.trang_thai === "dang_trong";
                  const sap = p.trang_thai === "sap_toi";
                  return (
                    <a key={p.dinh} href="#ktt-tieu-de"
                      className={cn(
                        "block rounded-2xl border p-3 transition",
                        dang ? "the-tot" : sap ? "border-gold/45 bg-gold/10 hover:border-gold" : "border-line/70 bg-surface/60 hover:border-jade/50"
                      )}>
                      <div className="flex items-center justify-between gap-1 text-xs">
                        <span className={cn("font-semibold", dang ? "text-[rgb(var(--tot-chu))]" : sap ? "text-gold" : "text-fg-muted")}>
                          {t("hero.dinh", { n: String(p.dinh) })}
                        </span>
                        <span className="tabular-nums text-fg-faint">{t("hero.tuoi", { n: String(p.tuoi) })}</span>
                      </div>
                      <div className="mt-1 flex items-baseline justify-between gap-1">
                        <span className={cn("font-serif text-2xl font-semibold leading-none", dang ? "text-[rgb(var(--tot-chu))]" : sap ? "text-gold" : "text-fg")}>
                          {p.so}
                        </span>
                        {dang ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[rgb(var(--tot-chu))]">
                            <span className="size-1.5 rounded-full bg-[rgb(var(--tot))]" aria-hidden /> {t("hero.dang_di")}
                          </span>
                        ) : (
                          <span className="text-[11px] text-fg-faint">{sap ? t("hero.sap_toi") : t("hero.da_qua")}</span>
                        )}
                      </div>
                    </a>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="eyebrow">{phai === "pitago" ? t("hero.bon_so") : t("hero.bon_so_pitago")}</span>
                <a href="#bon-so" className="font-medium text-[rgb(var(--tot-chu))] hover:underline">{t("hero.xem_chi_tiet")}</a>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {kq.cac_vi_tri.slice(0, 4).map((vt) => {
                  const m = MAU_COT_LOI[vt.vi_tri] ?? MAU_COT_LOI.nhan_cach!;
                  return (
                    <a key={vt.vi_tri} href="#bon-so" className={cn("block rounded-2xl border p-3 transition", m.o)}>
                      <div className="flex items-baseline justify-between gap-1">
                        <span className={cn("truncate text-xs font-semibold", m.nhan)}>{tenViTri(vt)}</span>
                        <span className={cn("font-serif text-2xl font-semibold leading-none", m.so)}>{vt.gia_tri}</span>
                      </div>
                      {vt.nghia?.tu_khoa && (
                        <p className="mt-1 truncate text-[11px] text-fg-muted">{vt.nghia.tu_khoa}</p>
                      )}
                    </a>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Ngăn thu gọn: Chi tiết & quy ước tính (giữ truong-phai-than-so-mo + goi-y-duong-doi) */}
        <div className="border-t border-line/60 pt-3">
          <button
            type="button"
            onClick={() => doiMoPhai(!moPhai)}
            aria-expanded={moPhai}
            aria-controls={vungId}
            data-testid="truong-phai-than-so-mo"
            className="flex w-full items-center justify-between gap-2 rounded-xl px-1 py-1 text-left text-xs font-semibold text-gold transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span className="inline-flex flex-wrap items-center gap-2">
              <span>{t("hero.quy_uoc")}</span>
              {(phai === "pitago" || phai === "tong_hop") && kq.duong_doi_hai_cach?.lech && (
                <span className="rounded-full bg-moon/15 px-2 py-0.5 text-[11px] font-medium text-moon">
                  {t("phai.doi_ra_khac")}
                </span>
              )}
            </span>
            <ChevronDown className={cn("size-4 shrink-0 transition-transform", moPhai && "rotate-180")} aria-hidden />
          </button>

          <div id={vungId} hidden={!moPhai} className="mt-2 space-y-2 border-t border-line/50 pt-2">
            <p className="text-xs leading-relaxed text-fg-muted">{t("phai.mo_ta")}</p>
            <p className="text-xs leading-relaxed text-fg-faint">{goiYPhai}</p>
            {/* TP-1: nguồn của từng phái đọc từ sổ trường phái engine (bản đầu PR bỏ mất khi thay KhungPhai). */}
            <div className="text-xs text-fg-muted" data-testid="nguon-phai-than-so"><span className="font-semibold">{t("hero.nguon_phai")}</span><NguonTheoMa ma="thanso.phai" /></div>
            {(phai === "pitago" || phai === "tong_hop") && (
              <DongPhai
                ma="thanso.quy_uoc_duong_doi"
                ten={t("phai.cach_tinh_dd")}
                nhan={t("phai.chon_cach_tinh_dd")}
                giaTri={quyUoc}
                doi={doiQuyUoc}
                luaChon={[["tung_phan", t("phai.nhan_rut_gon")], ["tong_het", t("phai.nhan_cong_het")]]}
                noiBat={Boolean(kq.duong_doi_hai_cach?.lech)}
                nhanNoiBat={t("phai.doi_ra_khac")}
                goiY={
                  <span data-testid="goi-y-duong-doi">
                    {kq.giai_thich_quy_uoc?.[quyUoc]}
                    {kq.duong_doi_hai_cach?.lech
                      ? t("phai.hai_so", {
                          a: String(kq.duong_doi_hai_cach.tung_phan),
                          b: String(kq.duong_doi_hai_cach.tong_het),
                          dung: String(quyUoc === "tung_phan" ? kq.duong_doi_hai_cach.tung_phan : kq.duong_doi_hai_cach.tong_het),
                        })
                      : ""}
                  </span>
                }
              />
            )}
          </div>
        </div>
      </section>
    </header>
  );
}
