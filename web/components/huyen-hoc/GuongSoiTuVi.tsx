"use client";
// Gương soi Bản mệnh, Trục "Bây Giờ" & 2 Biểu đồ Trực quan đầu trang /tu-vi:
//  1) Dải 12 tháng âm "tháng nào rơi vào mảng nào" — chỉ MÔ TẢ (cung + chủ đề của tháng do engine trả ở `lnm.thang`).
//     VH-2 (2026-12-07): bỏ đường cong thuận – khó; "xu hướng" của lưu nguyệt khác luật với mức tháng của chương
//     "Năm nay & 3 tháng tới" (18 % tháng ngược nhau) nên mức tháng chỉ còn MỘT nguồn: chương ấy.
//  2) Bản đồ Radar 6 Mảng Đời Sống — vẽ thuần SVG từ `bd.o` (/api/tuvi/ban-do: `muc`, `nhan_muc`, `chinh_tinh`, `la_gi`,
//     `chuong` đều do engine tính), kèm thanh chi tiết trục đối xứng quang học và lời mời mở khoá cá nhân hoá theo mảng.
import { MangBanKhoan } from "@/components/huyen-hoc/MangBanKhoan";
import { useState } from "react";
import { ArrowDown, CalendarRange, ChevronDown, ChevronLeft, ChevronRight, Compass, LockKeyhole } from "lucide-react";
import type { LaSoOutputT, LuuNguyetOutputT, VanHanOutputT } from "@/app/api/tuvi/schema";
import { CungSaoMenh } from "@/components/huyen-hoc/CungSaoMenh";
import { useChuTuVi } from "@/components/huyen-hoc/chu-tu-vi";
import { MoiMoKhoaGuong } from "@/components/huyen-hoc/MoiMoKhoaGuong";
import { Button } from "@/components/ui/button";
import { cuonToiLuanGiai, useCuaLuanGiai } from "@/lib/cta-sao";
import { ghi } from "@/lib/do-luong";
import type { BanDoTuVi as BD, MaCung, MucCung } from "@/lib/tuvi-ban-do";
import { cn } from "@/lib/utils";

const SAU_TRUC: MaCung[] = ["menh", "quan_loc", "tai_bach", "phu_the", "dien_trach", "phuc_duc"];

const BAN_KINH_MUC: Record<MucCung, number> = {
  thuan: 0.9,
  can_bang: 0.65,
  can_chu_dong: 0.42,
};

const MAU_MUC: Record<MucCung, string> = {
  thuan: "rgb(var(--tot))",
  can_bang: "rgb(var(--moon))",
  can_chu_dong: "rgb(var(--chuy))",
};

const homNayVN = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

/** "2027-03-08" → "8/3" (chỉ đổi cách viết ngày engine trả). */
const ngayNgan = (iso: string) => { const [, m, d] = iso.split("-"); return `${Number(d)}/${Number(m)}`; };

