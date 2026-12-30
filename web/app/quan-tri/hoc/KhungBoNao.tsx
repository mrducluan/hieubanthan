// BN-1 — khung "Sổ tín hiệu theo tuần" (migration 0046): xu hướng phiếu, câu hỏi, góp ý theo tuần và theo mảng. Chỉ vẽ con
// số tổng cron ngày đã chụp (lib/cron.chupTinHieu) — không mã hộp, không câu hỏi. Thiết kế: docs/BO-NAO-TU-CAI-TIEN.md.
import { Card } from "@/components/ui/card";
import { gomTheoMang, gomTheoTuan, phanTram, soSanhKy, type DongTinHieu } from "@/lib/bo-nao";
import { mangCuaMa, TEN_MANG } from "@/lib/kiem-chung";

const ngayThang = (tuan: string) => `${tuan.slice(8, 10)}/${tuan.slice(5, 7)}`;
const SO_TUAN = 12;

export function KhungBoNao({ dong }: { dong: DongTinHieu[] | null }) {
  if (dong === null) {
    return (
      <Card data-testid="qt-bo-nao">
        <h2 className="text-xl">Sổ tín hiệu theo tuần</h2>
        <p className="mt-2 text-sm text-fg-muted">
          Chưa đọc được sổ. Chạy <code>supabase/migrations/0046_bn_tin_hieu.sql</code> trong Supabase SQL Editor; sáng hôm sau
          cron ngày sẽ chụp lần đầu (lấy lại tới 26 tuần từ dữ liệu đang giữ).
        </p>
      </Card>
    );
  }
  const tuan = gomTheoTuan(dong).slice(0, SO_TUAN);
  const dau = tuan[0];
  if (!dau) {
    return (
      <Card data-testid="qt-bo-nao">
        <h2 className="text-xl">Sổ tín hiệu theo tuần</h2>
        <p className="mt-2 text-sm text-fg-muted">Sổ chưa có tuần nào. Cron ngày (8:03 sáng giờ Việt Nam) sẽ chụp lần đầu.</p>
      </Card>
    );
  }
  const ky = soSanhKy(tuan, 4);
  const mang = gomTheoMang(dong, mangCuaMa, 4);
  const dinh = Math.max(1, ...tuan.map((t) => t.phieu + t.hoi + t.gop_y));
  const tom: [string, number, number][] = [
    ["Phiếu “Đúng với mình”", ky.nay.phieu, ky.truoc.phieu],
    ["Câu hỏi đáp", ky.nay.hoi, ky.truoc.hoi],
    ["Góp ý thần số", ky.nay.gop_y, ky.truoc.gop_y],
    ["Phiếu sau 30 ngày", ky.nay.phieu_sau, ky.truoc.phieu_sau],
  ];
  return (
    <Card data-testid="qt-bo-nao">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl">Sổ tín hiệu theo tuần</h2>
        <span className="text-xs text-fg-muted">Tuần gần nhất đã chụp: từ {ngayThang(dau.tuan)} · chỉ số tổng, không mã hộp, không câu hỏi</span>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tom.map(([ten, nay, truoc]) => (
          <div key={ten} className="rounded-xl border border-line p-3">
            <dt className="text-xs text-fg-muted">{ten} · 4 tuần</dt>
            <dd className="mt-1 text-2xl">{nay}</dd>
            <dd className="text-xs text-fg-muted">{ky.du_ky_truoc ? `4 tuần trước đó: ${truoc}` : "chưa đủ 8 tuần để so"}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-fg-muted">
        Tỉ lệ đúng 4 tuần: <span className="text-fg">{phanTram(ky.nay.phieu_dung, ky.nay.phieu)}</span> trên {ky.nay.phieu} phiếu
        {ky.du_ky_truoc && <> (trước đó {phanTram(ky.truoc.phieu_dung, ky.truoc.phieu)} trên {ky.truoc.phieu})</>}.
        {" "}Dưới 30 phiếu thì tỉ lệ chưa nói được gì.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth: "40rem" }} data-testid="qt-bo-nao-tuan">
          <thead>
            <tr className="text-left text-xs text-fg-muted">
              <th className="py-1">Tuần từ</th><th style={{ width: "25%" }}>Tổng tín hiệu</th><th className="text-right">Phiếu</th>
              <th className="text-right">Đúng</th><th className="text-right">Sau 30 ngày</th><th className="text-right">Câu hỏi</th>
              <th className="text-right">Phủ đủ</th><th className="text-right">Góp ý thần số</th>
            </tr>
          </thead>
          <tbody>
            {tuan.map((t) => {
              const tong = t.phieu + t.hoi + t.gop_y;
              return (
                <tr key={t.tuan} className="border-t border-line">
                  <td className="py-1">{ngayThang(t.tuan)}</td>
                  <td>
                    <span className="flex items-center gap-2">
                      <span className="h-2 rounded-full bg-gold/70" style={{ width: `${Math.round((tong / dinh) * 100)}%`, minWidth: tong ? 2 : 0 }} aria-hidden />
                      <span className="text-xs text-fg-muted">{tong}</span>
                    </span>
                  </td>
                  <td className="text-right">{t.phieu}</td>
                  <td className="text-right">{phanTram(t.phieu_dung, t.phieu)}</td>
                  <td className="text-right">{t.phieu_sau}</td>
                  <td className="text-right">{t.hoi}</td>
                  <td className="text-right">{phanTram(t.hoi_du, t.hoi)}</td>
                  <td className="text-right">{t.gop_y}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {mang.length > 0 && (
        <div className="mt-4 border-t border-line/60 pt-3">
          <h3 className="text-base font-medium">Theo mảng — 4 tuần gần nhất</h3>
          <table className="mt-2 w-full text-sm" data-testid="qt-bo-nao-mang">
            <thead>
              <tr className="text-left text-xs text-fg-muted">
                <th className="py-1">Mảng</th><th className="text-right">Phiếu</th><th className="text-right">Đúng</th>
                <th className="text-right">Câu hỏi</th><th className="text-right">Phủ đủ</th>
              </tr>
            </thead>
            <tbody>
              {mang.map((m) => (
                <tr key={m.mang} className="border-t border-line">
                  <td className="py-1">{TEN_MANG[m.mang] ?? m.mang}</td>
                  <td className="text-right">{m.phieu}</td>
                  <td className="text-right">{phanTram(m.phieu_dung, m.phieu)}</td>
                  <td className="text-right">{m.hoi}</td>
                  <td className="text-right">{phanTram(m.hoi_du, m.hoi)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
