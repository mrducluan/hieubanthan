// BN-2 — khung "Hàng đợi tuần này": ≤ 5 chỗ trọng tài của engine xếp cho người duyệt (luangiai/bo_nao.py). Web chỉ đọc số
// tổng ở Supabase (bn_phieu_theo_nhom — migration 0047, thong_ke_hoi) gửi engine rồi VẼ; không tự xếp hạng, không sửa KB.
import Link from "@/components/khung/Lien";
import { Card } from "@/components/ui/card";
import { duongSuaKb, tepKbCuaMa } from "@/lib/kb-cua-ma";
import { mangCuaMa, TEN_MANG } from "@/lib/kiem-chung";

export interface MucHangDoi {
  loai: "kb_viet_lai" | "dinh_tuyen"; khoa: string; loai_phieu?: string; nguoi?: number; khong_dong?: number;
  ti_le?: number; can_duoi?: number; so?: number; diem: number; ly_do: string;
}
export interface KetQuaHangDoi {
  hang_doi: MucHangDoi[]; con_lai: number;
  xet: { nhom: number; nhom_chua_du_nguoi: number; loai_hoi: number };
  nguong: { toi_thieu_nguoi: number; can_duoi: number; hoi_toi_thieu: number; toi_da: number };
}

const TEN_LOAI: Record<MucHangDoi["loai"], string> = { kb_viet_lai: "Lời cần đọc lại", dinh_tuyen: "Câu hỏi chưa trả lời được" };

export function KhungHangDoi({ d }: { d: KetQuaHangDoi | null | "chua_bat" }) {
  return (
    <Card data-testid="qt-hang-doi">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl">Hàng đợi tuần này</h2>
        {d && d !== "chua_bat" && (
          <span className="text-xs text-fg-muted">
            tối đa {d.nguong.toi_da} mục · nhóm từ {d.nguong.toi_thieu_nguoi} người, chắc chắn ≥ {Math.round(d.nguong.can_duoi * 100)}% không đồng ý
          </span>
        )}
      </div>
      {d === "chua_bat" ? (
        <p className="mt-2 text-sm text-fg-muted">
          Chưa đọc được phiếu theo nhóm. Chạy <code>supabase/migrations/0047_bn_phieu_theo_nhom.sql</code> trong Supabase SQL Editor.
        </p>
      ) : d === null ? (
        <p className="mt-2 text-sm text-fg-muted">Máy xếp hàng đợi chưa trả lời (engine bận hoặc chưa lên bản có trọng tài). Tải lại trang sau ít phút.</p>
      ) : d.hang_doi.length === 0 ? (
        <p className="mt-2 text-sm text-fg-muted">
          Chưa nhóm nào đủ chắc để đưa vào hàng đợi ({d.xet.nhom} nhóm đã xét, {d.xet.nhom_chua_du_nguoi} nhóm chưa đủ người).
        </p>
      ) : (
        <>
          <p className="mt-1 text-xs text-fg-muted">
            Máy chỉ xếp thứ tự từ con số tổng; đọc lại và sửa lời vẫn là việc của người duyệt, qua Kho tri thức → PR.
          </p>
          <ol className="mt-3 space-y-3">
            {d.hang_doi.map((m, i) => {
              const laKb = m.loai === "kb_viet_lai";
              const loaiPhieu = m.loai_phieu ?? "doi_song";
              const mang = laKb ? mangCuaMa(loaiPhieu, m.khoa) : m.khoa.split("/")[0] ?? "";
              const tep = laKb ? tepKbCuaMa(loaiPhieu, `${m.khoa}.`, mang) : null;
              return (
                <li key={`${m.loai}|${m.khoa}`} className="rounded-xl border border-line p-3" data-testid="qt-hang-doi-muc">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm">
                      <span className="text-fg-muted">{i + 1}. {TEN_LOAI[m.loai]} · {TEN_MANG[mang] ?? mang}</span>{" "}
                      <code className="break-all">{m.khoa}</code>
                    </p>
                    {laKb && tep && <Link href={duongSuaKb(tep)} className="text-xs text-gold hover:underline">Mở kho tri thức →</Link>}
                    {!laKb && <Link href="/quan-tri/hoi-dap" className="text-xs text-gold hover:underline">Xem câu hỏi →</Link>}
                  </div>
                  <p className="mt-1 text-xs text-fg-muted">{m.ly_do}</p>
                </li>
              );
            })}
          </ol>
          {d.con_lai > 0 && <p className="mt-3 text-xs text-fg-muted">Còn {d.con_lai} mục nữa đủ điều kiện, để tuần sau.</p>}
        </>
      )}
    </Card>
  );
}
