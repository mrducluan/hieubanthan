"use client";
// LG-ĐS — hộp đóng khung trong Luận giải Tử vi đời sống (docs/LUAN-GIAI-DOI-SONG.md mục 2.3). Màu theo loại
// (app/globals.css `.hop-nb`): Điều quan trọng (vàng) · Điểm mạnh (lục) · Nên để ý (hổ phách, KHÔNG đỏ) · Lời khuyên
// (tím) · Thời điểm (lam). "Vì sao nói vậy" mở căn cứ (thuật ngữ, sao, cung) — lời chính không chứa thuật ngữ.
import { ketCau } from "@/components/khung/cau";
import { createContext, useContext, useEffect, useId, useState } from "react";
import { useChuChung } from "@/components/cms/ChuChung";
import { CalendarClock, ChevronDown, Eye, Lightbulb, Sprout, Star, type LucideIcon } from "lucide-react";
import { NutLich } from "@/components/khung/NutLich";
import { useDuong } from "@/components/khung/NgonNgu";
import { ngayMayIso } from "@/lib/ba-la";
import { KiemChung } from "@/components/huyen-hoc/KiemChung";
import { doanCoThuatNgu, type ThuatNgu } from "@/components/hoi/ThuatNgu";
import type { BangTyLe } from "@/lib/ty-le-kiem-chung";
import { cn } from "@/lib/utils";
import { useChuBaoCao } from "./chu-bao-cao";
import { useCheDoDoc } from "./CheDoDoc";
import { TEN_CHI_PHI, type CanCuSach, type HangLop, type Hop, type LoaiHop, type SachHop } from "./kieu";
import { CauHan, ChuHan } from "@/components/huyen-hoc/CauHan";

/** Nhãn bản Việt (giữ để nơi khác dùng); hiển thị đọc theo ngôn ngữ qua `useChuBaoCao` (khoá loai.<loại>). */
export const LOAI_HOP: Record<LoaiHop, { nhan: string; Icon: LucideIcon }> = {
  cot_loi: { nhan: "Điều quan trọng", Icon: Star },
  diem_manh: { nhan: "Điểm mạnh", Icon: Sprout },
  luu_y: { nhan: "Nên để ý", Icon: Eye },
  loi_khuyen: { nhan: "Lời khuyên", Icon: Lightbulb },
  thoi_diem: { nhan: "Thời điểm", Icon: CalendarClock },
};

/** Bảng tỉ lệ "thấy đúng" của cả bài (một lời gọi, xem lib/ty-le-kiem-chung) + phái ghi kèm phiếu + loại phiếu
 *  (mặc định "doi_song"; "Xem lá số 2 người" dùng "hai_nguoi" — migration 0021). */
export const KiemChungBai = createContext<{ tyLe: BangTyLe; phai: string; tat?: boolean; loai?: "doi_song" | "hai_nguoi" }>(
  { tyLe: {}, phai: "nam_phai_viet" });

