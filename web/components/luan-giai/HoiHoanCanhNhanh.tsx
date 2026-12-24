"use client";
// UI-D2 — hỏi hoàn cảnh ở MÀN ĐẦU /tu-vi và /bat-tu: ba hàng nút chọn (tình trạng · con cái · công việc), bấm "Dùng cho bài
// đọc" mới lưu MỘT lần vào hồ sơ TRÊN MÁY (báo cáo tự đọc lại). Cùng luật HC-2: tự khai, không chọn sẵn, từ 16 tuổi, không gửi
// đo lường giá trị đã chọn. Đã khai điều nào đó, hoặc bấm "Để sau" (30 ngày), thì khối không hiện — sửa ở dòng đầu chương 1.
import { useEffect, useState } from "react";
import { UserRoundCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import { useChuBaoCao } from "@/components/luan-giai/chu-bao-cao";
import { ghi } from "@/lib/do-luong";
import { capNhatHoSo, khaiHoanCanh, useHoSo } from "@/lib/hoso";
import { dangDeSau, KHOA_DE_SAU, luaChonTheoTuoi, tuoiTron, type TruongKhai } from "@/lib/hoi-hoan-canh";
import { cn } from "@/lib/utils";

const NHAN_TRUONG: Record<TruongKhai, string> = { tinh_trang: "hs.tinh_trang", con_cai: "hs.con_cai", cong_viec: "hs.cong_viec" };
const NHAN: Record<string, string> = {
  doc_than: "hs.doc_than", hen_ho: "hs.hen_ho", ket_hon: "hs.ket_hon", ly_hon: "hs.ly_hon", goa: "hs.goa",
  chua_co: "hs.chua_co_con", con_nho: "hs.con_nho", con_lon: "hs.con_lon",
  di_hoc: "hs.di_hoc", lam_cong: "hs.lam_cong", kinh_doanh: "hs.kinh_doanh", tim_viec: "hs.tim_viec", nghi_huu: "hs.nghi_huu",
};
const TRUONG: TruongKhai[] = ["tinh_trang", "con_cai", "cong_viec"];

export function HoiHoanCanhNhanh({ moDun }: { moDun: string }) {
  const hoSo = useHoSo();
  const { c: g } = useChuGiaoDien();
  const { c } = useChuBaoCao();
  const [chon, setChon] = useState<Partial<Record<TruongKhai, string>>>({});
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
      <div className="mt-3 space-y-2.5">
        {TRUONG.map((t) => (
          <div key={t} role="group" aria-label={g(NHAN_TRUONG[t])} className="flex flex-wrap items-center gap-1.5">
            <span className="w-full text-xs text-fg-faint sm:w-36">{g(NHAN_TRUONG[t])}</span>
            {luaChonTheoTuoi(t, tuoi).map((v) => (
              <button key={v} type="button" aria-pressed={chon[t] === v} data-gia-tri={v}
                onClick={() => setChon((s) => { const n = { ...s }; if (n[t] === v) delete n[t]; else n[t] = v; return n; })}
                className={cn("vung-cham min-h-9 rounded-full border px-3 text-sm transition-colors",
                  chon[t] === v ? "border-gold bg-gold/15 text-fg" : "border-line text-fg-muted hover:text-fg")}>
                {g(NHAN[v] ?? v)}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={luu} disabled={!soChon} data-testid="hoi-hoan-canh-luu">{c("hhc.luu")}</Button>
        <Button size="sm" variant="ghost" onClick={deSau} data-testid="hoi-hoan-canh-de-sau">{c("hhc.de_sau")}</Button>
      </div>
      <p className="mt-2 text-xs text-fg-faint">{c("hhc.rieng_tu")}</p>
      </div>
    </section>
  );
}
