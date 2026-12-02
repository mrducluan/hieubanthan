"use client";
// Bản đồ Trợ lực & Kích hoạt theo năm — nhúng trực tiếp trong ChiTietCung (đồng bộ cung & năm xem trên lá số).
// Web CHỈ vẽ dữ liệu từ POST /api/tuvi/tro-luc-cung; không tự tính trên trình duyệt.
import { Compass, Handshake, MessageCircleQuestion, ShieldAlert, Sparkles } from "lucide-react";
import type { ChartInputVao } from "@/app/api/tuvi/schema";
import { useChuTuVi } from "@/components/huyen-hoc/chu-tu-vi";
import { Button } from "@/components/ui/button";
import { ghi } from "@/lib/do-luong";
import { usePost } from "@/lib/goi-api";
import { cn } from "@/lib/utils";

interface MucTroLuc {
  ma: string;
  nhom: "cot_loi" | "bo_tro";
  ten_cap: string;
  nhan: string;
  trang_thai: "truc_tiep" | "giap_cung" | "mo_rong_ta_cung";
  vi_tri: string[];
  loi: string;
}

interface MucTuGanh {
  ma: string;
  nhom: "cot_loi" | "bo_tro";
  ten_cap: string;
  nhan: string;
  co_sat: boolean;
  vi_tri: string[];
  loi: string;
}

interface MucKichHoat {
  ma: string;
  ten_cap: string;
  nhan: string;
  sao_luu: string;
  cung_luu: string;
  loi: string;
}

interface KetQuaTroLuc {
  cung_xet: string;
  cung_ma: string;
  chi_cung_xet: string;
  an_duoi_16: boolean;
  co_tin_hieu: boolean;
  nam_xem: number | null;
  tom_tat: string;
  so_cap_du: number;
  so_cap_giap: number;
  so_don_tinh: number;
  tro_luc: MucTroLuc[];
  diem_tu_ganh: MucTuGanh[];
  kich_hoat_nam: MucKichHoat[];
  can_cu: string;
}

