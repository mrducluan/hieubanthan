"use client";
// NHAP-CHUNG cho form chủ cơ sở (Lịch 12 tháng, Mặt bằng, Bản đồ đội ngũ, Góp vốn): ngày sinh + giới tính của MỘT người, cùng ô với form lá số
// (Dương lịch / Âm lịch, gõ tự nhảy ô, hai nút Nữ / Nam). Là chính người dùng và máy đã có hồ sơ → một dòng "từ hồ sơ của bạn", khỏi nhập lại.
// KHÔNG bao giờ điền sẵn ngày sinh mẫu hay chọn sẵn giới tính: bấm lướt là ra kết quả của người khác.
import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { ChonGioiTinh, type GioiTinh } from "@/components/hoso/ChonGioiTinh";
import { ONgaySinh } from "@/components/hoso/ONgaySinh";
import { CHU_NGUOI } from "@/lib/chu/nguoi";
import { dinhNgay } from "@/lib/dinh-dang";
import { postJson } from "@/lib/goi-api";
import { ngaySinhIso, type HoSo } from "@/lib/hoso";
import { isoDuong, NGAY_TRONG, ngayDu, raDuong, tuIso, type NgayNhap } from "@/lib/ngay-nhap";

export interface Nguoi { ns: NgayNhap; gt: GioiTinh }
export const NGUOI_TRONG: Nguoi = { ns: NGAY_TRONG, gt: "" };
export const tuHoSo = (h: HoSo): Nguoi => ({ ns: tuIso(ngaySinhIso(h)), gt: h.gioi_tinh === "nam" || h.gioi_tinh === "nu" ? h.gioi_tinh : "" });
export const laHoSo = (v: Nguoi, h: HoSo | null | undefined) => Boolean(h && isoDuong(v.ns) === ngaySinhIso(h));

const chuNguoi = (en?: boolean) => CHU_NGUOI[en ? "en" : "vi"];

/** Thiếu gì thì trả câu báo, đủ thì null. `ai` = "của bạn", "của người thứ 2"… */
export function thieuNguoi(v: Nguoi, ai: string, en = false): string | null {
  if (!ngayDu(v.ns)) return chuNguoi(en).thieuNgay(ai);
  return v.gt ? null : chuNguoi(en).thieuGioiTinh(ai);
}
/** Ngày dương để gửi đi tính; ngày âm hỏi engine lúc bấm nút. Ngày âm không có thật → ném câu báo của engine. */
export async function ngayGui(v: Nguoi): Promise<{ ngay: number; thang: number; nam: number; iso: string }> {
  const iso = await raDuong(v.ns, postJson), [nam, thang, ngay] = iso.split("-").map(Number) as [number, number, number];
  return { ngay, thang, nam, iso };
}

/** Người dùng chính: lấy từ hồ sơ trên máy một lần, chỉ khi ô còn trống. */
export function useNguoiChinh(h: HoSo | null | undefined) {
  const [v, setV] = useState<Nguoi>(NGUOI_TRONG);
  useEffect(() => { if (h) setV((c) => (c.ns.ngay || c.ns.thang || c.ns.nam ? c : tuHoSo(h))); }, [h]);
  return [v, setV] as const;
}

export function ONguoi({ id, nhan, v, doi, hoSo, en }: {
  id: string; nhan: string; v: Nguoi; doi: (v: Nguoi) => void; /** Chỉ truyền khi ô này là chính người dùng. */ hoSo?: HoSo | null; en?: boolean;
}) {
  const [sua, setSua] = useState(false), u = chuNguoi(en);
  if (hoSo && v.gt && !sua && laHoSo(v, hoSo)) return (
    <div className="flex items-center gap-2.5 rounded-xl border border-gold/40 bg-gold/10 px-3 py-2" data-testid={`${id}-tu-ho-so`}>
      <UserRound className="size-5 shrink-0 text-gold" aria-hidden />
      <p className="min-w-0 flex-1 text-sm text-fg"><span className="block text-xs text-fg-muted">{nhan}</span>
        {en ? dinhNgay(ngaySinhIso(hoSo), "en-us") : `${hoSo.ngay}/${hoSo.thang}/${hoSo.nam}`} · {u.gt[v.gt]} <span className="whitespace-nowrap text-xs text-fg-muted">({u.tuHoSo})</span></p>
      <button type="button" onClick={() => setSua(true)} className="min-h-10 shrink-0 px-2 text-sm text-gold underline underline-offset-4">{u.doi}</button>
    </div>
  );
  return (
    <div className="grid items-end gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))" }}>
      <ONgaySinh id={id} nhan={nhan} gia={v.ns} doi={(ns) => doi({ ...v, ns })} lopNhan="text-sm text-fg-muted" lopO="px-1" tenO={u.tenO} goiY={u.goiY} chuLich={u.lich} chuLoaiLich={u.loaiLich} chuNhuan={u.nhuan} />
      <ChonGioiTinh id={`${id}-gt`} gia={v.gt} doi={(gt) => doi({ ...v, gt })} lopNhan="text-sm text-fg-muted" nhan={u.gioiTinh} chu={u.gt} />
    </div>
  );
}
