"use client";
// CHANG-5b: báo cáo tuần dựng TRÊN MÁY người duyệt từ các dòng trang đã đọc (chỉ mã + số) — không đẩy lên repo công khai,
// không cần khoá service role ở GitHub (thay workflow của PR #383).
import { baoCaoTuanMd, type DongBaoCao } from "@/lib/kb-cua-ma";

export function TaiBaoCaoTuan({ dong }: { dong: DongBaoCao[] }) {
  function tai() {
    const ngay = new Date().toISOString().slice(0, 10);
    const url = URL.createObjectURL(new Blob([baoCaoTuanMd(dong, ngay)], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `hop-can-xem-lai-${ngay}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <button type="button" onClick={tai} data-testid="qt-tai-bao-cao-tuan"
      className="rounded-full border border-gold/50 px-3 py-1 text-sm text-gold hover:bg-gold/10">
      Tải báo cáo tuần ({dong.length} hộp)
    </button>
  );
}
