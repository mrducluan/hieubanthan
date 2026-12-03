"use client";
// TL-2 — mục "Năm nay lá số Tử vi được ghép đủ cặp ở đâu" trên trang Hôm nay. Engine quét 12 cung bằng ĐÚNG phép trợ lực
// của trang Tử vi (/v1/tuvi/tro-luc-nam); web chỉ vẽ + dẫn sang /tu-vi?cung=… (chọn sẵn cung, mở khối Trợ lực).
// Cần giờ sinh, giới tính, nơi sinh (lá số); thiếu → mục tự ẩn. Năm không có mảnh ghép nào → mục tự ẩn (không thêm ồn).
import Link from "@/components/khung/Lien";
import { MucGap } from "@/components/khung/MucGap";
import { ghi } from "@/lib/do-luong";
import { usePost } from "@/lib/goi-api";
import { laSoTuHoSo, type HoSo } from "@/lib/hoso";

interface CungGhep { cung: string; cung_ma: string; chuong: string }
interface MucGhep { ma: string; nhan: string; sao_luu: string; loi: string; cac_cung: CungGhep[] }
interface KetQua { nam_xem: number; kich_hoat: MucGhep[] }

/** Đường dẫn chọn sẵn một cung trên trang Tử vi (khối "Trợ lực & nhịp kích hoạt" nằm trong chi tiết cung). */
export const duongCungTuVi = (cungMa: string) => `/tu-vi?cung=${encodeURIComponent(cungMa)}#chi-tiet-cung`;

export function TroLucNamNay({ hoSo, nam }: { hoSo: HoSo | null; nam: number }) {
  const la = laSoTuHoSo(hoSo);
  const coGio = la && la.do_tin_gio !== "unknown";
  const { data } = usePost<KetQua>("/api/tuvi/tro-luc-nam", coGio ? { la_so: la, nam_xem: nam } : null);
  if (!data || data.kich_hoat.length === 0) return null;
  const ds = data.kich_hoat;
  const dau = ds[0]!;
  const tom = `${dau.nhan}: ${dau.sao_luu} ghép đủ cặp cho cung ${dau.cac_cung.map((c) => c.cung).join(", ")}.`;
  return (
    <MucGap id="tro-luc-nam" ma="tro_luc_nam" testId="tro-luc-nam-nay" tieuDe={`Năm ${data.nam_xem}: chỗ lá số Tử vi được ghép đủ cặp`}
      tomTat={tom} phu="theo sao lưu năm trên lá số Tử vi của bạn">
      <ul className="space-y-3 text-sm">
        {ds.slice(0, 3).map((m) => (
          <li key={`${m.ma}-${m.sao_luu}`} className="space-y-1">
            <p><span className="font-medium text-fg">{m.nhan}</span> <span className="text-jade">· {m.sao_luu}</span></p>
            <p className="leading-relaxed text-fg-muted">{m.loi}</p>
            <p className="flex flex-wrap gap-x-3 gap-y-1">
              {m.cac_cung.map((c) => (
                <Link key={c.cung_ma} href={duongCungTuVi(c.cung_ma)} className="text-gold underline-offset-2 hover:underline"
                  onClick={() => ghi("cross_cta_clicked", { tu: "hom_nay_tro_luc", den: "tu_vi", cung: c.cung_ma })}
                  data-testid="tro-luc-nam-link">
                  Xem cung {c.cung} trên lá số →
                </Link>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-fg-faint">Sao lưu chỉ cho biết thời điểm thuận để chủ động — không phải việc đã định.</p>
    </MucGap>
  );
}
