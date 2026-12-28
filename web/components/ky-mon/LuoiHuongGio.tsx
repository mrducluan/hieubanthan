"use client";
// KM-LUOI — "Hướng này, giờ nào?": bảng 13 khung giờ × 8 hướng của một ngày. Trang đã trả lời "giờ này hướng nào" (la bàn) và
// "việc này giờ nào" (chọn việc); câu thứ ba người dùng hay có là "tôi phải đi về hướng X — đi lúc nào?". CHỈ VẼ mức + cửa
// engine đã chấm cho từng (giờ, hướng) ở `/v1/ky-mon/ngay` (`huong_muc`, `huong_ngay`); không tự tính, không điểm số.
import { cn } from "@/lib/utils";
import type { MucKM, NgayKM } from "@/lib/ky-mon";
import { useChuKm } from "./chu";

const O: Record<MucKM, string> = {
  thuan: "the-tot text-[rgb(var(--tot-chu))]",
  binh: "border-line/70 bg-surface text-fg-muted",
  cham: "the-chuy text-[rgb(var(--chuy-chu))]",
};

export function LuoiHuongGio({ ngay, tieuDe, en, ten, dangXem, onChon }: {
  ngay: NgayKM; tieuDe: string; en: boolean; ten: (nhom: string, ma: string) => string;
  /** Ô đang xem trên la bàn: `luc` hai chữ số đầu của khung + tên hướng (mã). */
  dangXem: { khung: string | null; phuong: string | null };
  onChon: (luc: string, phuong: string, muc: MucKM) => void;
}) {
  const t = useChuKm();
  const dau = ngay.gio[0]?.huong_muc;
  if (!dau) return null;                           // engine cũ chưa có trường → không vẽ
  const soGio = new Map((ngay.huong_ngay ?? []).map((h) => [h.phuong, h.gio_thuan.length]));
  return (
    <section aria-labelledby="km-luoi" className="mt-8" data-testid="km-luoi">
      <h2 id="km-luoi" className="text-xl">{tieuDe}</h2>
      <p className="mt-1 max-w-3xl text-sm text-fg-muted">{t.luoi_mo_ta}</p>
      <div className="mt-3 max-w-2xl">
        <table className="w-full table-fixed border-separate border-spacing-[3px] text-center text-xs">
          <thead>
            <tr>
              <th scope="col" className="w-[3.4rem] text-left font-normal text-fg-faint">{t.luoi_gio}</th>
              {dau.map((h) => (
                <th key={h.phuong} scope="col" className={cn("pb-1 font-medium text-fg-muted", dangXem.phuong === h.phuong && "text-gold")}>
                  <abbr title={ten("huong", h.phuong)} className="no-underline">{t.huong_tat[h.phuong] ?? h.phuong}</abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ngay.gio.map((g) => {
              const dongDang = dangXem.khung === g.luc.slice(0, 2);
              return (
                <tr key={g.luc} data-dang={dongDang ? "1" : undefined}>
                  <th scope="row" className={cn("whitespace-nowrap text-left font-normal", dongDang ? "font-semibold text-gold" : "text-fg-muted")}>
                    {t.ten_gio(ten("chi", g.chi).replace(/ \(.*\)$/, ""))} <span className="text-[0.65rem] text-fg-faint">{t.gio_ngan(Number(g.khung.slice(0, 2)))}</span>
                  </th>
                  {(g.huong_muc ?? []).map((h) => {
                    const dang = dongDang && dangXem.phuong === h.phuong;
                    const trong = (g.khong_vong ?? []).includes(h.phuong);
                    return (
                      <td key={h.phuong} className="p-0">
                        <button type="button" data-muc={h.muc} aria-pressed={dang}
                          aria-label={t.luoi_o({ gio: ten("chi", g.chi), khung: g.khung, huong: ten("huong", h.phuong), muc: t.muc[h.muc], cua: h.cua }) + (trong ? `, ${t.trong_o}` : "")}
                          data-trong={trong ? "1" : undefined}
                          onClick={() => onChon(g.luc, h.phuong, h.muc)}
                          className={cn("flex h-8 w-full items-center justify-center rounded-md border text-[0.65rem] leading-none transition hover:brightness-95",
                            O[h.muc], dang && "ring-2 ring-gold")}>
                          <span className="hidden sm:inline">{h.cua}</span>{h.noi_bat ? <span aria-hidden className="sm:ml-0.5">★</span> : null}{trong ? <span aria-hidden className="ml-0.5">◌</span> : null}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
          {soGio.size > 0 && (
            <tfoot>
              <tr>
                <th scope="row" className="text-left text-[0.65rem] font-normal leading-tight text-fg-faint">{t.luoi_so_gio}</th>
                {dau.map((h) => <td key={h.phuong} className="pt-1 font-semibold text-fg" data-testid="km-luoi-so">{soGio.get(h.phuong) ?? 0}</td>)}
              </tr>
            </tfoot>
          )}
        </table>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-faint" aria-label={t.chu_thich_aria}>
          {(["thuan", "binh", "cham"] as MucKM[]).map((m) => (
            <li key={m} className="flex items-center gap-1.5"><span className={cn("h-3 w-3 rounded border", O[m])} aria-hidden />{t.muc[m]}</li>
          ))}
          <li>{t.sao_ghi}</li>
          {ngay.gio.some((g) => g.khong_vong?.length) && <li>{t.trong_ghi}</li>}
        </ul>
      </div>
    </section>
  );
}