/** Nút "Vì sao nói vậy" + danh sách căn cứ thu gọn — dùng cho hộp và cho chương. */
/** "2026-10-10" → "10/10/2026" (chuỗi khác dạng ISO giữ nguyên). */
export function ngayDuong(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${Number(m[3])}/${Number(m[2])}/${m[1]}` : iso;
}

export function ViSao({ canCu, thuatNgu, nho = false, sach, canCuSach, cauHan }: {
  canCu?: string[]; thuatNgu?: ThuatNgu[]; nho?: boolean; sach?: SachHop[]; canCuSach?: CanCuSach[];
  cauHan?: { han: string; am?: string | null; sach?: string | null }[];
}) {
  const [cheDo] = useCheDoDoc();
  const [mo, setMo] = useState(false);
  useEffect(() => {
    setMo(cheDo === "co_dien");
  }, [cheDo]);
  const id = useId();
  const c = useChuChung();
  if (!canCu?.length && !sach?.length && !canCuSach?.length && !cauHan?.length) return null;
  const ngan = [...new Set((canCuSach ?? []).map((x) => x.nguon_ngan))];
  return (
    <div className="mt-2" data-testid="vi-sao">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button type="button" aria-expanded={mo} aria-controls={id} onClick={() => setMo((v) => !v)}
          className={cn("inline-flex items-center gap-1 rounded-full text-fg-muted underline-offset-4 hover:text-fg hover:underline",
            nho ? "text-xs" : "text-sm")}>
          {c("doc.vi_sao")} <ChevronDown className={cn("size-3.5 transition-transform", mo && "rotate-180")} aria-hidden />
        </button>
        {!mo && ngan.length > 0 && (
          <button type="button" onClick={() => setMo(true)}
            className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-gold/10 px-2 py-0.5 text-[11px] font-medium text-gold transition-colors hover:bg-gold/15"
            data-testid="vi-sao-chip-sach">
            {c("doc.theo_sach", { ten: ngan.join(" · ") })}
          </button>
        )}
      </div>
      <div id={id} hidden={!mo} className="mt-1.5 space-y-2 border-l-2 border-line pl-3 text-xs leading-relaxed text-fg-faint print:block"
        data-testid="can-cu">
        {canCu?.length ? doanCoThuatNgu(canCu.join("\n\n"), thuatNgu) : null}
        {cauHan?.map((x) => <CauHan key={`${x.han}|${x.sach ?? ""}`} han={x.han} am={x.am} sach={x.sach} ngoac />)}
        {canCuSach?.map((x) => (
          <div key={`${x.nguon}|${x.ten}`} className="rounded-xl border border-gold/30 bg-surface-2/70 px-3 py-2 text-fg-muted" data-testid="can-cu-sach">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-semibold text-gold">{x.nguon}</span>
              {x.trang && <span className="rounded-full border border-gold/35 bg-gold/10 px-2 py-0.5 text-[10px] font-medium text-gold">{x.trang}</span>}
            </div>
            <p className="mt-1 font-semibold text-fg">{x.ten}</p>
            <p className="mt-0.5 text-fg">{ketCau(x.su_kien)}</p>
            {x.loi && <div className="mt-1 leading-relaxed">{doanCoThuatNgu(x.loi, thuatNgu)}</div>}
            <p className="mt-1 text-[10px] text-fg-faint">{c("doc.tom_y_bbt")}</p>
          </div>
        ))}
        {sach?.map((x) => <CauSach key={x.han ?? x.loi} x={x} />)}
      </div>
    </div>
  );
}

/** SX-D: một câu sách xưa đi kèm hộp — nguồn · nguyên văn (âm Hán Việt chỉ nhóm A) · lời đã nói giảm · việc · chỗ sách
 *  nói khác lời của hộp · câu kết (nhóm C / sức khoẻ). Chữ thường, không màu đỏ. */
function CauSach({ x }: { x: SachHop }) {
  const { c: chu } = useChuBaoCao();
  return (
    <div className="mt-2 border-t border-line/60 pt-2 text-fg-muted" data-testid="hop-sach" data-nhom={x.nhom}>
      <p className="font-semibold text-fg-faint">{chu("sach_xua")} · {x.sach}</p>
      {x.han && <p className="mt-0.5"><ChuHan>«{x.han}»</ChuHan>{x.am ? ` (${x.am})` : ""}</p>}
      <p className="mt-0.5">{x.loi}</p>
      {x.viec && <p className="mt-0.5"><b className="font-semibold">{chu("thu")}</b> {x.viec}</p>}
      {x.khac && <p className="mt-1" data-testid="hop-sach-khac"><b className="font-semibold">{chu("sach_khac")}</b> {x.khac}</p>}
      {x.cau_ket && <p className="mt-0.5 italic">{x.cau_ket}</p>}
    </div>
  );
}

export function HopNoiBat({ hop, thuatNgu, className }: { hop: Hop; thuatNgu?: ThuatNgu[]; className?: string }) {
  const { tyLe, phai, tat, loai = "doi_song" } = useContext(KiemChungBai);
  const { c: chu, nhanMuc, ngay } = useChuBaoCao();
  const loaiHop = LOAI_HOP[hop.loai] ? hop.loai : "cot_loi";
  const { Icon } = LOAI_HOP[loaiHop];
  const nhan = hop.nhan ?? chu(`loai.${loaiHop}`);
  const idTieuDe = useId();
  const duong = useDuong();
  const khoang = hop.tu && hop.den ? chu("ngay_duong", { tu: ngay(hop.tu), den: ngay(hop.den) })
    : typeof hop.tu_tuoi === "number" && typeof hop.den_tuoi === "number" ? hop.tu_tuoi === hop.den_tuoi ? chu("tuoi_mot", { tuoi: String(hop.tu_tuoi) }) : chu("tuoi_khoang", { tu: String(hop.tu_tuoi), den: String(hop.den_tuoi) })
    // CY-1 / SK-1: hộp "Năm nên chú ý … hơn" — hàng dưới nêu các năm (lời nhắc chủ động, không có chip mức)
    : hop.cac_nam?.length ? chu("nam_ds", { ds: hop.cac_nam.join(" · ") }) : null;
  const sac = hop.loai === "cot_loi"
    ? (hop.loai_goc === "diem_manh" || hop.muc === "thuan" ? "tot"
      : hop.loai_goc === "luu_y" || hop.muc === "can_chu_dong" ? "chuy"
      : hop.loai_goc === "loi_khuyen" ? "soi" : undefined)
    : undefined;
  return (
    <section role="note" aria-labelledby={idTieuDe} data-loai={hop.loai} data-muc={hop.muc || undefined} data-sac={sac} data-ma-mau={hop.ma_mau || undefined} data-testid="hop-noi-bat"
      data-chu-y={hop.chu_y?.join(" ") || undefined}
      className={cn("hop-nb flex flex-col rounded-2xl p-4", className)}>
      {/* Mức của hộp thời điểm đứng cùng hàng nhãn, góc phải — lướt qua lưới 12 tháng / dòng giai đoạn là thấy ngay
          tháng nào thuận, tháng nào cần lưu ý, không phải đọc hết hộp. Hàng dưới chỉ còn khoảng ngày / tuổi. */}
      <div className="flex items-start justify-between gap-2">
        <p className="hop-nhan flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-wider">
          <Icon className="hop-icon size-3.5" aria-hidden /> {nhan}
        </p>
        {hop.loai === "thoi_diem" && hop.muc && (
          <span data-muc={hop.muc} data-testid="hop-muc"
            className="chip-muc -mt-0.5 shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.7rem] font-semibold">{nhanMuc[hop.muc]}</span>
        )}
      </div>
      <h4 id={idTieuDe} className="mt-1 font-sans text-[1.02rem] font-semibold leading-snug text-fg">
        {hop.tieu_de}
        {hop.veto && <span className="ml-2 align-middle rounded-full border border-moon/50 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-moon" data-testid="hop-veto">{chu("xu_ly_truoc")}</span>}
      </h4>
      {/* Trục 1: thân chỉ là ý thêm + việc nên làm (engine bỏ phần đã có ở tiêu đề) — có thể rỗng. */}
      {hop.noi_dung && <p className={cn("mt-1.5 text-[0.95rem] leading-relaxed", hop.lop?.length ? "font-medium text-fg" : "text-fg-muted")}
        data-testid={hop.lop?.length ? "hop-tom-lai" : undefined}>{hop.noi_dung}</p>}
      {hop.huong_xu_ly && !hop.noi_dung.includes(hop.huong_xu_ly) && (
        <p className="mt-1.5 text-[0.95rem] leading-relaxed text-fg"><b className="hop-nhan font-semibold">{chu("nen")}</b>{/：$/.test(chu("nen")) ? "" : " "}{hop.huong_xu_ly}</p>
      )}
      {hop.y_bo_sung?.noi_dung && (
        // TV-YBS: ý bổ sung gộp vào hộp (cùng nội dung) — một câu thêm sắc thái + một việc, chữ nhỏ hơn lời chính.
        <div className="mt-2 border-l-2 border-line/70 pl-3 text-sm leading-relaxed text-fg-muted" data-testid="hop-y-bo-sung">
          <p>{hop.y_bo_sung.noi_dung}</p>
          {hop.y_bo_sung.viec && <p className="mt-1"><b className="hop-nhan font-semibold">{chu("thu")}</b> {hop.y_bo_sung.viec}</p>}
        </div>
      )}
      {hop.lop && hop.lop.length > 0 && <CacLop lop={hop.lop} moSan={hop.lop_mo} />}
      {hop.an_toan && hop.an_toan.length > 1 && (
        <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm text-fg-muted" data-testid="hop-an-toan">{hop.an_toan.slice(1).map((x) => <li key={x}>{x}</li>)}</ul>
      )}
      {hop.viec && hop.viec.length > 0 && (
        <ul className="mt-2 space-y-1 text-sm" data-testid="hop-viec">
          {hop.viec.map((v) => (
            <li key={v.lam} className="flex gap-2">
              <span className="chip-chi-phi h-fit shrink-0 whitespace-nowrap rounded-full border border-line px-2 text-[0.7rem] font-semibold uppercase tracking-wide text-fg-faint" data-chi-phi={v.chi_phi}>{chu(`chi_phi.${v.chi_phi}`) || TEN_CHI_PHI[v.chi_phi]}</span>
              <span className="text-fg-muted">{v.lam}</span>
            </li>
          ))}
        </ul>
      )}
      {hop.loai === "thoi_diem" && khoang && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-fg-faint" data-testid="hop-thoi-gian">
          <CalendarClock className="size-3.5 shrink-0" aria-hidden /> {khoang}
        </p>
      )}
      {/* LICH: chỉ hộp nhịp của Tarot (`loai_nhip`) có khoảng ngày thật và chưa tới — đang ở trong khoảng thì không cần nhắc. */}
      {hop.loai_nhip && hop.tu && hop.den && hop.tu > ngayMayIso() && (
        <NutLich className="mt-2" moDun="tarot" duong={duong("/tarot")}
          moc={[{ ma: `${hop.ma_mau ?? "tarot"}-${hop.tu}`, tu: hop.tu, den: hop.den, ten: `Tarot · ${hop.tieu_de}`, loi: hop.noi_dung }]} />
      )}
      <ViSao canCu={hop.can_cu} thuatNgu={thuatNgu} nho sach={hop.sach} />
      {hop.ma_mau && !tat && (
        <div className="mt-auto pt-3">
          <KiemChung loai={loai} mau={hop.ma_mau} phai={hop.phai ?? phai} tyLe={tyLe[hop.ma_mau]}
            tyLeEngine={{ ty_le_dung: hop.ty_le_dung, so_phieu: hop.so_phieu }}
            theoDoi={hop.loai === "luu_y" || hop.loai === "loi_khuyen" || hop.loai_goc === "luu_y" ? hop.tieu_de : undefined} />
        </div>
      )}
    </section>
  );
}

/** TG-V2: các cách xem của một tháng, mỗi cách một hàng — nhãn nhỏ (chấm màu theo nghiêng thuận / nhắc chậm, không
 *  đỏ) trên, lời dưới. Xếp dọc ở mọi cỡ màn hình để chữ không bị ép hẹp trên điện thoại. */
function CacLop({ lop, moSan = false }: { lop: HangLop[]; moSan?: boolean }) {
  // EN-2 (ND-8): mỗi tháng ~6 cách xem → mặc định gập (câu "Tóm lại" + việc nên làm đã đủ để lướt 12 tháng); in thì mở.
  const [mo, setMo] = useState(moSan);
  const id = useId();
  const { c: chu } = useChuBaoCao();
  return (
    <div className="mt-2">
      <button type="button" aria-expanded={mo} aria-controls={id} onClick={() => setMo((v) => !v)} data-testid="hop-lop-mo"
        className="inline-flex min-h-9 items-center gap-1 rounded-full text-sm text-fg-muted underline-offset-4 hover:text-fg hover:underline print:hidden">
        {mo ? chu("thu_gon") : chu("xem_tung_cach", { so: String(lop.length) })} <ChevronDown className={cn("size-3.5 transition-transform", mo && "rotate-180")} aria-hidden />
      </button>
      <div id={id} hidden={!mo} className="print:block">
        <CacLopDs lop={lop} />
      </div>
    </div>
  );
}

function CacLopDs({ lop }: { lop: HangLop[] }) {
  const { nhanMuc } = useChuBaoCao();
  return (
    <dl className="mt-1 divide-y divide-line/60 border-t border-line/60" data-testid="hop-lop">
      {lop.map((r) => {
        const nghieng = r.muc ?? (r.loai === "thuan" ? "thuan" : r.loai === "luu_y" ? "can_chu_dong" : null);
        return (
          <div key={r.ma} className="py-2.5" data-lop={r.ma}>
            <dt className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] font-semibold uppercase tracking-wider text-fg-faint">
              <span className="cham-muc inline-block size-2 shrink-0 rounded-full" data-muc={nghieng ?? "can_bang"} aria-hidden />
              <span>{r.nhan}</span>
              {r.tieu && <span className="font-medium normal-case tracking-normal text-fg-muted">· {r.tieu}</span>}
              {r.muc && <span data-muc={r.muc} className="chip-muc rounded-full px-1.5 py-0 text-[0.65rem] normal-case tracking-normal">{nhanMuc[r.muc]}</span>}
            </dt>
            {r.loi && <dd className="mt-1 text-sm leading-relaxed text-fg-muted">{r.loi}</dd>}
          </div>
        );
      })}
    </dl>
  );
}
