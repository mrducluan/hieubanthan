"use client";
// NT-1 — hiển thị bài đọc "Gương mặt của bạn": bản đồ mặt tô theo mức engine đã chấm (+ vùng lưu niên năm nay sáng) bên
// cạnh báo cáo khuôn doi_song_1 (dùng chung BaoCaoDoiSongView: hộp nổi bật, "Đúng với mình", "Vì sao nói vậy", mục lục).
// Component thuần: nhận `bc`, không gọi engine. Bấm một vùng → cuộn tới chương nói về vùng đó.
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { useMemo, useState } from "react";
import { ghi } from "@/lib/do-luong";
import { D } from "@/components/khung/cau";
import { localeCua } from "@/lib/dinh-dang";
import { cn } from "@/lib/utils";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BaoCaoDoiSongView } from "@/components/luan-giai/BaoCaoDoiSong";
import { SachXuaGhi, type KhoiSachGhi } from "@/components/huyen-hoc/SachXuaGhi";
import { BanDoMat } from "./BanDoMat";
import { useChuBanDoMat, useChuNhanTuong } from "./chu-nhan-tuong";
import { TEN_HINH, type BaoCaoNhanTuong as Bc, type BoVi, type VungMat } from "@/lib/nhan-tuong";

/** TON-1: số đo engine đã trả ở bước đo ảnh (`/api/nhan-tuong/do-mat` → `so_do`), giữ lại để người đọc thấy bài dựa trên số nào. */
export type SoDoMat = { tam_dinh?: { thuong: number; trung: number; ha: number } | null; cao_rong?: number; tran_ma?: number; ham_ma?: number; mat_mat?: number; may_khoe?: number };
const laSo = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

