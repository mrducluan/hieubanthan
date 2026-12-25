"use client";
// Nút Xuất bản mặc định của Payload + sửa một chỗ dễ nhầm ở ngăn "Lịch xuất bản": Payload chọn sẵn "Ẩn tài liệu" khi bài không có
// thay đổi chưa lưu, kể cả bài nháp CHƯA TỪNG xuất bản → người viết đặt giờ rồi Lưu là hẹn ẨN bài. Bài chưa xuất bản thì chọn sẵn
// "Xuất bản" (không khoá lựa chọn kia). Câu "bài lên lúc nào" nằm ở custom.scss (.schedule-publish).
import { PublishButton, useDocumentInfo, useModal } from "@payloadcms/ui";
import { useEffect, useState } from "react";

export function NutXuatBan() {
  const { id, hasPublishedDoc } = useDocumentInfo();
  const { isModalOpen } = useModal();
  const mo = id != null && isModalOpen(`schedule-publish-${id}`);
  useEffect(() => {
    if (!mo || hasPublishedDoc) return;
    let lan = 0;
    const h = setInterval(() => {
      const o = document.querySelector<HTMLInputElement>(".schedule-publish input[type=radio]");   // ô đầu = "Xuất bản"
      if (o && !o.checked) o.click();
      if (o || ++lan > 40) clearInterval(h);
    }, 50);
    return () => clearInterval(h);
  }, [mo, hasPublishedDoc]);
  // CMS-10: màn sửa trang báo số thay đổi chưa lên web → nói ngay trên nút.
  const [so, setSo] = useState(0);
  useEffect(() => {
    const nghe = (e: Event) => setSo(Number((e as CustomEvent<number>).detail) || 0);
    window.addEventListener("hbt:so-thay-doi", nghe);
    return () => window.removeEventListener("hbt:so-thay-doi", nghe);
  }, []);
  return <PublishButton label={so ? `Xuất bản ${so} thay đổi` : undefined} />;
}
