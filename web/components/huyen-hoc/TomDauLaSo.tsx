"use client";
// UX-TD — "Tóm tắt lá số" đầu trang /tu-vi và /bat-tu (thay khối Gương soi / Trục Bây Giờ của PR #461).
// Trả lời ngay ba điều người xem mang tới: NĂM NAY thế nào (và nên làm gì) · MẢNG nào thuận, mảng nào cần để ý · bài đọc
// sẽ TRẢ LỜI những câu gì. Web CHỈ VẼ dữ kiện engine đã trả miễn phí (lib/tom-dau.ts): mức năm lấy từ bản đồ lá số (một
// nguồn với chương "Mười năm tới"), mức 7 mảng + câu trả lời mẫu + câu hỏi chương khoá lấy từ bản xem trước của chính bài
// Luận giải bên dưới (đã qua SAO-2) → lời mời luôn khớp bài trả Sao. Không tự chấm mức, không suy hành, không ghi cứng số
// chương / số câu. Chỉ bản Việt, chỉ lá số của chính người dùng.
import { useState } from "react";
import { ArrowDown, CalendarRange, ChevronRight, LockKeyhole, MessageCircleQuestion, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NeoHoiVien } from "@/components/sao/NeoHoiVien";
import { useCuaLuanGiai } from "@/lib/cta-sao";
import { ghi } from "@/lib/do-luong";
import { giaVnd } from "@/lib/loi-sao";
import { chonCauHoi, tomTuBanDo, type Muc } from "@/lib/tom-dau";
import { cn } from "@/lib/utils";
import { useChuBaoCao } from "@/components/luan-giai/chu-bao-cao";

const giam = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Chip({ muc, nhan }: { muc?: Muc; nhan: string }) {
  return nhan ? <span data-muc={muc} className="chip-muc shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs">{nhan}</span> : null;
}