export function BaoCaoNhanTuong({ bc, boVi, ten, chanTrang, onMoCauHoiPhu, soCauPhiAnhThieu, soDo }: {
  bc: Bc; boVi: Record<string, BoVi>; ten: string; chanTrang?: React.ReactNode; soDo?: SoDoMat | null;
  onMoCauHoiPhu?: () => void; soCauPhiAnhThieu?: number;
}) {
  const { t, en, ma } = useChuNhanTuong();
  const chuBd = useChuBanDoMat();
  // EN-ALL GĐ 8: tên hành theo ngôn ngữ (bản Việt: đúng TEN_HINH cũ).
  const hinh = (k: string) => (en ? t(`hanh.${k}`) || k : TEN_HINH[k]);
  const [chon, setChon] = useState<VungMat | null>(null);
  const [moCa, setMoCa] = useState(false);
  const nhanVung = useMemo(() => Object.fromEntries(Object.values(boVi).map((b) => [b.vung, b.ten])), [boVi]);
  const luuNien = bc.chuong.find((c) => c.ma === "nam_nay")?.luu_nien ?? null;
  const namNay = luuNien?.nam_nay ?? null;
  // MASTER-1: dải bốn năm (năm nay + ba năm tới) — engine đã tính `toi`, trước đó web chỉ dùng `nam_nay`.
  const daiNam = namNay ? [namNay, ...(luuNien?.toi ?? [])].filter((x) => x && typeof x.nam === "number") : [];
  const [namXem, setNamXem] = useState<number | null>(null);
  const viXem = daiNam.find((x) => x.nam === namXem) ?? null;
  const nh = bc.da_tinh.ngu_hinh;
  // Chương đầu tiên có hộp thuộc vùng được bấm → cuộn tới (hộp mang `vung` do engine gắn).
  const chuongCuaVung = (v: string) => bc.chuong.find((c) => !c.khoa && (c.hop ?? []).some((h) => (h as { vung?: string }).vung === v))?.ma ?? null;
  const moBaiCa = (mo: boolean) => {
    setMoCa(mo);
    if (mo) ghi("chart_interacted", { mo_dun: "nhantuong", kind: "sach_xua_mo", muc: "luu_nien" });
  };
  const bam = (v: VungMat) => {
    setChon(v);
    if (namNay?.bai_ca && v === namNay.vung) moBaiCa(true);
    const ma = chuongCuaVung(v);
    if (ma) document.getElementById(`lg-${ma}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <div data-testid="bao-cao-nhan-tuong">
      <div className="glass mb-8 grid gap-5 rounded-2xl p-4 sm:p-6 lg:grid-cols-[18rem_1fr] lg:items-center">
        <BanDoMat en={en} chu={chuBd} muc={bc.da_tinh.ban_do} sang={[(viXem ?? namNay)?.vung].filter((x): x is string => Boolean(x)) as VungMat[]} chon={chon} onChon={bam} nhan={nhanVung}
          ghiChu={namNay ? (en ? <span>{t("bc.nam_nay")} <b className="text-fg">{namNay.ten_bo_vi}</b>{namNay.nhan_ben} {t("bc.tuoi_mu", { tuoi: String(namNay.tuoi) })}</span>
            : <span>Năm nay nhìn vào <b className="text-fg">{namNay.ten_bo_vi}</b>{namNay.nhan_ben} (tuổi mụ {namNay.tuoi})</span>) : undefined} />
        <div>
          <p className="eyebrow">{en ? t("bc.da_quan_sat", { so: String(bc.da_tinh.so_cau), dd: String(bc.da_tinh.so_dac_diem) }) : <>Đã quan sát {bc.da_tinh.so_cau} nét · nhận ra {bc.da_tinh.so_dac_diem} điểm sách xưa có nói</>}</p>
          <h3 className="mt-2 text-2xl">{en ? `${t("bc.dang_mat")} ` : "Dáng mặt: "}<span className="text-gradient-gold">{nh.ten ?? hinh(nh.hinh)}</span></h3>
          <p className="mt-2 text-sm text-fg-muted">
            {en ? (nh.hinh === "pha" ? t("bc.pha")
              : t("bc.hanh", { hanh: hinh(nh.hinh) ?? nh.hinh, pha: nh.troi[1] ? t("bc.pha_chut", { hanh: hinh(nh.troi[1]) ?? nh.troi[1] }) : "" }))
              : nh.hinh === "pha"
              ? "Không nghiêng hẳn về một hành — đa số người là vậy; sách xưa dặn xem theo nét trội nhất."
              : `Dáng mặt mang hành ${TEN_HINH[nh.hinh]}${nh.troi[1] ? `, pha chút ${TEN_HINH[nh.troi[1]]}` : ""}. Chương “Tướng và lá số” đặt hành này cạnh hành lá số Bát tự cần bù.`}
          </p>
          {nh.ve_cot !== false && Object.values(nh.diem ?? {}).some((d) => d > 0) && (() => {
            // MASTER-1c: số nét nghiêng về từng hình — engine đã đếm theo bảng ngũ hình công khai (`ngu_hinh.diem`), web chỉ vẽ cột.
            const cot = (["kim", "moc", "thuy", "hoa", "tho"] as const).map((k) => ({ k, d: nh.diem[k] ?? 0 }));
            const lon = Math.max(...cot.map((x) => x.d), 1);
            return (
              <div className="mt-3" data-testid="ngu-hinh-cot" role="img" aria-label={cot.map((x) => `${hinh(x.k) ?? x.k} ${x.d}`).join(", ")}>
                <div className="flex items-end gap-2" aria-hidden>
                  {cot.map((x) => (
                    <div key={x.k} className="flex w-10 flex-col items-center gap-1 text-xs">
                      <span className="tabular-nums text-fg-muted">{x.d}</span>
                      <span className={cn("w-full rounded-t", x.k === nh.hinh ? "bg-gold" : nh.troi.includes(x.k) ? "bg-gold/50" : "bg-line")} style={{ height: `${4 + (x.d / lon) * 44}px` }} />
                      <span className={cn(x.k === nh.hinh ? "font-semibold text-fg" : "text-fg-muted")}>{hinh(x.k) ?? x.k}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-fg-muted">{t("bc.ngu_hinh_ghi")}</p>
              </div>
            );
          })()}
          <p className="mt-3 text-xs text-fg-faint">{t("bc.bam_vung")}</p>
          {chon && (
            <p className="mt-2 rounded-lg border border-line/60 bg-bg/40 px-3 py-2 text-sm" data-testid="vung-dang-chon">
              <b className="text-fg">{nhanVung[chon] ?? chon}</b>{Object.values(boVi).find((b) => b.vung === chon)?.nghia ? ` — ${Object.values(boVi).find((b) => b.vung === chon)!.nghia}` : ""}
            </p>
          )}
          {namNay?.bai_ca && (
            <button type="button" aria-expanded={moCa} onClick={() => moBaiCa(!moCa)} data-testid="nut-bai-ca"
              className="mt-2 inline-flex min-h-[44px] items-center text-sm text-gold underline decoration-gold/40 underline-offset-2 hover:decoration-gold">
              {en ? t("bc.bai_ca", { tuoi: String(namNay.tuoi) }) : <>Sách xưa nói gì về tuổi {namNay.tuoi}</>}
            </button>
          )}
          {moCa && namNay?.bai_ca && (
            <div className="mt-2 rounded-lg border border-gold/30 bg-gold/[0.05] px-3 py-2 text-sm" data-testid="bai-ca-luu-nien">
              <p className="text-xs uppercase tracking-wide text-gold">{t("bc.sach_xua")} · {namNay.bai_ca.sach} — {namNay.bai_ca.ten_bai}</p>
              <p className="mt-1 leading-relaxed">{namNay.bai_ca.y}</p>
              <p className="mt-1 text-fg-muted"><ChuHan>{`«${namNay.bai_ca.han}»`}</ChuHan></p>
              <p className="mt-1 text-xs text-fg-faint">{t("bc.bai_ca_ghi")}</p>
            </div>
          )}
          {soDo && (soDo.tam_dinh || laSo(soDo.cao_rong)) && (() => {
            const td = soDo.tam_dinh && [soDo.tam_dinh.thuong, soDo.tam_dinh.trung, soDo.tam_dinh.ha].every(laSo) ? soDo.tam_dinh : null;
            const dong = td ? ([["thuong", td.thuong], ["trung", td.trung], ["ha", td.ha]] as const) : [];
            const ti: [string, number | undefined][] = [["do.sd_cao_rong", soDo.cao_rong], ["do.sd_tran_ma", soDo.tran_ma], ["do.sd_ham_ma", soDo.ham_ma], ["do.sd_mat_mat", soDo.mat_mat], ["do.sd_may_khoe", soDo.may_khoe]];
            return (
              <div className="mt-4 rounded-xl border border-line/60 bg-bg/40 p-3.5 text-sm" data-testid="nt-so-do-anh">
                <p className="text-xs font-semibold uppercase tracking-wider text-fg-faint">{t("bc.sd_td")}</p>
                {td && (
                  <div className="mt-2 space-y-1.5" data-testid="nt-tam-dinh">
                    {dong.map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[minmax(0,11rem)_1fr_2.75rem] items-center gap-2 text-xs">
                        <span className="text-fg-muted">{t(`bc.sd_${k}`)}</span>
                        <span className="h-2 rounded-full bg-line/40" aria-hidden><span className="block h-2 rounded-full bg-gold" style={{ width: `${Math.max(0, Math.min(100, v))}%` }} /></span>
                        <span className="text-right tabular-nums text-fg">{v}%</span>
                      </div>
                    ))}
                  </div>
                )}
                <dl className="mt-2 grid gap-x-4 gap-y-0.5 text-xs text-fg-muted sm:grid-cols-2">
                  {ti.filter(([, v]) => laSo(v)).map(([k, v]) => (
                    <div key={k}><dt className="inline">{t(k)}</dt><dd className="inline tabular-nums text-fg">{(v as number).toLocaleString(localeCua(ma), { maximumFractionDigits: 2 })}</dd></div>
                  ))}
                </dl>
                <p className="mt-2 text-xs text-fg-faint">{t("bc.sd_ghi")}</p>
              </div>
            );
          })()}
          {daiNam.length > 1 && (
            <div className="mt-3" data-testid="dai-luu-nien">
              <p className="text-xs text-fg-muted">{t("bc.dai_nam_td")}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label={t("bc.dai_nam_td")}>
                {daiNam.map((x, i) => (
                  <button key={x.nam} type="button" aria-pressed={viXem?.nam === x.nam} data-testid="nut-nam-luu-nien"
                    onClick={() => { setNamXem(viXem?.nam === x.nam ? null : x.nam!); ghi("chart_interacted", { mo_dun: "nhantuong", kind: "luu_nien_nam", muc: String(i) }); }}
                    className={`min-h-[44px] rounded-full border px-3 text-sm tabular-nums transition motion-reduce:transition-none ${viXem?.nam === x.nam ? "border-gold bg-gold/15 text-fg" : "border-line/70 text-fg-muted hover:border-gold/60"}`}>
                    {t("bc.dai_nam_nut", { nam: String(x.nam), tuoi: String(x.tuoi) })}{i === 0 ? ` (${t("bc.dai_nam_nay")})` : ""}
                  </button>
                ))}
              </div>
              {viXem && (
                <div className="mt-2 rounded-lg border border-line/60 bg-bg/40 px-3 py-2 text-sm" data-testid="nam-luu-nien-chi-tiet" aria-live="polite">
                  <p className="leading-relaxed text-fg">{t("bc.dai_nam_o", { nam: String(viXem.nam), tuoi: String(viXem.tuoi), ten: viXem.ten, bo_vi: viXem.ten_bo_vi ?? "", ben: viXem.nhan_ben ?? "" })}</p>
                  {viXem.bai_ca && (
                    <>
                      <p className="mt-1 leading-relaxed text-fg-muted">{viXem.bai_ca.y}</p>
                      <p className="mt-1 text-fg-muted"><ChuHan>{`«${viXem.bai_ca.han}»`}</ChuHan></p>
                      <p className="mt-1 text-xs text-fg-faint">{viXem.bai_ca.sach} — {viXem.bai_ca.ten_bai}. {t("bc.bai_ca_ghi")}</p>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
          {bc.da_tinh.phuong_tay_bridges && (
            <div className="mt-4 rounded-xl border border-gold/35 bg-gold/[0.05] p-3.5 text-sm" data-testid="nt-phuong-tay-bridges">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-gold">
                  {t("bc.bridges_tieu_de")}
                </p>
                {bc.da_tinh.phuong_tay_bridges.trang_thai_dong_thuan && (
                  <span className="rounded-full border border-jade/40 bg-jade/10 px-2 py-0.5 text-[10px] font-medium text-jade">
                    {bc.da_tinh.phuong_tay_bridges.trang_thai_dong_thuan === "dong_thuan"
                      ? t("bc.bridges_dong_thuan")
                      : t("bc.bridges_bo_tro")}
                  </span>
                )}
              </div>
              <p className="mt-1 font-medium text-fg">
                {en
                  ? (bc.da_tinh.phuong_tay_bridges.ten_en || bc.da_tinh.phuong_tay_bridges.ten || bc.da_tinh.phuong_tay_bridges.hanh)
                  : (bc.da_tinh.phuong_tay_bridges.ten_vi || bc.da_tinh.phuong_tay_bridges.ten || bc.da_tinh.phuong_tay_bridges.hanh)}
              </p>
              {bc.da_tinh.phuong_tay_bridges.nghia_doi_thuong && (
                <p className="mt-1 leading-relaxed text-fg-muted">{bc.da_tinh.phuong_tay_bridges.nghia_doi_thuong}</p>
              )}
              {bc.da_tinh.phuong_tay_bridges.mat_tich_cuc && (
                <p className="mt-1 text-xs text-jade"><b className="font-medium">{t("bc.bridges_manh")}</b>{bc.da_tinh.phuong_tay_bridges.mat_tich_cuc}</p>
              )}
              {bc.da_tinh.phuong_tay_bridges.mat_tieu_cuc && (
                <p className="mt-0.5 text-xs text-fg-muted"><b className="font-medium text-gold">{t("bc.bridges_can_bang")}</b>{bc.da_tinh.phuong_tay_bridges.mat_tieu_cuc}</p>
              )}
              {bc.da_tinh.phuong_tay_bridges.dong_thuan_dong_tay && (
                <p className="mt-1.5 border-t border-line/50 pt-1.5 text-xs text-fg-muted">{bc.da_tinh.phuong_tay_bridges.dong_thuan_dong_tay}</p>
              )}
              {bc.da_tinh.phuong_tay_bridges.nguon && (
                <p className="mt-1 text-[11px] text-fg-faint">{bc.da_tinh.phuong_tay_bridges.nguon}</p>
              )}
            </div>
          )}
          {onMoCauHoiPhu && (soCauPhiAnhThieu ?? 0) > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/70 bg-bg/50 px-3.5 py-2.5 text-xs" data-testid="nt-goi-y-phi-anh">
              <span className="text-fg-muted">
                {t("bc.phi_anh_goi_y", { so: String(soCauPhiAnhThieu) })}
              </span>
              <Button type="button" size="sm" variant="outline" onClick={onMoCauHoiPhu} data-testid="nt-mo-popup-phi-anh">
                {t("bc.phi_anh_nut")}
              </Button>
            </div>
          )}
        </div>
      </div>
      <BaoCaoDoiSongView bc={bc} ten={en ? D("face") : ten} nhan={t("bc.nhan")}
        hanhDong={<Button variant="ghost" size="sm" onClick={() => window.print()}><Printer aria-hidden /> {t("bc.in")}</Button>}
        chanTrang={chanTrang} />
      {/* SX-C: câu sách tướng xưa gắn với đúng các nét đã chọn (engine chọn + đã nói giảm; web chỉ hiển thị). */}
      <div className="mt-8">
        <SachXuaGhi khoi={(bc as { sach_ghi?: KhoiSachGhi | null }).sach_ghi} moDun="nhantuong" tieuDe={t("bc.sach_ghi")} />
      </div>
    </div>
  );
}
