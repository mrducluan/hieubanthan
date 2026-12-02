"use client";
// Phương án C (chủ dự án chốt 2026-11-30) — khối "Các cách đọc khác" của một chương báo cáo Tử vi / Bát tự.
// Engine (luangiai/tuvi_cach_doc.py, battu_cach_doc.py) chọn thẻ theo lá số, ghi rõ nguồn từng thẻ và câu ghép `gap_nhau`
// (chỉ ghép nhãn, không suy ý mới). Web chỉ VẼ + cho người dùng chọn trường phái nào đứng trước (nhớ trên máy, theo mảng);
// Bát tự: chưa chọn thì theo "cách chính" BT-DC. Không đổi mức, không đổi hộp. Mỗi thẻ có "Đúng với mình" (mã + phái riêng).
// Khung "Góc nhìn khác" (TV-YBS) của cùng chương gộp vào đây làm phần cuối — một chỗ cho mọi cách đọc ngoài lời chính.
// Đo `chart_interacted{kind: cach_doc_mo | cach_doc_dau}` chỉ kèm mã chương / mã phái (không chữ).
// Tải khi mở (2026-11-30): bài vừa tải chỉ mang phần tóm (`cd.tai`) — trang báo cáo tải thẻ một lượt cho cả bài (máy chủ kiểm
// quyền chương) và GIỮ thẻ theo đúng báo cáo đang hiện (context `TaiCachDoc`): đổi lá số / trường phái → báo cáo mới → thẻ cũ
// tự bỏ, khối đang mở tự tải lại; nút In tải đủ thẻ trước khi in. Bài đã lưu mang sẵn thẻ nên không gọi.
// Tự học trên máy (lib/cach-doc-hop): phái người đọc hay bấm "Đúng với mình" tự đứng trước; chọn tay ("Đọc trước", chỉ hiện
// khi có từ 3 thẻ) thắng.
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { KiemChung } from "@/components/huyen-hoc/KiemChung";
import type { ThuatNgu } from "@/components/hoi/ThuatNgu";
import { useCachChinhBaoCao } from "@/lib/cach-chinh-battu";
import { ghi } from "@/lib/do-luong";
import { tachCauDau, tachSach } from "@/lib/cau-dau";
import { docPhieu, ghiPhieu, luuPhieu, phaiHop } from "@/lib/cach-doc-hop";
import type { KetQuaKiemChung } from "@/lib/kiem-chung";
import { cn } from "@/lib/utils";
import { KiemChungBai, ViSao } from "./HopNoiBat";
import type { CachDoc as CachDocT, GocNhinKhac as GocNhinKhacT, TheCachDoc } from "./kieu";
import { useChuBaoCao } from "./chu-bao-cao";

const KHOA_DAU = (moDun: string) => `hbt.cach_doc.dau.${moDun}`;
const SU_KIEN = "hbt-cach-doc-dau";

function docDau(moDun: string): string | null {
  try { return localStorage.getItem(KHOA_DAU(moDun)); } catch { return null; }
}

const TOI_DA_HIEN = 3;

/** Trang báo cáo cung cấp: `tai` = tải thẻ một chương (null = không tải được / chương chưa có quyền); `the` = thẻ đã tải
 *  của ĐÚNG báo cáo đang hiện (null = chưa tải, hoặc báo cáo vừa đổi). */
export type TaiCachDocCtx = { tai: (ma: string) => Promise<CachDocT | null>; the: Record<string, CachDocT> | null; khoa?: (ma: string) => boolean };
export const TaiCachDoc = createContext<TaiCachDocCtx | null>(null);

const SU_KIEN_PHIEU = "hbt-cach-doc-phieu";

function _uuTienKhacMuc(t: TheCachDoc): number {
  if (t.so_voi_muc === "dan_ky_hon") return 0;
  if (t.so_voi_muc === "nhe_hon") return 1;
  return 2;
}

/** Thứ tự hiển thị: phái được chọn lên đầu; trong phần bình thường ưu tiên thẻ nói khác mức chương ("dặn kỹ hơn",
 *  rồi "nhẹ hơn") vì mang thông tin mới; thẻ "đang xem lại" và thẻ người xem đã bấm "chưa đúng" giữ ở cuối. */
export function xepThe(the: TheCachDoc[], dau: string | null): TheCachDoc[] {
  const cuoi = the.filter((t) => t.xem_lai || t.chua_dung);
  const thuong = the.filter((t) => !t.xem_lai && !t.chua_dung);
  const len = dau ? thuong.filter((t) => t.phai === dau) : [];
  const conLai = thuong
    .filter((t) => !len.includes(t))
    .map((t, i) => ({ t, i, u: _uuTienKhacMuc(t) }))
    .sort((a, b) => a.u - b.u || a.i - b.i)
    .map((x) => x.t);
  return [...len, ...conLai, ...cuoi];
}