export function GuongSoiTuVi({
  ls,
  vh,
  lnm,
  bd,
  namXem,
  setNamXem,
  laNguoiThan,
  onChonCung,
  onChonThang,
}: {
  ls: LaSoOutputT;
  vh: VanHanOutputT | null | undefined;
  lnm: LuuNguyetOutputT | null | undefined;
  bd: BD | null | undefined;
  namXem: number;
  setNamXem: (fn: (n: number) => number) => void;
  laNguoiThan: boolean;
  onChonCung: (chi: string) => void;
  onChonThang: (chiSo: number) => void;
}) {
  const { c: ct, ten, en } = useChuTuVi();
  const cuaLg = useCuaLuanGiai();
  const homNay = homNayVN();
  const thangHienTaiIdx = lnm?.thang.findIndex((t) => t.tu <= homNay && homNay <= t.den) ?? -1;
  const [thangXemIdx, setThangXemIdx] = useState<number | null>(null);
  const [trucChon, setTrucChon] = useState<MaCung>("quan_loc");
  const [moBieuDo, setMoBieuDo] = useState(false);

  const cungMenh = ls.cung.find((c) => c.la_menh) ?? ls.cung[0];
  const saoMenh = cungMenh?.chinh_tinh.length
    ? cungMenh.chinh_tinh.map((s) => ten("sao", s.ten)).join(" · ")
    : ct("gs.vo_chinh_dieu");

  const dhHienTai = vh && vh.nam_xem === namXem ? vh.dai_han : null;
  const cungDh = dhHienTai
    ? ls.cung[dhHienTai.chi_so]
    : ls.cung.find((x) => typeof x.dai_han.tu_nam === "number" && x.dai_han.tu_nam <= namXem && namXem <= (x.dai_han.den_nam ?? x.dai_han.tu_nam + 9));


  const dangKhoa = !en && !laNguoiThan && cuaLg?.moDun === "tuvi" && (cuaLg.soKhoa ?? 0) > 0;
  const idxChon = thangXemIdx !== null && lnm && thangXemIdx < lnm.thang.length
    ? thangXemIdx
    : (thangHienTaiIdx >= 0 ? thangHienTaiIdx : 0);
  const thangDangChon = lnm?.thang[idxChon];
  const thangNay = lnm ? (lnm.thang[thangHienTaiIdx] ?? null) : null;

  const oTheoMa = bd?.o?.length === 12
    ? (Object.fromEntries(bd.o.map((x) => [x.ma, x])) as Record<MaCung, BD["o"][number]>)
    : null;
  // Trẻ chưa đủ 16 tuổi (engine báo `nguoi_lon: false`) không có trục hôn nhân — TUOI-16.
  const trucDung = bd && bd.nguoi_lon === false ? SAU_TRUC.filter((ma) => ma !== "phu_the") : SAU_TRUC;
  const mangCanTam = oTheoMa ? (trucDung.find((ma) => ma !== "menh" && oTheoMa[ma]?.muc === "can_chu_dong") ?? null) : null;

  const moChuongHoacKhoa = (chuong: string) => {
    ghi("chart_interacted", { mo_dun: "tuvi", kind: "radar_mo_chuong", chuong });
    if (cuaLg && cuaLg.moDun === "tuvi" && !cuaLg.daTai) {
      history.replaceState(null, "", `#lg-${chuong}`);
      cuaLg.doc();
      requestAnimationFrame(() => cuonToiLuanGiai());
    } else {
      window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: "tuvi", ma: chuong } }));
    }
  };

  return (
    <section aria-label={ct("gs.aria")}
      className="glass space-y-4 rounded-2xl border border-gold/30 p-4 sm:p-6" data-testid="guong-soi-tuvi">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 max-w-full space-y-1">
          <p className="eyebrow text-gold">{ct("gs.nhan_dau")}</p>
          <h2 className="font-serif text-xl leading-snug text-fg sm:text-2xl">
            {ct("gs.tieu_de", {
              sao: saoMenh,
              nap_am: !en && ls.menh_nap_am ? ` · ${ten("nap_am", ls.menh_nap_am.ten)}` : "",
              cuc: ten("cuc", ls.ngu_hanh_cuc),
            })}
          </h2>
          {cungMenh?.chinh_tinh[0]?.giai_nghia?.thuong_thay && (
            <p className="text-sm leading-relaxed text-fg-muted">{cungMenh.chinh_tinh[0].giai_nghia.thuong_thay}</p>
          )}
          {/* Lối tắt theo mảng đứng TRƯỚC hàng nút: trên điện thoại nằm trọn màn đầu, không chui dưới thanh tab. */}
          {!laNguoiThan && !en && <div className="pt-2"><MangBanKhoan moDun="tuvi" tieuDe={ct("gs.ban_khoan")} /></div>}
        </div>
        {!laNguoiThan && !en && (
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" className="nut-sang">
              <a href="#luan-giai" data-testid="tu-vi-den-luan-giai"
                onClick={() => ghi("chart_interacted", { mo_dun: "tuvi", kind: "den_luan_giai" })}>
                {ct("nut.doc_luan_giai")} <ArrowDown aria-hidden />
              </a>
            </Button>
            <a href="#hoi-tu-vi" className="inline-flex min-h-9 items-center px-2 text-xs font-medium text-gold underline underline-offset-4"
              data-testid="tu-vi-den-hoi"
              onClick={() => ghi("chart_interacted", { mo_dun: "tuvi", kind: "den_hoi" })}>
              {ct("nut.hoi_la_so")}
            </a>
          </div>
        )}
      </div>

      {/* Độ hiếm tổ hợp sao Mệnh */}
      <CungSaoMenh d={ls.cung_sao_menh} />

      {/* 4 Thẻ Trục "Bây Giờ" */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4" data-testid="truc-bay-gio-tuvi">
        <button type="button"
          onClick={() => { if (cungDh) { ghi("chart_interacted", { mo_dun: "tuvi", kind: "kpi_dai_han" }); onChonCung(cungDh.chi); } }}
          className="flex min-h-16 min-w-0 flex-col justify-between rounded-2xl border border-moon/35 bg-moon/[0.08] p-3 text-left transition-all hover:border-moon/70">
          <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
            {dhHienTai?.dong_han ? ct("gs.kpi_dong_han") : ct("gs.kpi_dai_han")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold leading-snug tabular-nums text-moon sm:text-lg">
            {dhHienTai
              ? ct("gs.khoang_tuoi", { tu: String(dhHienTai.tu_tuoi), den: String(dhHienTai.den_tuoi) })
              : cungDh ? ct("gs.khoang_tuoi", { tu: String(cungDh.dai_han.tu_tuoi), den: String(cungDh.dai_han.den_tuoi) }) : "—"}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-fg-faint">
            {cungDh ? `${ten("cung", cungDh.ten)}${cungDh.dai_han.tu_nam ? ` · ${cungDh.dai_han.tu_nam}–${cungDh.dai_han.den_nam ?? cungDh.dai_han.tu_nam + 9}` : ""}` : ""}
          </span>
        </button>

        <div className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-gold/30 bg-gold/[0.06] p-3">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-1">
            <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
              {ct("gs.kpi_luu_nien")}
            </span>
            <div className="inline-flex shrink-0 items-center gap-0.5">
              <button type="button" onClick={() => { ghi("chart_interacted", { mo_dun: "tuvi", kind: "guong_soi_nam_doi" }); setNamXem((n) => Math.max(1900, n - 1)); }}
                aria-label={ct("gs.lui_nam")}
                className="vung-cham grid size-6 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
                <ChevronLeft className="size-3.5" aria-hidden />
              </button>
              <span className="px-0.5 text-xs font-semibold tabular-nums text-fg">{namXem}</span>
              <button type="button" onClick={() => { ghi("chart_interacted", { mo_dun: "tuvi", kind: "guong_soi_nam_doi" }); setNamXem((n) => Math.min(2100, n + 1)); }}
                aria-label={ct("gs.tien_nam")}
                className="vung-cham grid size-6 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
                <ChevronRight className="size-3.5" aria-hidden />
              </button>
            </div>
          </div>
          <span className="mt-0.5 font-serif text-base font-semibold leading-snug text-gold sm:text-lg">
            {vh && vh.nam_xem === namXem ? vh.can_chi_nam_xem : String(namXem)}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-fg-faint">
            {vh && vh.nam_xem === namXem
              ? ct("gs.cung_nam", { cung: ten("cung", vh.luu_nien.cung_goc) })
              : ct("gs.dang_tai_ln")}
          </span>
          {(() => { const n = bd?.thoi_gian?.nam?.find((x) => x.nam === namXem); return n?.muc && n.nhan_muc
            ? <span className="chip-muc mt-1 self-start whitespace-nowrap rounded-full px-2 py-0.5 text-[0.7rem] font-semibold" data-muc={n.muc} data-testid="tuvi-muc-nam">{n.nhan_muc}</span> : null; })()}
        </div>

        <button type="button"
          onClick={() => {
            ghi("chart_interacted", { mo_dun: "tuvi", kind: "kpi_luu_nguyet" });
            document.getElementById("luu-nguyet-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-jade/30 bg-jade/[0.06] p-3 text-left transition-colors hover:border-jade/65">
          <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
            {ct("gs.kpi_thang")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold leading-snug tabular-nums text-jade sm:text-lg" data-testid="tuvi-kpi-thang">
            {thangNay ? ct("gs.thang_day", { so: String(thangNay.thang) }) : "—"}
          </span>
          <span className="mt-0.5 line-clamp-2 text-xs leading-snug text-fg-faint">
            {thangNay
              ? ct("gs.thang_mang", { cung: ten("cung", thangNay.cung_goc) })
              : ct("gs.dang_tinh_thang")}
          </span>
        </button>

        <a href="#luan-giai"
          onClick={() => ghi("chart_interacted", { mo_dun: "tuvi", kind: "kpi_mo_khoa" })}
          className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-line/80 bg-surface/60 p-3 text-left transition-colors hover:border-gold/60">
          <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
            {ct("gs.kpi_luan_giai")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold leading-snug text-fg sm:text-lg">
            {dangKhoa
              ? ct("gs.mo_so_chuong", { da: String(cuaLg.tongChuong - cuaLg.soKhoa), tong: String(cuaLg.tongChuong) })
              : ct("gs.doc_ngay_duoi")}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-gold">
            {dangKhoa ? ct("gs.cham_mo_tron") : ct("gs.loi_doi_thuong")}
          </span>
        </a>
      </div>

      {/* 2 Biểu đồ Trực quan song song (cân xứng chiều cao quang học, 100% từ dữ liệu Engine) */}
      {(lnm?.thang.length || oTheoMa) ? (<>
        {/* TV-UI3 — điện thoại: hai biểu đồ gập sau một nút (lời về người + lối tắt mảng lên trước). Từ sm trở lên luôn hiện. */}
        <button type="button" aria-expanded={moBieuDo} onClick={() => { setMoBieuDo((v) => !v); ghi("chart_interacted", { mo_dun: "tuvi", kind: "guong_bieu_do", mo: moBieuDo ? 0 : 1 }); }}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-line/70 px-3.5 text-left text-sm text-fg-muted sm:hidden" data-testid="tuvi-bieu-do-nut">
          {ct(moBieuDo ? "gs.bieu_do_dong" : "gs.bieu_do_mo")}
          <ChevronDown className={cn("size-4 shrink-0 transition-transform", moBieuDo && "rotate-180")} aria-hidden />
        </button>
        <div className={cn("grid gap-4 lg:grid-cols-2", !moBieuDo && "max-sm:hidden")} data-testid="tuvi-bieu-do">
          {/* Biểu đồ 1: dải 12 tháng âm — tháng nào rơi vào mảng nào (mô tả, không chấm thuận / khó) */}
          {lnm && lnm.thang.length > 0 && (
            <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-line/75 bg-surface/80 p-4 shadow-sm" data-testid="bieu-do-nhip-12-thang">
              <div>
                <div className="flex items-center gap-1.5">
                  <CalendarRange className="size-4 shrink-0 text-gold" aria-hidden />
                  <h3 className="text-sm font-semibold text-fg">{ct("gs.bd_thang_tieu_de", { nam: lnm.can_chi_nam })}</h3>
                </div>
                <ol className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-6" aria-label={ct("gs.bd_thang_aria", { nam: lnm.can_chi_nam })}>
                  {lnm.thang.map((item, k) => {
                    const laHienTai = k === thangHienTaiIdx;
                    const laChon = k === idxChon;
                    const daQua = thangHienTaiIdx >= 0 && k < thangHienTaiIdx;
                    return (
                      <li key={`${item.thang}-${item.nhuan}-${item.phan ?? ""}-${k}`} className="min-w-0">
                        <button type="button" aria-pressed={laChon} aria-current={laHienTai ? "date" : undefined}
                          data-testid="thang-o" data-hien-tai={laHienTai ? "1" : undefined}
                          onClick={() => {
                            setThangXemIdx(k);
                            ghi("chart_interacted", { mo_dun: "tuvi", kind: "bieu_do_thang_chon" });
                          }}
                          className={cn(
                            "relative flex min-h-[3.25rem] w-full flex-col items-center justify-center gap-0.5 rounded-xl border px-0.5 py-1.5 text-center transition-colors sm:px-1",
                            laChon ? "border-jade bg-jade/15 text-fg shadow-sm" : "border-line/70 bg-surface-2/60 text-fg-muted hover:border-jade/50",
                            daQua && !laChon && "opacity-60",
                          )}>
                          {laHienTai && <span aria-hidden className="absolute right-1 top-1 size-1.5 rounded-full bg-moon" />}
                          <span className={cn("text-xs font-semibold tabular-nums", laChon ? "text-jade" : "text-fg")}>
                            {ct("gs.thang_tat", { so: String(item.thang) })}{item.nhuan ? "+" : ""}
                          </span>
                          <span className="w-full break-words text-[10px] leading-tight sm:truncate sm:text-[11px]">{ten("cung", item.cung_goc)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-2 flex items-start gap-1.5 text-[0.6875rem] text-fg-faint">
                  <span aria-hidden className="mt-[0.3rem] size-1.5 shrink-0 rounded-full bg-moon" />{ct("gs.thang_dang_di")}
                </p>
              </div>

              {thangDangChon && (
                <div className="mt-2 rounded-xl border border-line/60 bg-surface/50 px-3 py-2 text-xs" data-testid="thang-chon">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="min-w-0 flex-1 text-fg-muted">
                      <b className="text-gold">{ct("gs.thang_day", { so: String(thangDangChon.thang) })}</b>
                      <span className="text-fg-faint"> ({ngayNgan(thangDangChon.tu)} – {ngayNgan(thangDangChon.den)})</span>
                      {" · "}{ct("gs.thang_mang", { cung: ten("cung", thangDangChon.cung_goc) })}
                      <span className="mt-0.5 block">{thangDangChon.chu_de}</span>
                    </p>
                    <button type="button"
                      onClick={() => onChonThang(idxChon)}
                      className="vung-cham shrink-0 font-medium text-gold underline underline-offset-4 hover:text-fg">
                      {ct("gs.chi_tiet_thang")}
                    </button>
                  </div>
                </div>
              )}
              {!en && !laNguoiThan && (
                <p className="mt-2 text-[0.75rem] leading-relaxed text-fg-faint" data-testid="thang-ghi-chu">
                  {ct("gs.thang_ghi_chu")}{" "}
                  <button type="button" onClick={() => moChuongHoacKhoa("nam_nay")} data-testid="thang-mo-chuong"
                    className="vung-cham font-medium text-gold underline underline-offset-4 hover:text-fg">
                    {ct("gs.thang_mo_chuong")}
                  </button>
                </p>
              )}
            </div>
          )}

          {/* Biểu đồ 2: Radar 6 Mảng Đời Sống (100% từ Engine /api/tuvi/ban-do) */}
          {oTheoMa && (() => {
            const cx = 150, cy = 88, R = 58;
            const goc = (idx: number) => ((idx * (360 / trucDung.length) - 90) * Math.PI) / 180;
            const diem = (r: number, idx: number): [number, number] => [
              cx + r * Math.cos(goc(idx)),
              cy + r * Math.sin(goc(idx)),
            ];
            const daGiac = (tyLe: number) =>
              trucDung.map((_, idx) => diem(R * tyLe, idx).map((v) => v.toFixed(1)).join(",")).join(" ");
            const dinh = trucDung.map((ma, idx) => {
              const o = oTheoMa[ma];
              const muc: MucCung = o?.muc ?? "can_bang";
              const [x, y] = diem(R * BAN_KINH_MUC[muc], idx);
              const [lx, ly] = diem(R + 19, idx);
              return { ma, nhan: ct(`gs.truc.${ma}`), o, muc, x, y, lx, ly };
            });
            const polyUser = dinh.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(" ");
            const dangTruc = dinh.find((d) => d.ma === trucChon) ?? dinh[0]!;
            const saoTruc = dangTruc.o?.chinh_tinh.length
              ? dangTruc.o.chinh_tinh.map((s) => ten("sao", s.sao)).join(" · ")
              : ct("gs.vo_chinh_dieu");

            return (
              <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-line/75 bg-surface/80 p-4 shadow-sm" data-testid="bieu-do-radar-6-mang">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Compass className="size-4 text-jade" aria-hidden />
                      <h3 className="text-sm font-semibold text-fg">{ct("gs.radar_tieu_de")}</h3>
                    </div>
                    {dangKhoa ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/12 px-2 py-0.5 text-[11px] font-medium text-gold">
                        <LockKeyhole className="size-3" aria-hidden /> {ct("gs.radar_cho_mo")}
                      </span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {dinh.map((d) => (
                          <button key={d.ma} type="button"
                            aria-pressed={d.ma === trucChon}
                            onClick={() => { setTrucChon(d.ma); ghi("chart_interacted", { mo_dun: "tuvi", kind: "radar_chon_truc", cung: d.ma }); }}
                            className={cn(
                              "vung-cham rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors",
                              d.ma === trucChon ? "border-jade/60 bg-jade/15 text-jade" : "border-line/70 text-fg-faint hover:text-fg",
                            )}>
                            {d.nhan}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <svg viewBox="0 0 300 178" className="mt-1.5 block h-auto max-h-48 w-full" role="img"
                    aria-label={ct("gs.radar_aria")}>
                    <defs>
                      <radialGradient id="gs-radar-fill" cx="50%" cy="50%" r="55%">
                        <stop offset="0%" stopColor="rgb(var(--jade))" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="rgb(var(--gold))" stopOpacity="0.10" />
                      </radialGradient>
                    </defs>
                    {[0.42, 0.65, 0.9].map((tl, gi) => (
                      <polygon key={tl} points={daGiac(tl)} fill={gi === 2 ? "rgb(var(--surface-2) / 0.35)" : "none"}
                        stroke="var(--chart-grid)" strokeWidth="1" />
                    ))}
                    {trucDung.map((_, idx) => {
                      const [ex, ey] = diem(R, idx);
                      return <line key={idx} x1={cx} y1={cy} x2={ex} y2={ey} stroke="var(--chart-axis)" strokeDasharray="2 3" />;
                    })}
                    <polygon points={polyUser} fill="url(#gs-radar-fill)" stroke="rgb(var(--jade))" strokeWidth="2.2" strokeLinejoin="round" />
                    {dinh.map((d) => {
                      const khoaTruc = dangKhoa && d.ma !== "menh";
                      const laChon = d.ma === trucChon;
                      const anchor = Math.abs(d.lx - cx) < 6 ? "middle" : d.lx > cx ? "start" : "end";
                      return (
                        <g key={d.ma} className="cursor-pointer"
                          onClick={() => {
                            setTrucChon(d.ma);
                            ghi("chart_interacted", { mo_dun: "tuvi", kind: "radar_chon_truc", cung: d.ma });
                          }}>
                          {laChon && (
                            <>
                              <circle cx={d.x} cy={d.y} r={10} fill="rgb(var(--gold) / 0.18)" />
                              <circle cx={d.x} cy={d.y} r={7.5} fill="none" stroke="rgb(var(--gold))" strokeWidth="1.6" />
                            </>
                          )}
                          <circle cx={d.x} cy={d.y} r={4.8} fill={MAU_MUC[d.muc]} stroke="var(--chart-ring)" strokeWidth="1.8" />
                          <text x={d.lx} y={d.ly + 3} textAnchor={anchor} fontSize="10.5"
                            fill={laChon ? "rgb(var(--gold))" : khoaTruc ? "rgb(var(--gold))" : "var(--chart-label)"}
                            fontWeight={laChon ? "700" : "600"}>
                            {d.nhan}{khoaTruc ? " 🔒" : ""}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Thanh chi tiết trục đối xứng quang học với Biểu đồ 1 */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/60 bg-surface/50 px-3 py-2 text-xs">
                  <span className="min-w-0 flex-1 line-clamp-2 text-fg-muted">
                    <b className="text-gold">{dangTruc.nhan}</b>
                    {dangTruc.o?.nhan_muc ? <> (<span className={dangTruc.muc === "thuan" ? "font-semibold text-[rgb(var(--tot-chu))]" : dangTruc.muc === "can_chu_dong" ? "font-semibold text-[rgb(var(--chuy-chu))]" : "text-fg-muted"}>{dangTruc.o.nhan_muc}</span>)</> : ""}
                    {" · "}{saoTruc}
                    {dangTruc.o?.la_gi[0] ? ` — ${dangTruc.o.la_gi[0]}` : ""}
                  </span>
                  {dangTruc.o?.chuong && !laNguoiThan && (
                    <button type="button"
                      onClick={() => moChuongHoacKhoa(dangTruc.o!.chuong)}
                      className="vung-cham shrink-0 font-medium text-gold underline underline-offset-4 hover:text-fg">
                      {ct("gs.doc_chuong_truc")}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      </>) : null}

      {/* Lời mời mở khoá — số chương, giá, câu hỏi lấy từ chính báo cáo (một nguồn với bài luận). */}
      {dangKhoa && (
        <MoiMoKhoaGuong moDun="tuvi" tu="guong_soi_dau" testid="guong-soi-cta-sao"
          loi={mangCanTam ? ct("gs.cta_ca_nhan", { mang: ct(`gs.truc.${mangCanTam}`) }) : ct("gs.cta_chung")} />
      )}
    </section>
  );
}
