"use client";
// "Bạn đang băn khoăn mảng nào?" — hàng lối tắt ngay dưới lời chân dung (/bat-tu): mỗi mảng hay hỏi một nút kèm chấm
// MỨC engine đã chấm; bấm là mở đúng chương của bài luận. Một nguồn với bài luận (`cua.tom.mang`, đã qua SAO-2) —
// web không chấm, không tự đặt danh sách mảng (bài của trẻ dưới 16 tuổi tự thiếu mảng người lớn). Chưa có `tom` → ẩn.
import { ChevronRight, LockKeyhole } from "lucide-react";
import { cuonToiLuanGiai, useCuaLuanGiai } from "@/lib/cta-sao";
import { ghi } from "@/lib/do-luong";

export function MangBanKhoan({ moDun, tieuDe }: { moDun: "tuvi" | "battu"; tieuDe: string }) {
  const cua = useCuaLuanGiai();
  const mang = cua?.moDun === moDun ? cua.tom?.mang ?? [] : [];
  if (!cua || mang.length < 2) return null;
  const mo = (ma: string, chuong: string) => {
    ghi("chart_interacted", { mo_dun: moDun, kind: "mang_ban_khoan", muc: ma });
    if (!cua.daTai) { history.replaceState(null, "", `#lg-${chuong}`); cua.doc(); requestAnimationFrame(() => cuonToiLuanGiai()); }
    else window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: moDun, ma: chuong } }));
  };
  return (
    <div className="min-w-0 max-w-full border-t border-line/50 pt-3" data-testid="mang-ban-khoan" data-che-noi>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-fg-faint">{tieuDe}</p>
      {/* Điện thoại: một hàng vuốt ngang (không đẩy bài xuống); từ sm: xuống dòng tự nhiên. */}
      <ul className="mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden">
        {mang.map((m) => (
          <li key={m.ma} className="shrink-0">
            <button type="button" onClick={() => mo(m.ma, m.chuong)} data-ma={m.ma} data-muc={m.muc}
              aria-label={`${m.ten}: ${m.nhan_muc}`}
              className="flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-line/70 bg-surface/40 pl-3 pr-2.5 text-sm text-fg transition-colors hover:border-gold/60">
              <span data-muc={m.muc} className="cham-muc size-2 shrink-0 rounded-full" aria-hidden />
              {m.ten}
              {m.khoa ? <LockKeyhole className="size-3.5 text-gold" aria-hidden /> : <ChevronRight className="size-4 text-fg-faint" aria-hidden />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
