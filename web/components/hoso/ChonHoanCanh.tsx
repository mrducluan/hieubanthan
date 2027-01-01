"use client";
// NHAP-CHUNG — ba hàng nút hoàn cảnh (tình trạng hôn nhân · con cái · công việc), dùng chung ở màn nhập từng câu, form đầy đủ, màn đầu Tử vi /
// Bát tự và dòng đầu chương 1. Thay ba ô thả xuống cũ: ở cột hẹp chữ "Không muốn nói" bị cắt còn "Không", đọc thành câu trả lời khác.
// Luật HC-2 giữ nguyên: tự khai, không chọn sẵn, chạm lại là bỏ, từ 16 tuổi, chỉ lưu trên máy.
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import { luaChonTheoTuoi, type TruongKhai } from "@/lib/hoi-hoan-canh";
import { cn } from "@/lib/utils";

export type HoanCanh = Partial<Record<TruongKhai, string>>;
export const TRUONG_KHAI: TruongKhai[] = ["tinh_trang", "con_cai", "cong_viec"];
export const NHAN_KHAI: Record<string, string> = {
  doc_than: "hs.doc_than", hen_ho: "hs.hen_ho", ket_hon: "hs.ket_hon", ly_hon: "hs.ly_hon", goa: "hs.goa", tung_ket_hon: "hs.tung_ket_hon", co_doi: "hs.co_doi",
  chua_co: "hs.chua_co_con", con_nho: "hs.con_nho", con_lon: "hs.con_lon",
  di_hoc: "hs.di_hoc", lam_cong: "hs.lam_cong", kinh_doanh: "hs.kinh_doanh", tim_viec: "hs.tim_viec", nghi_huu: "hs.nghi_huu",
};
/** Giá trị máy đã lưu từ trước, nay tách nhỏ hơn: vẫn hiện để không mất, kèm lời nhắc chọn lại. */
const CU: Record<string, string> = { co_doi: "hs.co_doi_chon_lai", tung_ket_hon: "hs.tung_ket_hon_chon_lai" };

/** "Goá (người bạn đời đã mất)" → phần trong ngoặc xuống dòng chữ nhỏ, nút hai cột không bị ba dòng. */
function HaiDong({ chu }: { chu: string }) {
  const [, dau, phu] = /^(.*?)(?: \((.*)\))?$/.exec(chu) ?? [];
  return <>{dau}{phu && <span className="block text-xs font-normal text-fg-muted">{phu}</span>}</>;
}

/** `mot` = chỉ hiện một câu, nút lớn hai cột (màn nhập từng câu, chạm là qua). */
export function ChonHoanCanh({ tuoi, gia, doi, mot }: { tuoi: number; gia: HoanCanh; doi: (v: HoanCanh) => void; mot?: TruongKhai }) {
  const { c: g } = useChuGiaoDien();
  const cu = gia.tinh_trang && CU[gia.tinh_trang];
  return (
    <div className="space-y-3">
      {(mot ? [mot] : TRUONG_KHAI).map((t) => (
        <div key={t} role="group" aria-label={g(`hs.${t}`)}>
          {!mot && <p className="text-sm text-fg-muted" aria-hidden>{g(`hs.${t}`)}</p>}
          <div className={mot ? "grid grid-cols-2 gap-2" : "mt-1.5 flex flex-wrap gap-1.5"}>
            {[...luaChonTheoTuoi(t, tuoi), ...(t === "tinh_trang" && cu ? [gia.tinh_trang!] : [])].map((v, i, ds) => (
              <button key={v} type="button" aria-pressed={gia[t] === v} data-gia-tri={v}
                onClick={() => { const n = { ...gia }; if (n[t] === v) delete n[t]; else n[t] = v; doi(n); }}
                className={cn("vung-cham border px-3 transition-colors", mot ? i === ds.length - 1 && i % 2 === 0 ? "col-span-2 min-h-14 rounded-xl text-base leading-tight" : "min-h-14 rounded-xl text-base leading-tight" : "min-h-10 rounded-full text-sm",
                  gia[t] === v ? "border-gold bg-gold/20 font-semibold text-fg" : "border-line bg-bg/60 text-fg")}>{mot ? <HaiDong chu={g(NHAN_KHAI[v] ?? v)} /> : g(NHAN_KHAI[v] ?? v)}</button>
            ))}
          </div>
        </div>
      ))}
      {cu && <p className="text-xs text-gold" data-testid="tinh-trang-cu">{g(cu)}</p>}
    </div>
  );
}
