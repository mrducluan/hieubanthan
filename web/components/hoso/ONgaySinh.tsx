"use client";
// NHAP-CHUNG — ô ngày sinh dùng chung cho MỌI form (lá số của mình, người thân, hai người, cả nhà, bản đồ sao, Cố vấn): nút chọn ghi rõ
// "Dương lịch / Âm lịch" + ba ô Ngày · Tháng · Năm gõ được. Gõ đủ ô này tự nhảy sang ô sau; dán cả "24/10/1988" cũng hiểu.
// Chỉ hiển thị và kiểm định dạng (lib/ngay-nhap.ts); đổi âm → dương do engine, lúc bấm nút xem.
import { useRef, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { chiSo, duO, tachNgay, type Lich, type NgayNhap, type PhanNgay } from "@/lib/ngay-nhap";
import { cn } from "@/lib/utils";

const PHAN: PhanNgay[] = ["ngay", "thang", "nam"];
export interface ChuNgay { ngay: string; thang: string; nam: string }
const CHU: ChuNgay = { ngay: "Ngày", thang: "Tháng", nam: "Năm" };

/** Nút chọn lịch, chữ đầy đủ. `rong` = hai nửa bằng nhau, hết bề ngang (màn nhập từng câu). */
export function ChonLich({ lich, doi, chu = { duong: "Dương lịch", am: "Âm lịch" }, nhan = "Loại lịch", rong, testId }: {
  lich: Lich; doi: (l: Lich) => void; chu?: Record<Lich, string>; nhan?: string; rong?: boolean; testId?: string;
}) {
  return (
    <div role="radiogroup" aria-label={nhan} className={cn("flex shrink-0 rounded-full border border-line p-0.5", rong ? "text-sm" : "text-xs")}>
      {(["duong", "am"] as const).map((l) => (
        <button key={l} type="button" role="radio" aria-checked={lich === l} onClick={() => doi(l)} data-testid={testId ? `${testId}-${l}` : undefined}
          className={cn("vung-cham rounded-full px-2 font-medium transition-all", rong ? "min-h-10 flex-1" : "py-1.5", lich === l ? "btn-primary-v2" : "text-fg-muted hover:text-fg")}>{chu[l]}</button>
      ))}
    </div>
  );
}

/** Ba ô gõ. `onDu` chạy khi ô cuối vừa gõ đủ hoặc bấm Enter; `onVao` khi con trỏ vào một ô. */
export function BaONgay({ gia, doi, nhan = CHU, goiY = CHU, id, namTruoc, thuTu: thuTuRieng, tuDien, dang, onVao, onDu, lopO, loi }: {
  gia: Pick<NgayNhap, PhanNgay>; doi: (v: Pick<NgayNhap, PhanNgay>, phan: PhanNgay) => void;
  /** Tên từng ô cho trình đọc màn hình. */ nhan?: ChuNgay; goiY?: ChuNgay; id?: string; /** Hàn, Hoa: năm trước. */ namTruoc?: boolean; /** Thứ tự ô khác nữa (Mỹ: tháng trước). */ thuTu?: PhanNgay[];
  /** Ngày sinh của chính người dùng: cho trình duyệt điền sẵn (chỉ dương lịch). */ tuDien?: { ten: string; bat: boolean };
  /** Ô đang chọn ở bảng chạm bên dưới. */ dang?: PhanNgay; onVao?: (p: PhanNgay) => void; onDu?: () => void; lopO?: string; /** id câu báo lỗi. */ loi?: string;
}) {
  const o = useRef<Partial<Record<PhanNgay, HTMLInputElement | null>>>({});
  const thuTu = thuTuRieng ?? (namTruoc ? [...PHAN].reverse() : PHAN);
  const go = (p: PhanNgay, tho: string) => {
    const ca = tachNgay(tho, thuTu[0] === "thang");
    if (ca) { const c = thuTu[2]!; doi(ca, c); o.current[c]?.focus(); return; }
    const v = chiSo(tho, p === "nam" ? 4 : 2);
    doi({ ngay: gia.ngay, thang: gia.thang, nam: gia.nam, [p]: v }, p);
    const sau = thuTu[thuTu.indexOf(p) + 1];
    if (sau && v.length > gia[p].length && duO(p, v)) o.current[sau]?.focus();
  };
  return (
    <div className={cn("grid gap-2", thuTu[0] === "nam" ? "grid-cols-[1.35fr_1fr_1fr]" : "grid-cols-[1fr_1fr_1.35fr]")}>
      {thuTu.map((p) => (
        <Input key={p} ref={(e) => { o.current[p] = e; }} id={id ? `${id}-${p}` : undefined} aria-label={nhan[p]} placeholder={goiY[p]} value={gia[p]} inputMode="numeric" enterKeyHint={p === thuTu[2] ? "done" : "next"}
          {...(tuDien ? { name: `${tuDien.ten}-${p}`, autoComplete: tuDien.bat ? { ngay: "bday-day", thang: "bday-month", nam: "bday-year" }[p] : "off" } : { autoComplete: "off" })}
          aria-invalid={loi ? true : undefined} aria-describedby={loi}
          onFocus={(e) => { e.target.select(); onVao?.(p); }} onChange={(e) => go(p, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onDu) { e.preventDefault(); onDu(); }
            else if (e.key === "Backspace" && !gia[p]) { const tr = thuTu[thuTu.indexOf(p) - 1]; if (tr) { e.preventDefault(); o.current[tr]?.focus(); } }
          }}
          className={cn("px-2 text-center tabular-nums", lopO, dang === p && "border-gold bg-gold/10")} />
      ))}
    </div>
  );
}

/** Cả khối: nhãn + chọn lịch + ba ô + tháng nhuận. */
export function ONgaySinh({ id, nhan, gia, doi, tenO, goiY, chuLich, chuLoaiLich, chuNhuan = "Tháng nhuận", lopNhan = "text-sm font-medium text-fg-muted", lopO, testId, testLich, namTruoc, tuDien, children }: {
  id: string; nhan: ReactNode; gia: NgayNhap; doi: (v: NgayNhap) => void; tenO?: ChuNgay; goiY?: ChuNgay;
  chuLich?: Record<Lich, string>; chuLoaiLich?: string; chuNhuan?: ReactNode; lopNhan?: string; lopO?: string; testId?: string; testLich?: string;
  namTruoc?: boolean; tuDien?: string; /** Ghi chú dưới ô. */ children?: ReactNode;
}) {
  return (
    <fieldset className="min-w-0 space-y-2" data-testid={testId}>
      <div className="flex items-center justify-between gap-2">
        <legend className={cn("min-w-0", lopNhan)}>{nhan}</legend>
        <ChonLich lich={gia.lich} doi={(lich) => doi({ ...gia, lich, nhuan: false })} chu={chuLich} nhan={chuLoaiLich} testId={testLich} />
      </div>
      <BaONgay id={id} gia={gia} doi={(v) => doi({ ...gia, ...v })} nhan={tenO} goiY={goiY} lopO={lopO} namTruoc={namTruoc} tuDien={tuDien ? { ten: tuDien, bat: gia.lich === "duong" } : undefined} />
      {gia.lich === "am" && (
        <label className="flex items-center gap-2 text-sm text-fg-muted">
          <input type="checkbox" checked={gia.nhuan} onChange={(e) => doi({ ...gia, nhuan: e.target.checked })} className="size-4 accent-[rgb(var(--gold))]" /> {chuNhuan}
        </label>
      )}
      {children}
    </fieldset>
  );
}
