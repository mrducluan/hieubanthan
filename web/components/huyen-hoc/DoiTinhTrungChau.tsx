"use client";
// Tử Vi Trung Châu phái — Thẻ "8 Cặp Sao Đôi (Đối tinh tầm ngẫu) & Giáp cung" trên /tu-vi.
// Web CHỈ vẽ dữ liệu từ POST /api/tuvi/doi-tinh-tam-ngau; không tự tính sao đôi trên trình duyệt.
import { useEffect, useState } from "react";
import type { ChartInputVao } from "@/app/api/tuvi/schema";
import { useChuTuVi } from "@/components/huyen-hoc/chu-tu-vi";
import { BaoLoi } from "@/components/khung/BaoLoi";
import { usePost } from "@/lib/goi-api";
import { cn } from "@/lib/utils";

interface MucCapDoi {
  ma: string;
  nhom: string;
  ten_cap: string;
  trang_thai: "du_cap_truc_tiep" | "du_cap_giap_cung" | "du_cap_nho_ta_cung" | "don_tinh_le_bong" | "vang_mat";
  du_cap: boolean;
  mo_khoa_nho_ta_cung: boolean;
  giap_cung: boolean;
  sao_hien_dien: string[];
  vi_tri_hoi: string[];
  nhan_xet: string;
}

interface KetQuaDoiTinh {
  cung_xet: string;
  cung_ma: string;
  chi_cung_xet: string;
  chinh_tinh_chu_dao: string[];
  so_cap_truc_tiep: number;
  so_cap_giap_cung: number;
  so_cap_co_ta_cung: number;
  so_don_tinh: number;
  bach_quan_trieu_cung: boolean;
  loi_khuyen_doi_song: string;
  cung_ta_cung_an_tinh: { cung_vcd: string; chi_vcd: string; muon_tu_cung: string; chi_doi: string; chinh_tinh_muon: string[] }[];
  doi_tinh_8_cap: MucCapDoi[];
  ket_luan: string;
  nguon: string;
}

const CUNG_NHANH: [string, string, string][] = [
  ["Mệnh", "Life", "menh"], ["Tài Bạch", "Wealth", "tai_bach"], ["Quan Lộc", "Career", "quan_loc"],
  ["Phu Thê", "Spouse", "phu_the"], ["Điền Trạch", "Property", "dien_trach"], ["Phúc Đức", "Mental", "phuc_duc"],
];

export function DoiTinhTrungChau({
  laSo,
  cungMacDinh = "Mệnh",
}: {
  laSo: ChartInputVao;
  cungMacDinh?: string;
}) {
  const { en } = useChuTuVi();
  const [cung, setCung] = useState(cungMacDinh);

  useEffect(() => {
    if (cungMacDinh) setCung(cungMacDinh);
  }, [cungMacDinh]);

  const { data, loi, thuLai } = usePost<KetQuaDoiTinh>("/api/tuvi/doi-tinh-tam-ngau", { la_so: laSo, cung });

  return (
    <div className="space-y-3 text-sm" data-testid="doi-tinh-trung-chau">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={en ? "Select palace" : "Chọn cung xem sao đôi"}>
        {CUNG_NHANH.map(([vi, enTen, slug]) => {
          const active = data ? data.cung_ma === slug : cung === vi;
          return (
            <button
              key={vi}
              type="button"
              aria-pressed={active}
              onClick={() => setCung(vi)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs transition-colors",
                active ? "border-gold bg-gold/15 font-medium text-fg" : "border-line text-fg-muted hover:text-fg",
              )}>
              {en ? enTen : vi}
            </button>
          );
        })}
      </div>

      {!data && !loi && <div className="h-24 animate-pulse rounded-xl bg-surface/60" aria-busy="true" />}
      {loi && <BaoLoi loi={loi} thuLai={thuLai} />}

      {data && (
        <div className="space-y-3">
          <div className="rounded-xl border border-gold/30 bg-gold/10 px-3.5 py-2.5 text-fg">
            <p className="font-medium leading-relaxed">{data.loi_khuyen_doi_song}</p>
            <p className="mt-1 text-xs text-fg-muted">{data.ket_luan}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg border border-line/70 bg-surface/50 p-2.5">
              <p className="text-[11px] text-fg-faint">{en ? "Matched pairs" : "Cặp đủ đôi"}</p>
              <p className="mt-0.5 font-serif text-lg text-gold">{data.so_cap_co_ta_cung}/8</p>
            </div>
            <div className="rounded-lg border border-line/70 bg-surface/50 p-2.5">
              <p className="text-[11px] text-fg-faint">{en ? "Flanking (±1)" : "Giáp cung (±1)"}</p>
              <p className="mt-0.5 font-serif text-lg text-jade">{data.so_cap_giap_cung}</p>
            </div>
            <div className="rounded-lg border border-line/70 bg-surface/50 p-2.5">
              <p className="text-[11px] text-fg-faint">{en ? "Singletons" : "Đơn tinh lẻ"}</p>
              <p className="mt-0.5 font-serif text-lg text-moon">{data.so_don_tinh}</p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {data.doi_tinh_8_cap.map((cap) => {
              const nhanTT =
                cap.trang_thai === "du_cap_truc_tiep" ? (en ? "Direct pair" : "Đủ đôi trực tiếp") :
                cap.trang_thai === "du_cap_giap_cung" ? (en ? "Flanking pair" : "Giáp cung (±1)") :
                cap.trang_thai === "du_cap_nho_ta_cung" ? (en ? "Unlocked via borrowing" : "Mở khóa Tá cung") :
                cap.trang_thai === "don_tinh_le_bong" ? (en ? "Singleton" : "Đơn tinh lẻ") :
                (en ? "Absent" : "Vắng mặt");
              const mauTT =
                cap.du_cap ? "border-jade/40 bg-jade/10 text-jade" :
                cap.trang_thai === "don_tinh_le_bong" ? "border-moon/40 bg-moon/10 text-moon" :
                "border-line text-fg-faint";
              return (
                <div key={cap.ma} className="rounded-lg border border-line/70 bg-bg/40 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-fg">{cap.ten_cap}</span>
                    <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium", mauTT)}>{nhanTT}</span>
                  </div>
                  {cap.vi_tri_hoi.length > 0 && (
                    <p className="mt-1 font-mono text-[11px] text-fg-faint">{cap.vi_tri_hoi.join(" · ")}</p>
                  )}
                  <p className="mt-1 text-xs leading-relaxed text-fg-muted">{cap.nhan_xet}</p>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-fg-faint">{data.nguon}</p>
        </div>
      )}
    </div>
  );
}
