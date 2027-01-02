"use client";
// NHAP-BUOC cho ba bản Hàn, Hoa: dùng ĐÚNG màn nhập từng câu của bản Việt (NhapTungBuoc), chữ và thứ tự năm – tháng – ngày theo bản. Không hỏi
// tên, không lưu gì trên máy; dữ kiện đi cùng đường với form một trang.
import { PhuThem } from "@/components/ban/PhuThem";
import type { PropForm, VaoForm } from "@/components/ban/FormBan";
import { NhapTungBuoc } from "@/components/hoso/NhapTungBuoc";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import type { MaMon } from "@/lib/ban/kieu";
import { CHU_BUOC_BAN } from "@/lib/chu/nhap-buoc-ban";
import { maBienThe, nhomNhap } from "@/lib/thu-nghiem-nhap";

const hai = (n: number) => String(n).padStart(2, "0");

export function FormBanBuoc({ chu, rieng, nut, mon = [], khiGui, onForm }: PropForm & { onForm: (v: Partial<VaoForm>) => void }) {
  const { ma } = useNgonNgu();
  return (
    <PhuThem phu={chu.phuNoi}>
      {/* Khối mời của trang công cụ: bỏ lời mời và khung lồng khung, để câu hỏi đầu đứng ngay dưới tiêu đề trang và máy hẹp đủ chỗ cho lưới. */}
      <style>{"[data-testid=moi-ban]{padding:.875rem}.nb-loi{display:none}.nb-khung{border:0;padding:0;background:none;box-shadow:none}"}</style>
      <NhapTungBuoc macDinh={null} can="day_du" moDun={mon.length > 1 ? "trang_chu" : "cong_cu_ban"} bienThe={maBienThe(nhomNhap())} nutGui={nut} onXong={() => {}} chuBan={CHU_BUOC_BAN[ma] ?? CHU_BUOC_BAN.ko!}
        kieuBan={{
          mon: mon.map((k) => ({ ma: k.mon, ten: k.ten, nut: k.nut })), cauMon: chu.mon, lichAm: chu.lichAm, chinhGio: chu.chinhGio, dongY: chu.dongY, riengTu: { chu: chu.riengTu, href: rieng }, loiDoi: chu.lich.loi, loiNgay: chu.loiNgay, dangTinh: chu.dangTinh,
          khiGui: (v, m) => khiGui({ ngay_sinh: `${v.nam}-${hai(v.thang)}-${hai(v.ngay)}`, gio_sinh: v.gio, ...(v.khongRo ? { khong_ro_gio: true as const } : {}), gioi_tinh: v.gioi_tinh, noi_sinh: v.noi_sinh, ...(v.mui_gio ? { mui_gio: v.mui_gio } : {}), ten_noi: v.tenNoi, ...(chu.chinhGio && !v.khongRo ? { gio: v.chinh ? "noi_sinh" as const : "dong_ho" as const } : {}) }, m as MaMon | undefined),
        }}
        onFormDayDu={(d) => onForm({ y: String(d.nam ?? ""), m: String(d.thang ?? ""), d: String(d.ngay ?? ""), gt: d.gioi_tinh ?? "", lich: d.lich_nhap ?? "duong", ...(d.gio ? (d.do_tin_gio === "unknown" ? { h: "?" } : { h: String(Number(d.gio.slice(0, 2))), p: String(Number(d.gio.slice(3))) }) : {}) })} />
    </PhuThem>
  );
}
