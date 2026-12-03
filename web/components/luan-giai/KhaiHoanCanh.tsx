"use client";
// HC-2 mục 5 — dòng đầu chương 1 (miễn phí) của Luận giải toàn bộ Tử vi / Bát tự: cho người đọc thấy bài đã chỉnh theo
// điều họ tự khai (tình trạng hôn nhân · con cái · công việc), hoặc mời khai nếu chưa. Chỉ đọc hồ sơ TRÊN MÁY; không gửi
// gì đi (lưu hồ sơ xong, báo cáo tự đọc lại vì lá số gửi kèm điều khai — khoá trừ Sao không tính điều khai, nên không trừ lại).
import { useState } from "react";
import { UserRoundCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import { useChuBaoCao } from "@/components/luan-giai/chu-bao-cao";
import { khaiHoanCanh, useHoSo, type HoSo } from "@/lib/hoso";

const NHAN: Record<string, string> = {
  doc_than: "hs.doc_than", hen_ho: "hs.hen_ho", ket_hon: "hs.ket_hon", ly_hon: "hs.ly_hon", goa: "hs.goa", tung_ket_hon: "hs.tung_ket_hon", co_doi: "hs.co_doi",
  chua_co: "hs.chua_co_con", con_nho: "hs.con_nho", con_lon: "hs.con_lon",
  di_hoc: "hs.di_hoc", lam_cong: "hs.lam_cong", kinh_doanh: "hs.kinh_doanh", tim_viec: "hs.tim_viec", nghi_huu: "hs.nghi_huu",
};

/** Tuổi tròn theo đồng hồ máy — chỉ để quyết hiện dòng mời (engine vẫn tự xét TUOI-16 khi chọn lời). */
export function duTuoiKhai(h: Pick<HoSo, "ngay" | "thang" | "nam">, nay = new Date()): boolean {
  const tuoi = nay.getFullYear() - h.nam - ((nay.getMonth() + 1 < h.thang || (nay.getMonth() + 1 === h.thang && nay.getDate() < h.ngay)) ? 1 : 0);
  return tuoi >= 16;
}

export function KhaiHoanCanh() {
  const hoSo = useHoSo();
  const { c: g } = useChuGiaoDien();
  const { c } = useChuBaoCao();
  const [mo, setMo] = useState(false);
  if (!hoSo || !duTuoiKhai(hoSo)) return null;
  const khai = Object.values(khaiHoanCanh(hoSo)).map((v) => g(NHAN[v] ?? v));
  return (
    <div className="mt-4 flex flex-col items-start gap-3 rounded-2xl border border-line/70 bg-surface/30 p-4 sm:flex-row sm:items-center print:hidden"
      data-testid="khai-hoan-canh">
      <UserRoundCog className="size-5 shrink-0 text-gold" aria-hidden />
      <p className="flex-1 text-sm leading-relaxed text-fg-muted">
        {khai.length ? <>{c("khai_da")} <b className="text-fg">{khai.join(" · ")}</b>.</> : c("khai_moi")}
      </p>
      <Button size="sm" variant="secondary" onClick={() => setMo(true)} data-testid="khai-hoan-canh-nut">
        {khai.length ? c("khai_sua") : c("khai_nut")}
      </Button>
      <Sheet open={mo} onOpenChange={setMo}>
        <SheetContent title={c("khai_tieu_de")} description={g("hs.tinh_trang_ghi_chu")}>
          <NhapHoSo macDinh={hoSo} can="day_du" nutGui={g("xin.luu_xem")} onXong={() => setMo(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
