"use client";
// SAT-BAN — đọc "Sát với bạn lúc này" từ engine cho hồ sơ TRÊN MÁY. Khối trên trang và khung hỏi đáp dùng chung một lượt gọi (nhớ
// trong bộ nhớ trang, không ghi xuống đâu). Lỗi mạng / engine cũ → null, khối và câu gợi ý tự ẩn.
import { useEffect, useState } from "react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { postJson } from "@/lib/goi-api";
import { khaiHoanCanh, laSoTuHoSo, ngaySinhIso, useHoSo } from "@/lib/hoso";
import type { MaKeHoach } from "@/lib/ke-hoach";

export type ViecSatBan = {
  ma: MaKeHoach; ten: string; vi_sao: string; loi: string; nen_lui: string[]; viec_lam: string[]; ranh_gioi: string;
  tot: { thang: string; dau: string[]; nhip: string; loi: string; ngay: { ngay: string; am: string }[] }[];
};
export type DuLieuSatBan = { ma: string; ten: string; dung: string; co: boolean };
export type SatBan = {
  viec: ViecSatBan[]; cau_hoi: { luan: string[]; gieo: string[] }; du_lieu: DuLieuSatBan[];
  so_cach: number; tong_cach: number; da_khai: boolean;
};

/** Mảng nào nhận nhóm câu nào: lá số trả lời câu "của tôi năm nay", gieo quẻ / rút bài trả lời một việc đang phân vân. */
const MANG_HOI: Record<string, "luan" | "gieo"> = { tuvi: "luan", battu: "luan", thanso: "luan", kinhdich: "gieo", tarot: "gieo" };

const nho = new Map<string, Promise<SatBan | null>>();

/** `bat` = false → không gọi. Chỉ bản Việt. */
export function useSatBan(bat: boolean): SatBan | null | undefined {
  const hoSo = useHoSo();
  const { ngonNgu, ban } = useNgonNgu();
  const laSo = laSoTuHoSo(hoSo);
  const khoa = bat && hoSo && ngonNgu === "vi" && !ban
    ? JSON.stringify({ ngay_sinh: ngaySinhIso(hoSo), ...(hoSo.gioi_tinh ? { gioi_tinh: hoSo.gioi_tinh } : {}), ...(laSo ? { la_so: laSo } : {}),
      co_ten: Boolean(hoSo.ho_ten), ...khaiHoanCanh(hoSo) })
    : null;
  const [kq, setKq] = useState<{ khoa: string; d: SatBan | null } | null>(null);
  useEffect(() => {
    if (!khoa) return;
    let huy = false;
    const p = nho.get(khoa) ?? postJson<SatBan>("/api/sat-ban", JSON.parse(khoa)).catch(() => { nho.delete(khoa); return null; });
    nho.set(khoa, p);
    void p.then((d) => { if (!huy) setKq({ khoa, d: d?.viec ? d : null }); });
    return () => { huy = true; };
  }, [khoa]);
  if (!khoa) return null;
  return kq?.khoa === khoa ? kq.d : undefined;          // undefined = đang tải
}

/** Câu hỏi hợp hoàn cảnh cho khung hỏi đáp của một mảng — chỉ gọi engine khi người dùng đã khai điều gì đó. */
export function useCauHoiSatBan(moDun: string, bat: boolean): string[] {
  const loai = MANG_HOI[moDun];
  const hoSo = useHoSo();
  const d = useSatBan(Boolean(bat && loai) && Object.keys(khaiHoanCanh(hoSo)).length > 0);
  return (loai && d?.cau_hoi[loai]) || [];
}
