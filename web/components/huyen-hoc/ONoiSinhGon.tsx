"use client";
// Ô nơi sinh gọn dùng chung (bản đồ sao, Cố vấn): tỉnh Việt Nam / sinh ở nước ngoài (thành phố gợi ý) / tỉnh hai miền
// trước 1975 hỏi phía nào vĩ tuyến 17. Chỉ chọn mã — engine đổi giờ, lịch âm theo nơi sinh (web không tự tính).
import { ChonNuocThanhPho } from "@/components/hoso/ChonNuocThanhPho";
import { D } from "@/components/khung/cau";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { useDanhSachTinh } from "@/lib/dia-ly";
import { NUOC_NGOAI } from "@/lib/hoso";

export interface NoiSinhChon { tinh: string; ngoai: string; vung: "" | "north" | "south" }

export const NOI_TRONG: NoiSinhChon = { tinh: "", ngoai: "", vung: "" };

export function maNoiSinh(n: NoiSinhChon): string | null {
  if (n.tinh === NUOC_NGOAI) return n.ngoai && !n.ngoai.includes("/") ? n.ngoai : null;
  return n.tinh || null;
}

export function ONoiSinhGon({ id, nhan, giaTri, doi, en, lopO = "h-10", lopNhan = "block text-xs font-medium text-fg-muted" }: {
  id: string; nhan: string; giaTri: NoiSinhChon; doi: (n: NoiSinhChon) => void; en: boolean;
  /** Lớp chiều cao ô chọn (form khác dùng ô cao hơn để thẳng hàng). */
  lopO?: string;
  lopNhan?: string;
}) {
  const { ban } = useNgonNgu();
  const { tinh, loi, thuLai } = useDanhSachTinh();
  // Bản Anh: phần lớn người đọc sinh ngoài Việt Nam → mở sẵn ô gõ thành phố, không bắt chọn trong danh sách tỉnh trước.
  const tinhHien = giaTri.tinh || (en ? NUOC_NGOAI : "");
  const tinhChon = tinh?.find((t) => t.ma === giaTri.tinh);
  const chonTinh = (
    <select
      id={`${id}-tinh`}
      data-testid={`${id}-chon-noi`}
      value={tinhHien}
      aria-label={ban ? D("Born in Vietnam") : undefined}
      onChange={(e) => doi({ ...NOI_TRONG, tinh: e.target.value })}
      disabled={!tinh && !loi}
      className={`${lopO} w-full rounded-xl border border-line bg-bg/70 px-3 text-sm text-fg`}
    >
      <option value="">{tinh ? (en ? D("Not given") : "Chọn nơi sinh") : (en ? D("Loading…") : "Đang tải…")}</option>
      <option value={NUOC_NGOAI}>{en ? D("Outside Vietnam (any city)") : "Sinh ở nước ngoài"}</option>
      {en ? (tinh && <optgroup label={D("Born in Vietnam")}>{tinh.map((t) => <option key={t.ma} value={t.ma}>{t.ten}</option>)}</optgroup>)
        : tinh?.map((t) => <option key={t.ma} value={t.ma}>{t.ten}</option>)}
    </select>
  );
  return (
    <div className="space-y-2">
      {ban ? <p className={lopNhan}>{nhan}</p> : <label htmlFor={`${id}-tinh`} className={lopNhan}>{nhan}</label>}
      {!ban && chonTinh}
      {loi && (
        <button type="button" onClick={thuLai} className="text-xs font-medium text-[rgb(var(--chuy-chu))] underline">
          {loi} {en ? D("Retry") : "Thử lại"}
        </button>
      )}
      {tinhHien === NUOC_NGOAI && (
        <ChonNuocThanhPho id={id} giaTri={giaTri.ngoai} doi={(ma) => doi({ ...giaTri, tinh: NUOC_NGOAI, ngoai: ma })} />
      )}
      {ban && (      /* BA-10: người đọc Hàn / Hoa hầu hết sinh ngoài Việt Nam → ô gõ thành phố trước, tỉnh Việt Nam gập lại */
        <details className="text-xs text-fg-muted">
          <summary className="min-h-6 cursor-pointer py-1">{D("Born in Vietnam")}</summary>
          <div className="mt-1">{chonTinh}</div>
        </details>
      )}
      {tinhChon && tinhChon.vung === null && (
        <select
          aria-label={en ? D("North or South of the 17th parallel?") : "Nơi sinh thuộc phía nào của vĩ tuyến 17"}
          value={giaTri.vung}
          onChange={(e) => doi({ ...giaTri, vung: e.target.value as NoiSinhChon["vung"] })}
          className={`${lopO} w-full rounded-xl border border-line bg-bg/70 px-3 text-sm text-fg`}
        >
          <option value="">{en ? D("North or South of 17th parallel?") : "Phía Bắc hay Nam vĩ tuyến 17?"}</option>
          <option value="north">{en ? D("North") : "Phía Bắc"}</option>
          <option value="south">{en ? D("South") : "Phía Nam"}</option>
        </select>
      )}
    </div>
  );
}