export function CachDoc({ cd, gnk, chuong, moDun, thuatNgu }: {
  cd?: CachDocT; gnk?: GocNhinKhacT; chuong: string; moDun: string; thuatNgu?: ThuatNgu[];
}) {
  const [mo, setMo] = useState(false);
  const [hienHet, setHienHet] = useState(false);
  const [dauLuu, setDauLuu] = useState<string | null>(null);
  const id = useId();
  const { c } = useChuBaoCao();
  const { tyLe, phai, tat } = useContext(KiemChungBai);
  const { cach } = useCachChinhBaoCao();
  const ctx = useContext(TaiCachDoc);
  const [trangThai, setTrangThai] = useState<"cho" | "dang" | "loi">("cho");
  const canTai = Boolean(cd?.tai && !cd.the && ctx);
  const daTai = canTai ? ctx?.the?.[chuong] ?? null : null;
  // Báo cáo đổi (phần tóm mới) → bỏ trạng thái tải của báo cáo cũ.
  useEffect(() => { setTrangThai("cho"); }, [cd]);
  // Tải sẵn khi khối còn cách màn hình ~1 màn: bấm mở là có thẻ ngay (một lượt cho cả bài, dùng chung bộ nhớ của trang).
  const khoiRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = khoiRef.current;
    if (!canTai || daTai || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((ds) => {
      if (ds.some((d) => d.isIntersecting)) { io.disconnect(); ctx?.tai(chuong).catch(() => null); }
    }, { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [canTai, daTai, ctx, chuong]);
  const taiThe = useCallback(() => {
    if (!canTai || !ctx || trangThai === "dang" || daTai) return;
    setTrangThai("dang");
    ctx.tai(chuong).then((x) => setTrangThai(x?.the ? "cho" : "loi")).catch(() => setTrangThai("loi"));
  }, [canTai, ctx, trangThai, daTai, chuong]);
  // Khối đang mở mà thẻ chưa có (vừa đổi báo cáo) → tự tải lại.
  useEffect(() => { if (mo && canTai && !daTai && trangThai === "cho") taiThe(); }, [mo, canTai, daTai, trangThai, taiThe]);
  useEffect(() => {
    setDauLuu(docDau(moDun));
    const nghe = () => setDauLuu(docDau(moDun));
    window.addEventListener(SU_KIEN, nghe);
    return () => window.removeEventListener(SU_KIEN, nghe);
  }, [moDun]);
  const the = cd?.the ?? daTai?.the ?? [];
  // Tự học trên máy: phiếu "Đúng với mình" của thẻ trong khối này → phái hợp hơn (mọi khối cùng mảng dùng chung kho).
  const [hop, setHop] = useState<string | null>(null);
  const theMa = useMemo(() => new Map(the.map((t) => [t.ma_mau, t.phai])), [the]);
  useEffect(() => {
    setHop(phaiHop(docPhieu(moDun)));
    const doc = () => setHop(phaiHop(docPhieu(moDun)));
    const nghe = (e: Event) => {
      const d = (e as CustomEvent<{ mau?: string; ket_qua?: KetQuaKiemChung }>).detail;
      const p = d?.mau ? theMa.get(d.mau) : undefined;
      if (!p || !d.ket_qua) return;
      luuPhieu(moDun, ghiPhieu(docPhieu(moDun), d.mau!, p, d.ket_qua));
      window.dispatchEvent(new Event(SU_KIEN_PHIEU));
    };
    window.addEventListener("hbt-phieu", nghe);
    window.addEventListener(SU_KIEN_PHIEU, doc);
    return () => { window.removeEventListener("hbt-phieu", nghe); window.removeEventListener(SU_KIEN_PHIEU, doc); };
  }, [moDun, theMa]);
  const yThem = (gnk?.y ?? []).filter((x) => !x.dang_xem_lai);
  const cacPhai = useMemo(() => [...new Map(the.map((t) => [t.phai, t.nhan])).entries()], [the]);
  const coPhai = (p: string | null | undefined) => (p && cacPhai.some(([x]) => x === p) ? p : null);
  // Thứ tự ưu tiên: người đọc tự chọn ("Đọc trước") > "cách chính" Bát tự (BT-DC, lựa chọn chủ động) > tự học từ phiếu.
  const cachPhai = coPhai(cach ? cd?.cach_phai?.[cach] : null);
  const tuHoc = !coPhai(dauLuu) && !cachPhai ? coPhai(hop) : null;
  const dau = coPhai(dauLuu) ?? cachPhai ?? tuHoc ?? null;
  const soThe = cd?.the ? the.length : daTai ? the.length : canTai ? (cd?.so_the ?? 0) : 0;
  if (!soThe && !yThem.length) return null;
  const ds = xepThe(the, dau);
  const dsHien = hienHet ? ds : ds.slice(0, TOI_DA_HIEN);
  const conAn = Math.max(0, ds.length - dsHien.length);
  const chonDau = (p: string) => {
    try { localStorage.setItem(KHOA_DAU(moDun), p); } catch { /* chế độ riêng tư */ }
    setDauLuu(p);
    window.dispatchEvent(new Event(SU_KIEN));
    ghi("chart_interacted", { mo_dun: moDun, kind: "cach_doc_dau", phai: p });
  };
  const so = soThe + yThem.length;
  // Khối đóng: tên từng phái + hướng của phái so với mức chương (engine gửi trong phần tóm `chieu`) — thấy ngay có cách nào
  // nói khác mà chưa cần mở. Thẻ đã tải thì lấy hướng thẻ đầu của phái.
  const tenPhai: { nhan: string; chieu?: string }[] = cd?.the || daTai
    ? cacPhai.map(([p, n]) => ({ nhan: n, chieu: the.find((t) => t.phai === p && t.so_voi_muc)?.so_voi_muc ?? undefined }))
    : (cd?.nhan ?? []).map((n, i) => ({ nhan: n, chieu: cd?.chieu?.[cd.phai?.[i] ?? ""] }));
  const nhanTuHoc = tuHoc ? cacPhai.find(([p]) => p === tuHoc)?.[1] : null;
  // Câu miễn trách của sách xưa ghi MỘT lần cuối khối (trước lặp ở từng thẻ).
  const cauKet = [...new Set(dsHien.map((t) => t.sach?.cau_ket).filter((x): x is string => Boolean(x)))];
  return (
    <section ref={khoiRef} className="mt-4 rounded-[20px] border border-line/80 bg-surface/20 p-3.5 sm:px-4 sm:py-3.5" data-testid="cach-doc" aria-label={c("cd2.tieu_de")}>
      <button type="button" aria-expanded={mo} aria-controls={id} data-testid="cach-doc-mo"
        onClick={() => {
          if (!mo) { ghi("chart_interacted", { mo_dun: moDun, kind: "cach_doc_mo", chuong, so_the: so }); taiThe(); }
          setMo((v) => !v);
        }}
        className="flex min-h-11 w-full items-center gap-2 text-left text-sm font-medium text-fg hover:text-gold print:hidden">
        <BookOpen className="size-4 shrink-0 text-gold" aria-hidden />
        <span className="flex-1">{c("cd2.tieu_de")} <span className="font-normal tabular-nums text-fg-faint">{c("cd2.so", { so: String(so) })}</span></span>
        <ChevronDown className={cn("size-4 shrink-0 transition-transform motion-reduce:transition-none", mo && "rotate-180")} aria-hidden />
      </button>
      {!mo && tenPhai.length > 0 && (
        <p className="mt-1.5 flex flex-wrap gap-1.5 print:hidden" data-testid="cach-doc-phai">
          {tenPhai.map(({ nhan, chieu }) => (
            <span key={nhan} data-chieu={chieu} className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs",
              chieu === "dan_ky_hon" ? "border-amber-500/40 text-amber-300" : chieu === "cung_chieu" ? "border-jade/40 text-jade" : "border-line text-fg-muted")}>
              {chieu && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />}
              {nhan}{chieu && <span className="opacity-85">· {c(`cd2.${chieu}_ngan`)}</span>}
            </span>
          ))}
        </p>
      )}
      {cd?.gap_nhau && (
        <p className="mt-2 rounded-r-lg border-l-2 border-gold/50 bg-gold/5 px-3 py-2 text-sm leading-relaxed text-fg-muted text-pretty" data-testid="cach-doc-gap">
          {cd.gap_nhau}
        </p>
      )}
      <div id={id} hidden={!mo} className="print:block">
        <p className="mt-2.5 text-xs leading-relaxed text-fg-faint text-pretty">{c(cd?.gap_nhau ? "cd2.dan_ngan" : "cd2.dan")}</p>
        {nhanTuHoc && (
          <p className="mt-2 text-xs text-gold" data-testid="cach-doc-tu-hoc">{c("cd2.tu_hoc", { phai: nhanTuHoc })}</p>
        )}
        {/* Chọn thứ tự chỉ có ý nghĩa khi có từ 3 thẻ (2 thẻ thì cả hai đều đang hiện). */}
        {cacPhai.length > 1 && the.length >= 3 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 print:hidden" role="group" aria-label={c("cd2.doc_truoc")}>
            <span className="text-xs text-fg-faint">{c("cd2.doc_truoc")}</span>
            {cacPhai.map(([p, nhan]) => (
              <button key={p} type="button" aria-pressed={dau === p} onClick={() => chonDau(p)} data-testid={`cach-doc-dau-${p}`}
                className={cn("min-h-11 sm:min-h-9 rounded-full border px-3 text-xs transition-colors",
                  dau === p ? "border-gold bg-gold/15 font-semibold text-gold" : "border-line text-fg-muted hover:border-gold/60")}>
                {nhan}
              </button>
            ))}
          </div>
        )}
        {canTai && !daTai && trangThai === "dang" && (
          <p className="mt-3 text-sm text-fg-faint" role="status" data-testid="cach-doc-dang-tai">{c("cd2.dang_tai")}</p>
        )}
        {canTai && !daTai && trangThai === "loi" && (
          <p className="mt-3 flex flex-wrap items-center gap-x-1 text-sm text-fg-muted" role="status" data-testid="cach-doc-loi">
            {ctx?.khoa?.(chuong) ? (<>
              <span>{c("cd2.het_quyen")}</span>
              <button type="button" onClick={() => window.location.reload()} data-testid="cach-doc-tai-lai"
                className="inline-flex min-h-11 sm:min-h-9 items-center px-1.5 underline underline-offset-4 hover:text-gold">{c("cd2.tai_lai")}</button>
            </>) : (<>
              <span>{c("cd2.loi_tai")}</span>
              <button type="button" onClick={taiThe} className="inline-flex min-h-11 sm:min-h-9 items-center px-1.5 underline underline-offset-4 hover:text-gold">{c("cd2.thu_lai")}</button>
            </>)}
          </p>
        )}
        <ul className="mt-3.5 space-y-3">
          {dsHien.map((t) => {
            // Thẻ sách xưa: lời là câu trích của sách (có tên sao, cung) → hiện như trích dẫn, không in đậm thành "ý chính";
            // dòng "Ở lá số của bạn…" nói rõ lá số ứng với vế nào. Thẻ khác: câu đầu in đậm làm ý chính.
            const [y, con] = t.sach ? ["", t.loi] : tachCauDau(t.loi);
            const [trichSach, khuyen] = t.sach ? tachSach(t.loi) : ["", ""];
            // Thuật ngữ + nguồn + chữ Hán chỉ ở "Vì sao nói vậy" — chữ Hán đi qua CauHan (lang="zh-Hant" + phông Hán, RS-5).
            const viSao = [
              `${c("cd2.can_cu")} ${t.tieu_de}`,
              `${c("cd2.nguon")} ${t.nguon}${t.trang ? ` (${t.trang})` : ""}`,
              ...(t.can_cu ?? []),
            ];
            const cauHan = [
              ...(t.sach?.han ? [{ han: t.sach.han, am: t.sach.am ?? null, sach: null }] : []),
              ...(t.trich?.han ? [{ han: t.trich.han, am: null, sach: t.trich.sach }] : []),
            ];
            const vienHuong = t.so_voi_muc === "dan_ky_hon" ? "border-l-[3px] border-l-amber-500/60"
              : t.so_voi_muc === "cung_chieu" ? "border-l-[3px] border-l-jade/60" : "";
            return (
              <li key={t.ma_mau} className={cn("rounded-xl border border-line/70 bg-surface/40 px-3.5 py-3", vienHuong, t.xem_lai && "opacity-70")}
                data-testid="cach-doc-the" data-phai={t.phai}>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-xs font-semibold text-gold">{t.nhan}</span>
                  {t.so_voi_muc && (
                    <span data-testid="cach-doc-so-voi" className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs",
                      t.so_voi_muc === "cung_chieu" ? "bg-jade/10 text-jade" : t.so_voi_muc === "dan_ky_hon" ? "bg-amber-500/10 text-amber-300" : "bg-surface text-fg-muted")}>
                      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
                      {c(`cd2.${t.so_voi_muc}`)}
                    </span>
                  )}
                </div>
                {t.xem_lai && <p className="mt-1 text-xs text-fg-faint">{c("cd2.xem_lai")}</p>}
                {y && <p className="mt-2 font-medium leading-snug text-fg text-pretty" data-testid="cach-doc-dau">{y}</p>}
                {t.sach ? (<>
                  <p className="mt-2 border-l-2 border-gold/40 pl-3 text-sm leading-relaxed text-fg-muted text-pretty" data-testid="cach-doc-sach">{trichSach}</p>
                  {t.sach.cua_ban && <p className="mt-1.5 text-sm font-medium leading-relaxed text-fg text-pretty" data-testid="cach-doc-cua-ban">{t.sach.cua_ban}</p>}
                  {khuyen && <p className="mt-1.5 text-sm leading-relaxed text-fg text-pretty">{khuyen}</p>}
                </>) : con && <p className={cn("text-sm leading-relaxed text-pretty", y ? "mt-1 text-fg-muted" : "mt-2 text-fg")}>{con}</p>}
                {t.sach?.viec && <p className="mt-1.5 text-sm leading-relaxed text-fg"><b className="font-semibold">{c("thu")}</b> {t.sach.viec}</p>}
                {t.trich?.y && (
                  <div className="mt-2 border-l-2 border-gold/40 pl-3 text-sm" data-testid="cach-doc-trich">
                    <p className="text-xs font-semibold text-fg-faint">{c("sach_xua")} · {t.trich.sach}</p>
                    <p className="mt-0.5 leading-relaxed text-fg-muted">{t.trich.y}</p>
                  </div>
                )}
                {t.nguyen_van && (
                  <details className="mt-2 border-t border-line/60 pt-2 text-sm text-fg-muted" data-testid="cach-doc-nguyen-van">
                    <summary className="cursor-pointer text-xs font-semibold text-fg-faint">{c("cd2.nguyen_van")}</summary>
                    <p className="mt-1 whitespace-pre-line leading-relaxed">{t.nguyen_van.van_ban}</p>
                    <p className="mt-1 text-xs text-fg-faint">{t.nguyen_van.giay_phep}{t.nguyen_van.trang ? ` · ${t.nguyen_van.trang}` : ""}</p>
                  </details>
                )}
                <ViSao canCu={viSao} cauHan={cauHan.length ? cauHan : undefined} thuatNgu={thuatNgu} nho />
                {!tat && (
                  <div className="pt-2">
                    <KiemChung loai="doi_song" mau={t.ma_mau} phai={t.phai_phieu} tyLe={tyLe[t.ma_mau]} gon cauHoi={c("cd2.dung_hoi")}
                      tyLeEngine={{ ty_le_dung: t.ty_le_dung, so_phieu: t.so_phieu }} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {cauKet.map((k) => <p key={k} className="mt-3 text-xs italic leading-relaxed text-fg-faint" data-testid="cach-doc-cau-ket">{k}</p>)}
        {conAn > 0 && (
          <button type="button" onClick={() => setHienHet(true)} data-testid="cach-doc-xem-them"
            className="mt-3 min-h-9 rounded-full border border-line px-3.5 text-xs text-fg-muted hover:border-gold hover:text-gold print:hidden">
            {c("cd2.xem_them", { so: String(conAn) })}
          </button>
        )}
        {yThem.length > 0 && gnk && (
          <div className="mt-4 border-t border-dashed border-line/80 pt-3" data-testid="goc-nhin-khac">
            <p className="text-sm font-medium text-fg-muted">{c("cd2.y_them")}</p>
            <p className="mt-0.5 text-xs text-fg-faint" data-testid="goc-nhin-khac-ghi-chu">{gnk.ghi_chu}</p>
            <ul className="mt-2 space-y-3">
              {yThem.map((x) => (
                <li key={x.ma_mau ?? x.tieu_de} className="border-t border-line/60 pt-3 first:border-t-0 first:pt-0" data-testid="goc-nhin-khac-y">
                  <p className="font-medium leading-snug text-fg">{x.tieu_de}</p>
                  {x.noi_dung && x.noi_dung !== x.tieu_de && <p className="mt-1 text-sm leading-relaxed text-fg-muted">{x.noi_dung}</p>}
                  {x.huong_xu_ly && <p className="mt-1 text-sm leading-relaxed text-fg"><b className="font-semibold">{c("gnk.thu")}</b> {x.huong_xu_ly}</p>}
                  <ViSao canCu={x.can_cu} thuatNgu={thuatNgu} nho />
                  {x.ma_mau && !tat && (
                    <div className="pt-2">
                      <KiemChung loai="doi_song" mau={x.ma_mau} phai={x.phai ?? phai} tyLe={tyLe[x.ma_mau]}
                        tyLeEngine={{ ty_le_dung: x.ty_le_dung, so_phieu: x.so_phieu }} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
