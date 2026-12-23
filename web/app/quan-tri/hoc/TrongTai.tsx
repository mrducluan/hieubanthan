"use client";
// Ý 3 — phiếu làm trọng tài: danh sách nên viết lại trước + so trước ↔ sau một lần sửa lời. Mốc số phiếu là tệp người duyệt tự giữ
// trên máy (không bảng mới, không đẩy lên repo công khai).
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { duongSuaKb, tepKbCuaMa } from "@/lib/kb-cua-ma";
import { docMoc, gopNhom, soTruocSau, taoMoc, xepVietLai, type DongSoSanh, type PhieuMa } from "@/lib/trong-tai";

const pt = (x: number) => `${Math.round(x * 100)}%`;
const KL: Record<DongSoSanh["ket_luan"], string> = { tot_hon: "Tốt hơn", kem_hon: "Kém đi", chua_ro: "Chưa rõ", thieu_phieu: "Chưa đủ phiếu" };

export function TrongTai({ dong }: { dong: (PhieuMa & { mang: string; nhan: string })[] }) {
  const [nhom, setNhom] = useState(false);
  const [ss, setSs] = useState<{ ngay: string; ds: DongSoSanh[] } | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const tt = useMemo(() => new Map(dong.map((d) => [`${d.loai}|${d.mau}`, d])), [dong]);
  const ds = useMemo(() => xepVietLai(nhom ? gopNhom(dong) : dong).slice(0, 40), [dong, nhom]);

  function taiMoc() {
    const ngay = new Date().toISOString().slice(0, 10);
    const url = URL.createObjectURL(new Blob([JSON.stringify(taoMoc(dong, ngay))], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `moc-phieu-${ngay}.json`; a.click();
    URL.revokeObjectURL(url);
  }
  async function doc(f: File | undefined) {
    if (!f) return;
    const m = docMoc(await f.text());
    setLoi(m ? null : "Tệp này không phải mốc số phiếu tải từ trang này.");
    setSs(m ? { ngay: m.ngay, ds: soTruocSau(m, dong) } : null);
  }
  const o = "py-1 pr-3 text-right";
  return (
    <section className="space-y-3 rounded-2xl border border-line p-4" data-testid="qt-trong-tai">
      <h3 className="text-lg">Nên viết lại trước</h3>
      <p className="text-sm text-fg-muted">
        Xếp theo cận trên khoảng tin cậy 95% của tỉ lệ đúng, nên lời có ít phiếu không nhảy lên đầu. &ldquo;Chắc&rdquo; là tính rộng tay vẫn chưa tới
        một nửa thấy đúng. Còn ít phiếu thì gộp theo chương để thấy chương nào yếu.
      </p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={nhom} onChange={(e) => setNhom(e.target.checked)} /> Gộp theo chương
      </label>
      {ds.length === 0 ? <p className="text-sm text-fg-muted">Chưa có lời nào đủ 10 phiếu mà dưới một nửa thấy đúng.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="qt-viet-lai">
            <thead><tr className="text-xs text-fg-muted"><th className="py-1 pr-3 text-left">Lời</th><th className={o}>Đúng</th><th className={o}>Cận trên</th><th className={o}>Phiếu</th><th className="py-1 text-left">Mức</th></tr></thead>
            <tbody>
              {ds.map((r) => {
                const g = tt.get(`${r.loai}|${r.mau}`), tep = g ? tepKbCuaMa(r.loai, r.mau, g.mang) : null;
                return (
                  <tr key={`${r.loai}|${r.mau}`} className="border-t border-line align-top">
                    <td className="py-1 pr-3"><span className="font-mono text-xs">{r.mau}</span>
                      {g && <span className="block text-xs text-fg-muted">{g.nhan}{tep && <> · <a className="text-gold hover:underline" href={duongSuaKb(tep)}>{tep}</a></>}</span>}</td>
                    <td className={o}>{pt(r.ti_le)}</td><td className={o}>{pt(r.tren)}</td><td className={o}>{r.tong}</td>
                    <td className="py-1">{r.muc === "chac" ? "Chắc" : "Nghi"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <h3 className="pt-2 text-lg">Sửa rồi có hơn không?</h3>
      <p className="text-sm text-fg-muted">Tải mốc số phiếu ngay trước khi bản sửa lên web. Vài tuần sau mở lại tệp ấy: trang chỉ tính phiếu mới từ mốc tới nay, cần 30 phiếu mỗi bên mới kết luận.</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="secondary" onClick={taiMoc} data-testid="qt-tai-moc">Tải mốc hôm nay ({dong.length} mã)</Button>
        <label className="text-sm">So với mốc cũ: <input type="file" accept="application/json,.json" data-testid="qt-moc-cu" onChange={(e) => void doc(e.target.files?.[0])} /></label>
      </div>
      {loi && <p role="alert" className="text-sm text-cinnabar">{loi}</p>}
      {ss && (ss.ds.length === 0 ? <p className="text-sm text-fg-muted">Từ {ss.ngay} tới nay chưa có phiếu mới ở mã nào đã có trong mốc.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="qt-so-truoc-sau">
            <thead><tr className="text-xs text-fg-muted"><th className="py-1 pr-3 text-left">Lời</th><th className={o}>Trước {ss.ngay}</th><th className={o}>Từ đó tới nay</th><th className="py-1 text-left">Kết luận</th></tr></thead>
            <tbody>
              {ss.ds.slice(0, 60).map((r) => (
                <tr key={`${r.loai}|${r.mau}`} className="border-t border-line">
                  <td className="py-1 pr-3 font-mono text-xs">{r.mau}</td>
                  <td className={o}>{pt(r.ti_le_truoc)} ({r.n_truoc})</td><td className={o}>{pt(r.ti_le_sau)} ({r.n_sau})</td><td className="py-1">{KL[r.ket_luan]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}
