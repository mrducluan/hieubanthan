"use client";
import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { ChuNhan } from "@/components/cms/ChuNhan";
import { LoiDan, TraLoiNhanhDau, useChu, useDauCms } from "@/components/cms/DauCms";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { ALT_HINH_MANG, HinhDauMang } from "@/components/huyen-hoc/HinhDauMang";
import type { KieuMang } from "@/components/minh-hoa/TrangTri";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import type { HoSo } from "@/lib/hoso";
import { cn } from "@/lib/utils";
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";

// Khung chung cho các mảng Huyền học: tiêu đề + hỏi thêm dữ liệu đúng lúc (BirthSheet).
// ND-2: H1, lời dẫn, khối "phía trên" có thể do CMS phủ (DauCms bọc ở page.tsx); trống → chữ truyền vào.
// Bố cục: cột chữ rộng tối đa 42rem (dòng nhỏ, H1, lời dẫn, "Trả lời nhanh" thẳng một mép phải); từ lg VÀ khi
// khung chứa ≥ 54rem thì thêm cột phải là hình trang trí của mảng (`hinh`). Xét theo khung chứa (container query) vì thanh bên
// trái mở / thu gọn làm cột nội dung rộng hẹp khác nhau trên cùng một màn hình. Cột hình là `auto` (giữ đúng bề rộng hình), chữ
// chỉ lấy phần còn lại (≥ 34rem) → hình không đè chữ. Cửa: e2e/cong-bo-cuc.spec.ts "cửa hình đầu trang".
export function DauMang({ Icon, ten, mo_ta, hinh, gon = false, gonKhiNhapBuoc = false, children }: { Icon: LucideIcon; ten: string; mo_ta: string; /** Đã có kết quả của người xem: điện thoại thu đầu trang (H1 nhỏ, ẩn lời dẫn + Trả lời nhanh) để kết quả lên ngay màn đầu. */ gon?: boolean; /** NHAP-BUOC: người thuộc nhóm nhập từng câu (điện thoại) thấy đầu trang gọn ngay từ lần vẽ đầu để câu hỏi đầu nằm trong màn đầu. */ gonKhiNhapBuoc?: boolean; /** Hình trang trí cột phải (khi đủ chỗ). */ hinh?: KieuMang; children?: ReactNode }) {
  const d = useDauCms(), c = useChu(), { ngonNgu: nn } = useNgonNgu();
  const nb = gonKhiNhapBuoc && nn === "vi", an = nb && "nb-an";
  return (
    <>
    {/* Nhóm nhập từng câu (lib/thu-nghiem-nhap.ts gắn data-nhap trước khi vẽ) thấy đầu trang gọn. Để ở đây, không ở globals.css: bảng CSS chung của mọi trang đã hết ngân sách. */}
    {nb && <style>{"[data-nhap=buoc] .nb-an{display:none}[data-nhap=buoc] .nb-h1{font-size:1.5rem;line-height:2rem}"}</style>}
    <div className={cn("[container-type:inline-size]", gon ? "mb-4 sm:mb-8" : "mb-8", "lg:mb-10")}>
    <header data-gon={gon ? "1" : undefined} className="lg:[@container_(min-width:54rem)]:grid lg:[@container_(min-width:54rem)]:grid-cols-[minmax(0,42rem)_auto] lg:[@container_(min-width:54rem)]:items-center lg:[@container_(min-width:54rem)]:gap-x-12">
      <div className="max-w-2xl">
        <div className={cn("flex items-center gap-3", an)}>
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold shadow-[0_0_24px_-8px_rgb(var(--gold)/0.6)]"><Icon className="size-5" aria-hidden /></span>
          <p className="eyebrow">{c("dau.nhan_tren") || (nn === "en" ? "Chinese metaphysics" : "Huyền học")}</p>
        </div>
        <h1 className={cn(gon ? "mt-3 text-2xl leading-snug sm:mt-5 sm:text-5xl sm:leading-[1.1]" : "mt-5 text-4xl leading-[1.12] sm:text-5xl sm:leading-[1.1]", nb && "nb-h1")}>{d.h1 ? <ChuNhan chu={d.h1} /> : ten}</h1>
        <LoiDan macDinh={mo_ta} className={cn("mt-4 leading-relaxed text-fg-muted", gon && "max-sm:hidden", an)} />
        <TraLoiNhanhDau className={cn("mt-5", gon && "max-sm:hidden", an)} />
        {an ? <div className={an}>{children}</div> : children}
      </div>
      {hinh && <div className="hidden lg:[@container_(min-width:54rem)]:block lg:[@container_(min-width:54rem)]:justify-self-end"><HinhDauMang kieu={hinh} alt={ALT_HINH_MANG[hinh][nn === "en" ? "en" : "vi"]} className="w-[clamp(17rem,calc(100cqw-45rem),22rem)]" /></div>}
    </header>
    </div>
    {d.khoiTren && <div className="mb-8">{d.khoiTren}</div>}
    </>
  );
}

export function XinThemDuLieu({ hoSo, ly_do, can = "day_du", nut: nutVao }: { hoSo: HoSo | null; ly_do: string; can?: "day_du" | "gioi_tinh"; nut?: string }) {
  const [mo, setMo] = useState(false);
  const { c } = useChuGiaoDien();
  const nut = nutVao ?? c("xin.nut");
  return (
    <div className="glass flex flex-col items-start gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
      <Clock className="size-6 shrink-0 text-moon" aria-hidden />
      <p className="flex-1 text-sm text-fg-muted">{ly_do}</p>
      <Button variant="secondary" onClick={() => setMo(true)}>{hoSo ? nut : c("xin.tao")}</Button>
      <Sheet open={mo} onOpenChange={setMo}>
        <SheetContent title={hoSo ? c("xin.bo_sung") : c("xin.tao")} description={c("xin.mo_ta")}>
          <NhapHoSo macDinh={hoSo} can={can} nutGui={c("xin.luu_xem")} onXong={() => setMo(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
