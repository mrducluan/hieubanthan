"use client";
// CD-1 — ma trận "mảng đời × cách nhìn": web chỉ VẼ mức engine đã đọc từ ba báo cáo (Tử vi · Bát tự · Nhân tướng), không
// tính gì. Mỗi dòng: tên mảng, ba ô mức (chip như báo cáo đời sống), cột cuối "cùng thấy / nhìn khác nhau / chưa đủ".
// Bấm một dòng → cuộn tới chương nói về mảng đó. Điện thoại: mỗi dòng là một thẻ, ba ô xếp ngang.
import { Check, Scale, CircleDashed } from "lucide-react";
import Link from "@/components/khung/Lien";
import { ChipMuc } from "@/components/luan-giai/BaoCaoDoiSong";
import type { Muc } from "@/components/luan-giai/kieu";
import { cn } from "@/lib/utils";
import { useChuChanDung } from "./chu-chan-dung";
import { useDuong } from "@/components/khung/NgonNgu";

export interface DongMaTran { ma: string; ten: string; muc: Record<string, Muc | null>; dong_thuan: "cung" | "khac" | "thieu"; muc_chung: Muc | null; so_mon: number;
  /** KT-2: engine so mức các cách — cùng · lệch một bậc · ngược hẳn (không gộp mức). */
  do_lech?: "cung" | "gan" | "nguoc" | null }
export interface MaTran { mon: string[]; ten_mon: Record<string, string>; dong: DongMaTran[];
  dem?: { cung: number; gan: number; nguoc: number }; tuong_it?: { so_net: number; toi_thieu: number } }

const NHAN: Record<Muc, string> = { thuan: "Thuận lợi", can_bang: "Cân bằng", can_chu_dong: "Cần lưu ý" };
/** Mảng → chương của báo cáo tổng hợp (neo `lg-<mã chương>` do BaoCaoDoiSongView đặt). */
const CHUONG: Record<string, string> = { cong_viec: "cong_viec_tien", tien_bac: "cong_viec_tien", tinh_cam: "tinh_cam_gia_dinh", gia_dinh: "tinh_cam_gia_dinh", suc_khoe: "suc_khoe", nam_nay: "nam_nay" };

