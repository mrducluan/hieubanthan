"use client";
// ND-6 — dải báo "đang xem bản nháp" trên mọi trang khi trình duyệt bật chế độ nháp từ nút "Xem trước" của CMS (layout chỉ
// hiện khi draft mode bật). Bài blog có dải riêng (BaiCms) → ẩn ở /blog/… để không lặp.
// CMS-10: trang đang nằm trong khung "xem trực tiếp" của CMS thì không hiện dải (CMS đã có thanh trạng thái), thay bằng bộ lắng nghe:
// CMS lưu nháp → làm mới trang tại chỗ; bấm một câu → báo CMS mở đúng ô; đang gõ ô nào → câu đó sáng lên.
import { Eye } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NgheCms = dynamic(() => import("@/components/cms/NgheCms"), { ssr: false });

export default function DaiXemNhapThan({ gocCms, nhap }: { gocCms: string | null; nhap: string[] }) {
  const duong = usePathname() || "/";
  const [trongKhung, setTrongKhung] = useState(false);
  useEffect(() => setTrongKhung(window.parent !== window), []);
  if (trongKhung && gocCms) return <NgheCms goc={gocCms} nhap={nhap.includes(duong)} />;
  if (duong.startsWith("/blog/") || !nhap.includes(duong)) return null;   // trang này không có trong phạm vi: đang hiện bản đã xuất bản
  return (
    <div role="status" data-testid="dai-xem-nhap"
      className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-gold/50 bg-gold/15 px-4 py-2 text-center text-sm backdrop-blur">
      <span className="inline-flex items-center gap-2"><Eye className="size-4" aria-hidden /> Đang xem <b>bản nháp</b> từ CMS — người đọc chưa thấy bản này.</span>
      <a href={`/api/cms/thoat-xem-truoc?duong=${encodeURIComponent(duong)}`} className="text-gold underline">Thoát xem trước</a>
    </div>
  );
}
