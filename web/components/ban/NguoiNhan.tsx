"use client";
// BA-12 — người mở link thẻ kết quả của bạn bè (`?tu=tm.<mã>`) ở ba bản 한국어 · 繁體 · 简体 rơi thẳng vào trang công cụ: một dòng nói rõ vì sao
// mình ở đây và làm gì tiếp. Đọc địa chỉ sau khi trang chạy xong mã, HTML máy chủ không đổi (cache dùng chung).
import { useEffect, useState, type MouseEvent } from "react";

export function NguoiNhan({ loi, nut }: { loi: string; nut: string }) {
  const [hien, setHien] = useState(false);
  useEffect(() => { setHien(/^tm\./.test(new URLSearchParams(window.location.search).get("tu") ?? "")); }, []);
  if (!hien) return null;
  const toi = (e: MouseEvent<HTMLButtonElement>) => {
    const f = e.currentTarget.closest("header")?.parentElement?.nextElementSibling;       // công cụ luôn đứng ngay sau đầu trang (DauTrang)
    f?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-jade/40 bg-jade/10 px-4 py-3" data-testid="nguoi-nhan-the">
      <p className="min-w-0 flex-1 leading-relaxed">{loi}</p>
      <button type="button" onClick={toi} className="min-h-11 rounded-full bg-jade px-4 font-medium text-bg">{nut}</button>
    </div>
  );
}