export function TomDauLaSo({ moDun, ten, banDo }: {
  moDun: "tuvi" | "battu"; /** Tên gọi trên máy (không gửi đi). */ ten?: string | null;
  /** Bản đồ lá số trang đã tải (undefined = đang tải, null = không có — vd chưa biết giờ sinh). */ banDo: unknown | null | undefined;
}) {
  const cuaTho = useCuaLuanGiai();
  const cua = cuaTho && cuaTho.moDun === moDun ? cuaTho : null;
  const tom = cua?.tom ?? null;
  const bd = banDo ? tomTuBanDo(banDo) : null;
  const [namChon, setNamChon] = useState<number | null>(null);
  // TUOI-16: engine báo người được xem chưa đủ 16 tuổi (`nguoi_lon: false`) → bài viết cho cha mẹ đọc hộ; nhãn gọi "con".
  const con = Boolean(bd && !bd.nguoi_lon);
  const { c } = useChuBaoCao();

  const toiLuanGiai = () => document.getElementById("luan-giai")?.scrollIntoView({ behavior: giam() ? "auto" : "smooth", block: "start" });
  /** Mở đúng chương của bài đọc (chương còn khoá → tới thẻ mời của chương đó). */
  const docChuong = (ma: string, kind: string) => {
    ghi("chart_interacted", { mo_dun: moDun, kind, chuong: ma });
    if (cua && !cua.daTai) {
      history.replaceState(null, "", `#lg-${ma}`);
      cua.doc();
      requestAnimationFrame(toiLuanGiai);
    } else if (ma) {
      window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: moDun, ma } }));
    } else toiLuanGiai();
  };

  const dangTai = banDo === undefined || !cua?.daTai;
  if (!dangTai && !bd?.nam_nay && !tom?.mang.length && !tom?.cau_mau) return null;   // engine cũ / không đủ dữ kiện → không vẽ khung rỗng

  const namXem = bd?.nam.find((n) => n.nam === (namChon ?? bd.nam_xem)) ?? null;
  const cauHoi = tom ? chonCauHoi(tom.cau_hoi, 4, tom.cau_mau ? { ma: tom.cau_mau.ma, chuong: tom.cau_mau.chuong } : null) : [];
  // Mảng lệch khỏi "Cân bằng" hiện thành dòng riêng; các mảng cân bằng gom thành một hàng chip gọn (chỉ CHỌN cách bày — mức do engine).
  const mangLech = tom?.mang.filter((m) => m.muc && m.muc !== "can_bang") ?? [];
  const mangBang = tom?.mang.filter((m) => !m.muc || m.muc === "can_bang") ?? [];
  const conKhoa = (tom?.so_khoa ?? 0) > 0;

  return (
    <section aria-labelledby={`tom-dau-${moDun}-td`} data-testid={`tom-dau-${moDun}`}
      className="glass rounded-2xl p-4 sm:p-6">
      <p className="eyebrow text-gold">{c("td.nhan")}</p>
      <h2 id={`tom-dau-${moDun}-td`} className="mt-1 font-serif text-xl sm:text-2xl">
        {ten ? c(con ? "td.tieu_de_con_ten" : "td.tieu_de_ten", { ten }) : c(con ? "td.tieu_de_con" : "td.tieu_de")}
      </h2>

      <div className="mt-4 grid gap-5 lg:grid-cols-2 lg:gap-8">
        {/* 1 — NĂM NAY + mười năm */}
        <div className="min-h-[9rem]" data-testid="tom-dau-nam">
          <h3 className="flex items-center gap-2 font-sans text-sm font-semibold text-fg">
            <CalendarRange className="size-4 text-gold" aria-hidden />
            {bd?.nam_nay ? <>{c(con ? "td.nam_con" : "td.nam_ban", { nam: String(bd.nam_nay.nam) })} <Chip muc={bd.nam_nay.muc} nhan={bd.nam_nay.nhan_muc} /></> : c(con ? "td.nam_nay_con" : "td.nam_nay_ban")}
          </h3>
          {banDo === undefined && <div className="mt-3 space-y-2" aria-hidden><div className="h-3 w-11/12 rounded bg-fg-faint/15" /><div className="h-3 w-4/5 rounded bg-fg-faint/15" /></div>}
          {bd?.nam_nay && (
            <>
              <p className="mt-2 text-[15px] leading-relaxed text-fg">{bd.nam_nay.y}</p>
              {(bd.nam_nay.nen_lam || bd.nam_nay.nen_tranh) && (
                <dl className="mt-2 space-y-1 text-sm leading-relaxed text-fg-muted">
                  {bd.nam_nay.nen_lam && <div className="flex gap-2"><dt className="shrink-0 font-medium text-jade">{c("td.nen_lam")}</dt><dd>{bd.nam_nay.nen_lam}</dd></div>}
                  {bd.nam_nay.nen_tranh && <div className="flex gap-2"><dt className="shrink-0 font-medium text-gold">{c("td.nen_tranh")}</dt><dd>{bd.nam_nay.nen_tranh}</dd></div>}
                </dl>
              )}
            </>
          )}
          {bd?.giai_doan && <p className="mt-2 text-sm leading-relaxed text-fg-muted">{bd.giai_doan.cau}</p>}
          {bd && bd.nam.length > 1 && (
            <div className="mt-3" data-testid="tom-dau-muoi-nam">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-faint">
                <span>{c("td.muoi_nam")}</span>
                {(["thuan", "can_bang", "can_chu_dong"] as const).filter((m) => bd.nam.some((n) => n.muc === m)).map((m) => (
                  <span key={m} className="inline-flex items-center gap-1"><span data-muc={m} className="cham-muc inline-block size-2 rounded-full" aria-hidden />{bd.nam.find((n) => n.muc === m)?.nhan_muc}</span>
                ))}
              </p>
              <ol className="mt-1.5 grid grid-cols-10 gap-1">
                {bd.nam.slice(0, 10).map((n) => {
                  const chon = n.nam === namXem?.nam;
                  return (
                    <li key={n.nam}>
                      <button type="button" aria-pressed={chon} aria-label={c("td.nam_aria", { nam: String(n.nam), muc: n.nhan_muc })}
                        onClick={() => { setNamChon(n.nam); ghi("chart_interacted", { mo_dun: moDun, kind: "tom_dau_nam", hien_tai: n.hien_tai }); }}
                        className={cn("flex min-h-11 w-full flex-col items-center justify-center gap-1 rounded-lg border text-[11px] tabular-nums transition-colors",
                          chon ? "border-gold/70 bg-gold/10 text-fg" : "border-transparent text-fg-muted hover:border-line")}>
                        <span data-muc={n.muc} className="cham-muc inline-block size-2.5 rounded-full" aria-hidden />
                        {String(n.nam).slice(2)}
                      </button>
                    </li>
                  );
                })}
              </ol>
              {namXem && !namXem.hien_tai && (
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg-muted" data-testid="tom-dau-nam-chon">
                  <span>{c("td.nam_chon", { nam: String(namXem.nam) })}</span><Chip muc={namXem.muc} nhan={namXem.nhan_muc} />
                  {namXem.mang && <span>{c("td.xoay_quanh", { mang: namXem.mang })}</span>}
                  <button type="button" onClick={() => docChuong("van_han", "tom_dau_van_han")}
                    className="vung-cham inline-flex items-center gap-1 text-gold underline underline-offset-4">
                    {namXem.khoa && <LockKeyhole className="size-3.5" aria-hidden />}{c("td.tung_nam")} <ChevronRight className="size-3.5" aria-hidden />
                  </button>
                </p>
              )}
            </div>
          )}
          {tom && tom.tuong_phan.length > 0 && (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2" data-testid="tom-dau-tuong-phan">
              {tom.tuong_phan.map((x) => (
                <li key={x.nhan} className="rounded-xl border border-line/60 bg-bg/35 p-2.5 text-sm">
                  <span className="block text-xs text-fg-faint">{x.nhan}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-1.5 font-medium text-fg">{x.ten} <Chip muc={x.muc} nhan={x.nhan_muc} /></span>
                  {x.diem && <span className="mt-0.5 block text-fg-muted">{x.diem}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 2 — CÁC MẢNG hay hỏi */}
        <div className="min-h-[9rem]" data-testid="tom-dau-mang">
          <h3 className="font-sans text-sm font-semibold text-fg">{c(con ? "td.mang_con" : "td.mang_ban")}</h3>
          {!cua?.daTai && <div className="mt-3 space-y-2.5" aria-hidden>{[0, 1, 2, 3].map((i) => <div key={i} className="h-4 rounded bg-fg-faint/15" />)}</div>}
          {mangLech.length > 0 && (
            <ul className="mt-2 divide-y divide-line/40">
              {mangLech.map((m) => (
                <li key={m.ma}>
                  <button type="button" onClick={() => docChuong(m.chuong, "tom_dau_mang")} data-testid="tom-dau-mang-dong"
                    className="flex min-h-11 w-full items-center justify-between gap-2 py-1.5 text-left text-sm text-fg transition-colors hover:text-gold">
                    <span className="flex min-w-0 items-center gap-1.5">{m.khoa && <LockKeyhole className="size-3.5 shrink-0 text-fg-faint" aria-hidden />}<span>{m.ten}</span></span>
                    <span className="flex shrink-0 items-center gap-1"><Chip muc={m.muc} nhan={m.nhan_muc} /><ChevronRight className="size-4 text-fg-faint" aria-hidden /></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {mangBang.length > 0 && (
            <div className="mt-2.5">
              <p className="flex flex-wrap items-center gap-1.5 text-sm text-fg-muted">
                {mangLech.length > 0 ? c("td.con_lai") : c("td.ca_mang", { so: String(mangBang.length) })} <Chip muc="can_bang" nhan={mangBang[0]?.nhan_muc ?? ""} />
                {mangLech.length === 0 && <span>{c("td.khong_lech")}</span>}
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {mangBang.map((m) => (
                  <li key={m.ma}>
                    <button type="button" onClick={() => docChuong(m.chuong, "tom_dau_mang")} data-testid="tom-dau-mang-dong"
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-line/60 bg-bg/35 px-3 text-sm text-fg transition-colors hover:border-gold/50">
                      {m.khoa && <LockKeyhole className="size-3 shrink-0 text-fg-faint" aria-hidden />}{m.ten}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {tom && tom.mang.some((m) => m.khoa) && <p className="mt-1.5 text-xs text-fg-faint">{c("td.muc_san")}</p>}
        </div>
      </div>

      {/* 3 — Bài đọc trả lời câu gì */}
      {tom && (tom.cau_mau || cauHoi.length > 0) && (
        <div className="mt-5 border-t border-line/50 pt-4" data-testid="tom-dau-cau-hoi">
          <h3 className="flex items-center gap-2 font-sans text-sm font-semibold text-fg"><MessageCircleQuestion className="size-4 text-gold" aria-hidden />{c(con ? "td.cau_con" : "td.cau_ban")}</h3>
          {tom.cau_mau && (
            <div className="mt-2 rounded-xl border border-gold/30 bg-gold/[0.05] p-3" data-testid="tom-dau-cau-mau">
              <p className="text-sm font-medium text-gold">“{tom.cau_mau.cau}”</p>
              <p className="mt-1 text-[15px] leading-relaxed text-fg">{tom.cau_mau.tra_loi}</p>
              <button type="button" onClick={() => docChuong("tong_quan", "tom_dau_cau_mau")}
                className="vung-cham mt-1 inline-flex items-center gap-1 text-sm text-gold underline underline-offset-4">{c("td.vi_sao")} <ArrowDown className="size-3.5" aria-hidden /></button>
            </div>
          )}
          {cauHoi.length > 0 && (
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {cauHoi.map((q) => (
                <li key={`${q.chuong}.${q.ma}`}>
                  <button type="button" data-testid="tom-dau-cau"
                    onClick={() => { ghi("sao_cta_clicked", { tu: "tom_dau_cau", mo_dun: moDun, cau: q.ma }); docChuong(q.chuong, "tom_dau_cau"); }}
                    className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-line/60 bg-bg/35 px-3 py-2 text-left text-sm text-fg transition-colors hover:border-gold/50">
                    <LockKeyhole className="size-3.5 shrink-0 text-fg-faint" aria-hidden /><span className="flex-1">{q.cau}</span><ChevronRight className="size-4 shrink-0 text-fg-faint" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Lối đi tiếp: đọc miễn phí trước, mở trọn sau — cùng hàm mở của chính báo cáo (SAO-2). */}
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button asChild size="lg">
          <a href="#luan-giai" data-testid={`${moDun === "tuvi" ? "tu-vi" : "bat-tu"}-den-luan-giai`}
            onClick={(e) => {
              ghi("chart_interacted", { mo_dun: moDun, kind: "den_luan_giai" });
              if (cua && !cua.daTai) { e.preventDefault(); cua.doc(); requestAnimationFrame(toiLuanGiai); }
            }}>
            {c(conKhoa ? "td.doc_dau" : "td.doc_bai")} <ArrowDown aria-hidden />
          </a>
        </Button>
        {conKhoa && tom && tom.sao > 0 && cua && (
          <Button variant="outline" size="lg" data-testid="tom-dau-mo-khoa" className="h-auto min-h-11 max-w-full flex-wrap whitespace-normal border-gold/50 py-2 text-gold hover:bg-gold/10"
            onClick={() => { ghi("sao_cta_clicked", { tu: "tom_dau", mo_dun: moDun, so_chuong: tom.so_khoa }); cua.mo(); }}>
            <Sparkles aria-hidden /> {c("td.mo", { so: String(tom.so_khoa), sao: String(tom.sao) })} <span className="text-xs font-normal text-fg-faint">(≈ {giaVnd(tom.sao)})</span>
          </Button>
        )}
      </div>
      {conKhoa && tom && <NeoHoiVien hv={cua?.hoiVien} sao={tom.sao} moDun={moDun} tu="tom_dau" className="mt-2" />}
    </section>
  );
}
