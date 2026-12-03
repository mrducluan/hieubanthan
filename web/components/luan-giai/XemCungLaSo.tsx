"use client";
// TL-2 — lối ra từ chương Luận giải Tử vi về đúng cung trên lá số (khối "Trợ lực & nhịp kích hoạt 5 năm" nằm trong chi
// tiết cung). Trên trang /tu-vi: phát sự kiện `hbt:xem-cung` để trang chọn cung và cuộn tới (không tải lại). Ở nơi khác
// (bài đã lưu…) không ai nhận → mở /tu-vi?cung=… (lá số dựng lại từ hồ sơ trên máy).
// Chương → cung: chiều ngược của `tuvi_ban_do.CHUONG_CUNG` (engine); chương nói về nhiều cung (gia đình) không có nút.
import { MapPin } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { useTen } from "@/components/khung/TenHien";
import { useChuBaoCao } from "./chu-bao-cao";

export const CUNG_CUA_CHUONG: Readonly<Record<string, { ma: string; ten: string }>> = {
  tong_quan: { ma: "menh", ten: "Mệnh" },
  su_nghiep: { ma: "quan_loc", ten: "Quan Lộc" },
  tien_bac: { ma: "tai_bach", ten: "Tài Bạch" },
  tinh_cam: { ma: "phu_the", ten: "Phu Thê" },
  suc_khoe: { ma: "tat_ach", ten: "Tật Ách" },
  nha_cua: { ma: "dien_trach", ten: "Điền Trạch" },
  quan_he: { ma: "thien_di", ten: "Thiên Di" },
};

export interface XemCungDetail { ma: string; daXuLy?: boolean }

export function XemCungLaSo({ chuong }: { chuong: string }) {
  const { c: chu } = useChuBaoCao();
  const ten = useTen();
  const o = CUNG_CUA_CHUONG[chuong];
  if (!o) return null;
  const bam = () => {
    ghi("cross_cta_clicked", { tu: "lg_chuong", den: "tro_luc_cung", chuong, cung: o.ma });
    const detail: XemCungDetail = { ma: o.ma };
    window.dispatchEvent(new CustomEvent("hbt:xem-cung", { detail }));
    if (!detail.daXuLy) window.location.href = `/tu-vi?cung=${o.ma}#chi-tiet-cung`;
  };
  return (
    <button type="button" onClick={bam} data-testid="lg-xem-cung"
      className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-4 text-sm text-fg-muted transition-colors hover:border-gold/50 hover:text-fg print:hidden">
      <MapPin className="size-4 text-gold" aria-hidden />
      {chu("xem_cung_la_so", { cung: ten("cung", o.ten) })}
    </button>
  );
}
