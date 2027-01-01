"use client";
// UI-D2 — hỏi hoàn cảnh ở MÀN ĐẦU /tu-vi và /bat-tu: ba hàng nút chọn (tình trạng · con cái · công việc), bấm "Dùng cho bài
// đọc" mới lưu MỘT lần vào hồ sơ TRÊN MÁY (báo cáo tự đọc lại). Cùng luật HC-2: tự khai, không chọn sẵn, từ 16 tuổi, không gửi
// đo lường giá trị đã chọn. Đã khai điều nào đó, hoặc bấm "Để sau" (30 ngày), thì khối không hiện — sửa ở dòng đầu chương 1.
import { useEffect, useState } from "react";
import { UserRoundCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChonHoanCanh, type HoanCanh } from "@/components/hoso/ChonHoanCanh";
import { useChuBaoCao } from "@/components/luan-giai/chu-bao-cao";
import { ghi } from "@/lib/do-luong";
import { capNhatHoSo, khaiHoanCanh, useHoSo } from "@/lib/hoso";
import { dangDeSau, KHOA_DE_SAU, tuoiTron } from "@/lib/hoi-hoan-canh";
import { cn } from "@/lib/utils";

export function HoiHoanCanhNhanh({ moDun }: { moDun: string }) {
  const hoSo = useHoSo();
  const { c } = useChuBaoCao();
  const [chon, setChon] = useState<HoanCanh>({});
  const [mo, setMo] = useState(false);     // điện thoại: thu gọn một dòng mời, bấm mới bung ba hàng nút (không chiếm cả màn đầu)
  const [an, setAn] = useState(true);     // chỉ quyết sau khi đọc máy (không lệch hydrate)
  useEffect(() => {
    let moc: string | null = null;
    try { moc = window.localStorage.getItem(KHOA_DE_SAU); } catch { /* chế độ riêng tư */ }
    setAn(dangDeSau(moc, new Date()));
  }, []);
  if (!hoSo || an || Object.keys(khaiHoanCanh(hoSo)).length > 0) return null;
  const tuoi = tuoiTron(hoSo, new Date());
  if (tuoi < 16) return null;
  const soChon = Object.keys(chon).length;
  const deSau = () => {
    try { window.localStorage.setItem(KHOA_DE_SAU, new Date().toISOString()); } catch { /* bỏ qua */ }
    setAn(true);
    ghi("chart_interacted", { mo_dun: moDun, kind: "hoi_hoan_canh_de_sau" });
  };
  const luu = () => {
    if (!soChon) return;
    capNhatHoSo(chon as Parameters<typeof capNhatHoSo>[0]);
    ghi("chart_interacted", { mo_dun: moDun, kind: "hoi_hoan_canh_luu", so_muc: soChon });   // chỉ số mục, không giá trị
  };
  return (
    <section aria-labelledby="hoi-hoan-canh-td" className="rounded-2xl border border-gold/30 bg-gold/5 p-4 sm:p-5 print:hidden" data-testid="hoi-hoan-canh">
      <div className="flex items-start gap-2.5">
        <UserRoundCog className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
        <div className="min-w-0">
          <h2 id="hoi-hoan-canh-td" className="text-base font-semibold text-fg">{c("hhc.tieu_de")}</h2>
          <p className="mt-0.5 text-sm text-fg-muted">{c("hhc.dan")}</p>
        </div>
      </div>
      {!mo && (
        <div className="mt-3 flex flex-wrap items-center gap-2 sm:hidden">
          <Button size="sm" onClick={() => setMo(true)} aria-expanded={false} data-testid="hoi-hoan-canh-mo">{c("hhc.mo")}</Button>
          <Button size="sm" variant="ghost" onClick={deSau}>{c("hhc.de_sau")}</Button>
        </div>
      )}
      <div className={cn(!mo && "max-sm:hidden")}>
      <div className="mt-3"><ChonHoanCanh tuoi={tuoi} gia={chon} doi={setChon} /></div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={luu} disabled={!soChon} data-testid="hoi-hoan-canh-luu">{c("hhc.luu")}</Button>
        <Button size="sm" variant="ghost" onClick={deSau} data-testid="hoi-hoan-canh-de-sau">{c("hhc.de_sau")}</Button>
      </div>
      <p className="mt-2 text-xs text-fg-faint">{c("hhc.rieng_tu")}</p>
      </div>
    </section>
  );
}
