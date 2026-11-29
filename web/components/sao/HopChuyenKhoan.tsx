"use client";
// NAP-QR — hộp chuyển khoản dùng chung cho đơn KHÔNG phải nạp Sao (hội viên năm, Lì xì Tết, hỏi chuyên gia): mở ngay trên
// trang đang mua, không sang trang Pay2S. Mã VietQR do máy chủ dựng; tiền về được ghi nhận như mọi đơn (nội dung "HBT…").
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { ChuyenKhoanQr } from "@/components/sao/ChuyenKhoanQr";
import type { ThongTinChuyenKhoan } from "@/lib/thanh-toan/vietqr";

export function HopChuyenKhoan({ ck, dong, xong, nguon, tieuDe }: {
  ck: ThongTinChuyenKhoan | null;
  /** Người mua đóng hộp (đơn vẫn chờ — chuyển rồi thì vẫn được ghi nhận). */
  dong: () => void;
  /** Tiền đã về. */
  xong: () => void;
  nguon: string;
  tieuDe: string;
}) {
  if (!ck) return null;
  return (
    <Sheet open onOpenChange={(o) => { if (!o) dong(); }}>
      <SheetContent title={tieuDe} className="sm:max-w-2xl" data-testid="hop-chuyen-khoan" data-loai={ck.loai}>
        <ChuyenKhoanQr ck={ck} xong={xong} nguon={nguon} />
      </SheetContent>
    </Sheet>
  );
}