export function TroLucCung({
  laSo,
  cung,
  namXem,
  onHoi,
  moDun = "tuvi",
}: {
  laSo: ChartInputVao;
  cung: string;
  namXem?: number;
  onHoi?: (cau: string) => void;
  moDun?: string;
}) {
  const { en } = useChuTuVi();
  const { data, loi } = usePost<KetQuaTroLuc>("/api/tuvi/tro-luc-cung", {
    la_so: laSo,
    cung,
    ...(namXem ? { nam_xem: namXem } : {}),
  });

  if (loi) return null;
  if (!data) {
    return (
      <div className="mt-5 border-t border-line/60 pt-4">
        <div className="h-14 animate-pulse rounded-xl bg-surface/50" aria-busy="true" />
      </div>
    );
  }
  // Tôn trọng TUOI-16b: trẻ dưới 16 tuổi không hiện khối trợ lực ở Phu Thê / Tử Nữ
  if (data.an_duoi_16) return null;

  const nhanTrangThai = (tt: MucTroLuc["trang_thai"]) =>
    tt === "truc_tiep" ? (en ? "Full pair" : "Đủ đôi") :
    tt === "giap_cung" ? (en ? "Flanking" : "Kẹp hai bên") :
    (en ? "Borrowed axis" : "Mượn cung đối");

  const hoiSau = () => {
    if (!onHoi) return;
    ghi("chart_interacted", { mo_dun: moDun, kind: "hoi_tro_luc_cung" });
    onHoi(
      en
        ? `How should I use the support and solo points in my ${data.cung_xet} palace${data.nam_xem ? ` in ${data.nam_xem}` : ""}?`
        : `Với cung ${data.cung_xet}${data.nam_xem ? ` năm ${data.nam_xem}` : ""}, tôi nên tận dụng trợ lực nào và tự chủ ở điểm nào?`,
    );
  };

  return (
    <div className="mt-5 border-t border-line/60 pt-5 space-y-3.5" data-testid="tro-luc-cung">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="size-4 text-gold" aria-hidden />
          <p className="eyebrow text-fg">{en ? "Support Map & Annual Spark" : "Trợ lực & Điểm tự gánh"}</p>
        </div>
        {data.co_tin_hieu && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {data.so_cap_du > 0 && (
              <span className="rounded-full border border-gold/35 bg-gold/10 px-2.5 py-0.5 font-medium text-gold">
                {en ? `${data.so_cap_du} support pair${data.so_cap_du > 1 ? "s" : ""}` : `${data.so_cap_du} điểm trợ lực`}
              </span>
            )}
            {data.kich_hoat_nam.length > 0 && data.nam_xem && (
              <span className="rounded-full border border-jade/40 bg-jade/15 px-2.5 py-0.5 font-medium text-jade">
                {en ? `Activated in ${data.nam_xem}` : `Kích hoạt năm ${data.nam_xem}`}
              </span>
            )}
          </div>
        )}
      </div>

      <p className="text-sm leading-relaxed text-fg-muted">{data.tom_tat}</p>

      {data.kich_hoat_nam.length > 0 && (
        <div className="space-y-2" data-testid="tro-luc-kich-hoat">
          {data.kich_hoat_nam.map((kh) => (
            <div key={`${kh.ma}-${kh.sao_luu}`}
              className="rounded-xl border border-jade/40 bg-jade/10 px-3.5 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-jade" aria-hidden />
                <span className="font-medium text-fg">{kh.nhan}</span>
                <span className="rounded-full border border-jade/40 bg-bg/50 px-2 py-0.5 text-[11px] font-medium text-jade">
                  {kh.sao_luu} · {kh.cung_luu}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-fg-muted">{kh.loi}</p>
            </div>
          ))}
        </div>
      )}

      {data.co_tin_hieu && (data.tro_luc.length > 0 || data.diem_tu_ganh.length > 0) && (
        <div className="grid gap-3 md:grid-cols-2">
          {data.tro_luc.length > 0 && (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-medium text-gold">
                <Handshake className="size-3.5" aria-hidden />
                {en ? "Built-in Backing" : "Điểm tựa sẵn có"}
              </p>
              <div className="space-y-2">
                {data.tro_luc.map((m) => (
                  <div key={m.ma} className="rounded-xl border border-gold/25 bg-gold/[0.05] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium text-fg">{m.nhan}</span>
                      <span className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                        m.trang_thai === "truc_tiep" ? "border-gold/40 bg-gold/15 text-gold" : "border-jade/35 bg-jade/10 text-jade",
                      )}>
                        {nhanTrangThai(m.trang_thai)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">{m.loi}</p>
                    <p className="mt-1.5 text-[11px] text-fg-faint">
                      {m.ten_cap} · {m.vi_tri.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.diem_tu_ganh.length > 0 && (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-medium text-moon">
                <ShieldAlert className="size-3.5" aria-hidden />
                {en ? "Where You Lead Solo" : "Chỗ dễ phải tự gánh"}
              </p>
              <div className="space-y-2">
                {data.diem_tu_ganh.map((m) => (
                  <div key={m.ma} className="rounded-xl border border-line/70 bg-bg/40 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium text-fg">{m.nhan}</span>
                      <span className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                        m.co_sat ? "border-cinnabar/40 bg-cinnabar/10 text-cinnabar" : "border-line text-fg-faint",
                      )}>
                        {m.co_sat ? (en ? "Set boundaries" : "Cần ranh giới") : (en ? "Solo point" : "Đơn lẻ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">{m.loi}</p>
                    <p className="mt-1.5 text-[11px] text-fg-faint">
                      {m.vi_tri.join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className="text-[11px] text-fg-faint">{data.can_cu}</p>
        {onHoi && data.co_tin_hieu && (
          <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs" onClick={hoiSau} data-testid="hoi-tro-luc">
            <MessageCircleQuestion className="size-3.5" aria-hidden />
            {en ? "Ask deeper about this palace" : "Hỏi sâu về trợ lực cung này"}
          </Button>
        )}
      </div>
    </div>
  );
}
