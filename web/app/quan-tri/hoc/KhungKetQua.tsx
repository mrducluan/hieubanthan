// BN-4 — khung "Sổ kết quả": mỗi thay đổi lời / luật một dòng, 28 ngày sau máy tự chấm bằng chính phiếu "Đúng với mình"
// của nhóm mã đó (migration 0048 + engine luangiai/bo_nao.cham_ket_qua). Web chỉ VẼ con số tổng.
import { Card } from "@/components/ui/card";
import { phanTram } from "@/lib/bo-nao";

export interface DongKetQua {
  ma: string; nhom: string; ngay_ap: string; ngay_kiem: string; lan_lui: number;
  truoc_nguoi: number; truoc_kd: number; sau_nguoi: number | null; sau_kd: number | null; ket_luan: string;
}

const TEN: Record<string, string> = {
  cho: "Đang chờ ngày kiểm", dat: "Đạt: ít người bấm chưa đúng hơn", khong_doi: "Chưa thấy khác biệt",
  xau_di: "Xấu đi: nhiều người bấm chưa đúng hơn", chua_du_mau: "Chưa đủ người bấm để kết luận",
};
const MAU: Record<string, string> = { dat: "#6ee7b7", xau_di: "#fcd34d" };
const O = { paddingRight: "0.75rem", whiteSpace: "nowrap" as const, verticalAlign: "top" as const };

function tiLe(kd: number | null, nguoi: number | null): string {
  if (nguoi === null || kd === null) return "—";
  return nguoi > 0 ? `${kd}/${nguoi} (${phanTram(kd, nguoi)})` : "0 người";
}

export function KhungKetQua({ dong }: { dong: DongKetQua[] | null }) {
  return (
    <Card data-testid="qt-ket-qua">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl">Sổ kết quả</h2>
        <span className="text-xs text-fg-muted">số người bấm chưa đúng / số người đã bấm, trước và sau thay đổi</span>
      </div>
      {dong === null ? (
        <p className="mt-2 text-sm text-fg-muted">
          Chưa đọc được sổ. Chạy <code>supabase/migrations/0048_bn_ket_qua.sql</code> trong Supabase SQL Editor.
        </p>
      ) : dong.length === 0 ? (
        <p className="mt-2 text-sm text-fg-muted">Chưa có thay đổi nào được ghi vào sổ.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-fg-muted">
              <tr><th className="py-1" style={O}>Thay đổi</th><th className="py-1" style={O}>Nhóm mã đo</th><th className="py-1" style={O}>Áp dụng</th>
                <th className="py-1" style={O}>Trước</th><th className="py-1" style={O}>Sau</th><th className="py-1">Kết luận</th></tr>
            </thead>
            <tbody>
              {dong.map((d) => (
                <tr key={`${d.ma}|${d.nhom}`} className="border-t border-line" data-testid="qt-ket-qua-dong">
                  <td className="py-1" style={O}><code>{d.ma}</code></td>
                  <td className="py-1" style={{ ...O, whiteSpace: "normal", wordBreak: "break-all" }}><code>{d.nhom}</code></td>
                  <td className="py-1" style={O}>{d.ngay_ap}</td>
                  <td className="py-1" style={O}>{tiLe(d.truoc_kd, d.truoc_nguoi)}</td>
                  <td className="py-1" style={O}>{tiLe(d.sau_kd, d.sau_nguoi)}</td>
                  <td className="py-1 text-fg-muted" style={MAU[d.ket_luan] ? { color: MAU[d.ket_luan], verticalAlign: "top" } : { verticalAlign: "top" }}>
                    {TEN[d.ket_luan] ?? d.ket_luan}
                    {d.ket_luan === "cho" && <span className="text-xs" style={{ display: "block" }}>kiểm ngày {d.ngay_kiem}{d.lan_lui > 0 ? ` (đã lùi ${d.lan_lui} lần)` : ""}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
