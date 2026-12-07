"use client";
// Lời mời mở khoá ở cuối khối "Gương soi" (/tu-vi) và "Trục bây giờ" (/bat-tu) — MỘT nguồn với chính bài luận:
// số chương, số Sao, câu hỏi chương khoá trả lời đều lấy từ bản xem trước của báo cáo (`cua.tom`, đã qua SAO-2),
// nút mở gọi đúng hàm mở của báo cáo; Hội viên năm chỉ hiện khi máy chủ báo đang bán (NeoHoiVien).
import type { ReactNode } from "react";
import { ChevronRight, LockKeyhole, Sparkles } from "lucide-react";
import { NeoHoiVien } from "@/components/sao/NeoHoiVien";
import { useChuBaoCao } from "@/components/luan-giai/chu-bao-cao";
import { Button } from "@/components/ui/button";
import { cuonToiLuanGiai, useCuaLuanGiai } from "@/lib/cta-sao";
import { ghi } from "@/lib/do-luong";
import { giaVnd } from "@/lib/loi-sao";
import { chonCauHoi } from "@/lib/tom-dau";

export function MoiMoKhoaGuong({ moDun, loi, tu, testid }: { moDun: "tuvi" | "battu"; loi: ReactNode; tu: string; testid: string }) {
  const cua = useCuaLuanGiai();
  const { c } = useChuBaoCao();
  const tom = cua?.moDun === moDun ? cua.tom : null;
  if (!cua || !tom || !(tom.so_khoa > 0) || !(tom.sao > 0)) return null;
  const cauHoi = chonCauHoi(tom.cau_hoi, 4, tom.cau_mau);
  const docChuong = (ma: string) => {
    if (!cua.daTai) { history.replaceState(null, "", `#lg-${ma}`); cua.doc(); requestAnimationFrame(() => cuonToiLuanGiai()); }
    else window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: moDun, ma } }));
  };
  return (
    <div className="space-y-3 rounded-xl border border-gold/40 bg-gold/[0.07] p-3.5" data-testid={testid} data-che-noi>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-fg-muted">{loi}</p>
        {/* Nút một dòng cỡ thường (trước size lg + flex-wrap: điện thoại vỡ 3 dòng, icon đứng riêng một dòng); giá ≈ ₫ ở dòng nhỏ dưới. */}
        <div className="flex shrink-0 flex-col items-stretch gap-1 sm:items-end">
          <Button data-testid={`${testid}-nut`} className="nut-sang w-full whitespace-nowrap sm:w-auto"
            onClick={() => { ghi("sao_cta_clicked", { tu, mo_dun: moDun, so_chuong: tom.so_khoa }); cua.mo(); }}>
            <Sparkles aria-hidden /> {c("td.mo", { so: String(tom.so_khoa), sao: String(tom.sao) })}
          </Button>
          <span className="text-center text-xs text-fg-faint sm:text-right">≈ {giaVnd(tom.sao)}</span>
        </div>
      </div>
      {cauHoi.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2" data-testid={`${testid}-cau`}>
          {cauHoi.map((q) => (
            <li key={`${q.chuong}.${q.ma}`}>
              <button type="button"
                onClick={() => { ghi("sao_cta_clicked", { tu: `${tu}_cau`, mo_dun: moDun, cau: q.ma }); docChuong(q.chuong); }}
                className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-line/60 bg-bg/35 px-3 py-2 text-left text-sm text-fg transition-colors hover:border-gold/50">
                <LockKeyhole className="size-3.5 shrink-0 text-fg-faint" aria-hidden /><span className="flex-1">{q.cau}</span><ChevronRight className="size-4 shrink-0 text-fg-faint" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <NeoHoiVien hv={cua.hoiVien} sao={tom.sao} moDun={moDun} tu={`${tu}_hoi_vien`} />
    </div>
  );
}