export function MaTranBaCach({ mt, thieu, className }: { mt: MaTran; thieu: string[]; className?: string }) {
  // EN-ALL GĐ 8: chữ theo ngôn ngữ (lib/chu/chan-dung.ts); bản Việt = đúng chữ cũ.
  const { t, en } = useChuChanDung();
  const duong = useDuong();
  const nhanMuc = (m: Muc) => (en ? t(`muc.${m}`) : NHAN[m]);
  // KT-2: bấm một dòng → MỞ chương của mảng ấy (sự kiện `hbt:mo-chuong` của khung báo cáo; chương còn khoá thì khung tự cuộn
  // tới phần mời mở khoá). Trước đây chỉ cuộn tới, chương vẫn gập — và chương khoá thì không có gì xảy ra.
  const toi = (ma: string) => window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: "chan_dung", ma: CHUONG[ma] ?? ma } }));
  return (
    <section aria-labelledby="ma-tran" className={cn("glass rounded-2xl p-4 sm:p-6", className)} data-testid="ma-tran-ba-cach">
      <p className="eyebrow">{t("mt.eyebrow")}</p>
      <h3 id="ma-tran" className="mt-1 text-2xl">{t("mt.tieu_de")}</h3>
      <p className="mt-1 text-sm text-fg-muted">{t("mt.mo_ta")}</p>
      <div className="mt-4 overflow-hidden rounded-xl border border-line/60">
        <table className="w-full text-sm">
          <thead className="hidden bg-surface/60 text-xs uppercase tracking-wider text-fg-muted sm:table-header-group">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-semibold">{t("mt.mang")}</th>
              {mt.mon.map((m) => <th key={m} scope="col" className="px-3 py-2 text-left font-semibold">{mt.ten_mon[m]}</th>)}
              <th scope="col" className="px-3 py-2 text-left font-semibold">{t("mt.ket")}</th>
            </tr>
          </thead>
          <tbody>
            {mt.dong.map((d) => (
              <tr key={d.ma} data-testid={`mt-${d.ma}`} data-dong-thuan={d.dong_thuan}
                data-do-lech={d.do_lech ?? ""} tabIndex={0} role="button" aria-label={d.ten}
                className="block cursor-pointer border-b border-line/40 px-3 py-3 last:border-0 hover:bg-surface/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[rgb(var(--jade-chu))] sm:table-row sm:p-0"
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toi(d.ma); } }}
                onClick={() => toi(d.ma)}>
                <th scope="row" className="block pb-1.5 text-left font-serif text-base text-fg sm:table-cell sm:px-3 sm:py-2.5 sm:align-middle">{d.ten}</th>
                {mt.mon.map((m) => (
                  <td key={m} className="inline-block pr-2 align-middle sm:table-cell sm:px-3 sm:py-2.5">
                    <span className="mr-1 text-xs text-fg-faint sm:hidden">{mt.ten_mon[m]}:</span>
                    {d.muc[m] ? <ChipMuc muc={d.muc[m]!} nhan={nhanMuc(d.muc[m]!)} /> : <span className="text-xs text-fg-faint">—</span>}
                  </td>
                ))}
                <td className="block pt-1.5 text-xs sm:table-cell sm:px-3 sm:py-2.5 sm:align-middle">
                  {d.dong_thuan === "cung" ? (
                    <span className="the-tot inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold text-[rgb(var(--tot-chu))]"><Check className="size-3.5" aria-hidden /> {en ? t("mt.cung_thay", { so: String(d.so_mon) }) : <>{d.so_mon} cách cùng thấy</>}</span>
                  ) : d.dong_thuan === "khac" ? (
                    d.do_lech === "gan" ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-line/70 bg-surface/60 px-2.5 py-0.5 font-semibold text-fg-muted"><Scale className="size-3.5" aria-hidden /> {t("mt.gan")}</span>
                    ) : (
                      <span className="the-chuy inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold text-[rgb(var(--chuy-chu))]"><Scale className="size-3.5" aria-hidden /> {d.do_lech === "nguoc" ? t("mt.nguoc") : t("mt.khac")}</span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 text-fg-faint"><CircleDashed className="size-3.5" aria-hidden /> {t("mt.thieu")}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {mt.dem && (mt.dem.cung + mt.dem.gan + mt.dem.nguoc) > 0 && (
        <p className="mt-3 text-sm text-fg-muted" data-testid="mt-dem">{t("mt.dem", { cung: String(mt.dem.cung), gan: String(mt.dem.gan), nguoc: String(mt.dem.nguoc) })}</p>
      )}
      {mt.tuong_it && (
        <p className="mt-2 text-sm text-fg-muted" data-testid="mt-tuong-it">
          {t("mt.tuong_it", { so: String(mt.tuong_it.so_net), min: String(mt.tuong_it.toi_thieu) })}{" "}
          <Link href={`${duong("/nhan-tuong")}#khao-sat`} className="text-gold underline underline-offset-4">{t("mt.tuong_it_link")}</Link>
        </p>
      )}
      {thieu.includes("nhan_tuong") && (
        <p className="mt-3 text-sm text-fg-muted" data-testid="mt-thieu-nhan-tuong">
          {en ? <>{t("mt.thieu_nt")} <Link href={`${duong("/nhan-tuong")}#khao-sat`} className="text-gold underline underline-offset-4">{t("mt.thieu_nt_link")}</Link> {t("mt.thieu_nt_sau")}</>
            : <>Cột Nhân tướng còn trống — <Link href="/nhan-tuong#khao-sat" className="text-gold underline underline-offset-4">làm khảo sát gương mặt</Link> (5 phút, không cần ảnh) rồi quay lại để có cách nhìn thứ ba.</>}
        </p>
      )}
    </section>
  );
}
