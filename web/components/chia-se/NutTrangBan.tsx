"use client";
// CS-BAN2 — nút chia sẻ TRANG của ba bản Hàn / Hoa (trang công cụ, bài kiến thức, trang ngày, Kỳ Môn). Nút rất nhẹ và dựng được ở máy chủ;
// hộp gửi, phần vẽ thẻ và chữ của chúng chỉ tải khi người đọc bấm.
import { useState } from "react";
import dynamic from "next/dynamic";
import { NutRuBan } from "@/components/chia-se/NutRuBan";

const Hop = dynamic(() => import("@/components/chia-se/HopTrangBan").then((m) => m.HopTrangBan), { ssr: false });

export function NutTrangBan({ nhan, mon, tieuDe, traLoi, duong, className = "" }: {
  nhan: string; /** Dòng nhỏ trên thẻ (tên môn / cụm). */ mon: string; tieuDe: string; /** Câu trả lời ngắn của trang (chữ công khai). */ traLoi: string;
  /** Đường dẫn gửi đi khi khác trang đang mở (trang ngày: kèm `?ngay=`). */ duong?: string; className?: string;
}) {
  const [lan, setLan] = useState(0);
  const [mo, setMo] = useState(false);
  return (
    <div className={className} data-nosnippet>
      <NutRuBan nhan={nhan} nho testId="chia-se-trang" onClick={() => { setMo(true); setLan((x) => x || 1); }} />
      {lan > 0 && <Hop mo={mo} onMoChange={setMo} nhan={nhan} mon={mon} tieuDe={tieuDe} traLoi={traLoi} duong={duong} />}
    </div>
  );
}
