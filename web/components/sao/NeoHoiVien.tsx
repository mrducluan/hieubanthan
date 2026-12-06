"use client";
// UX-TD — lời mời "Hội viên năm" cạnh chỗ mở khoá một báo cáo. Chỉ hiện khi máy chủ báo Hội viên ĐANG BÁN
// (/api/luan-giai/phi → `hoi_vien`, cùng điều kiện trang /hoi-vien hiện nút mua) → không bao giờ dẫn vào khung "Sắp có".
// Một dòng trung tính, số thật từ bảng giá; người đã là hội viên không thấy (báo cáo của họ không còn chương khoá).
import { Crown } from "lucide-react";
import Link from "@/components/khung/Lien";
import { ghi } from "@/lib/do-luong";
import { loiNeoHoiVien } from "@/lib/thanh-toan/hoi-vien";

export interface HoiVienBan { gia_vnd: number; sao_thang: number }

export function NeoHoiVien({ hv, sao, moDun, tu, className = "" }: {
  hv: HoiVienBan | null | undefined; sao: number; moDun: string; /** Nơi đặt lời mời (mã đo). */ tu: string; className?: string;
}) {
  if (!hv || !(hv.gia_vnd > 0)) return null;
  return (
    <p className={`flex items-start gap-1.5 text-xs leading-relaxed text-fg-muted ${className}`} data-testid="neo-hoi-vien">
      <Crown className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />
      <span>{loiNeoHoiVien(hv, sao)}{" "}
        <Link href="/hoi-vien" className="vung-cham whitespace-nowrap text-gold underline underline-offset-4"
          onClick={() => ghi("sao_cta_clicked", { tu, mo_dun: moDun, den: "hoi_vien" })}>Xem quyền lợi</Link>
      </span>
    </p>
  );
}
