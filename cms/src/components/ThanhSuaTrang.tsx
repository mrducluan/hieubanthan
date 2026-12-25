"use client";
// CMS-10 — thanh đầu màn hình sửa "Trang website" / "Mẫu cụm": web đang chạy gì, đã sửa mấy ô, còn thay đổi nào chưa xuất bản, tìm ô bằng câu
// thấy trên web, và nối hai chiều với khung xem trực tiếp (bấm câu → mở ô; đang gõ ô → câu sáng lên). Luật ở lib/o-chu.ts.
import { toast, useAllFormFields, useDocumentEvents, useDocumentInfo, useLivePreviewContext, useLocale } from "@payloadcms/ui";
import { reduceFieldsToValues } from "payload/shared";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { daSua, demO, dsOChu, thayDoi, timCau, timTrongTrang, type OChu } from "../lib/o-chu.ts";
import type { NoiSua } from "../lib/tim-toan-site";
import { datGocKhung, useGocKhung, xoaGocKhung } from "./goc-khung";
import { maOCua, moO } from "./mo-o";

type Dong = Record<string, unknown>;
const O_DAU = ["h1", "loi_dan", "tieu_de_seo", "mo_ta_seo"] as const;
const NOI_VUNG: Record<string, string> = { chan_trang: "/admin/globals/dieu-huong", menu: "/admin/globals/menu-dau-trang" };
const VUNG: Record<string, string> = { chan_trang: "Câu này ở chân trang.", menu: "Câu này ở menu hoặc thanh bên." };

export function ThanhSuaTrang() {
  const { id, collectionSlug } = useDocumentInfo();
  const [fields] = useAllFormFields();
  const cham = useDeferredValue(fields);
  const locale = useLocale()?.code ?? "vi";
  const { mostRecentUpdate } = useDocumentEvents();
  const { iframeRef, isLivePreviewEnabled, isLivePreviewing, setIsLivePreviewing, previewWindowType, url } = useLivePreviewContext();
  const [cu, setCu] = useState<Dong | null | undefined>(undefined);   // undefined = đang tải; null = web dùng chữ gốc
  const [q, setQ] = useState("");
  const [xa, setXa] = useState<{ cau: string; vung?: string; ds: NoiSua[] | null; loi?: boolean } | null>(null);
  const [sua, setSua] = useState(true);
  /** Khung web: "ok" đang hiện bản nháp · "cu" đang hiện bản đã xuất bản · "im" mở lâu mà không trả lời (khung trắng). */
  const [khungTt, setKhungTt] = useState<"" | "ok" | "cu" | "im">("");
  const khung = useRef<HTMLDivElement>(null);

  const data = useMemo(() => reduceFieldsToValues(cham, true) as Dong, [cham]);
  const gocKhung = useGocKhung();
  const md = useMemo(() => ({ ...gocKhung, ...((data.mac_dinh ?? {}) as Dong) }), [gocKhung, data.mac_dinh]);
  const o = useMemo(() => dsOChu({ ...data, mac_dinh: md }, locale), [data, md, locale]);
  const oCu = useMemo(() => (cu ? dsOChu({ ...cu, o: data.o, mac_dinh: md }, locale) : null), [cu, data.o, md, locale]);
  const td = useMemo(() => (cu === undefined ? [] : thayDoi(o, oCu)), [o, oCu, cu]);
  const soSua = o.filter(daSua).length, tong = demO(o), dangChay = oCu?.filter(daSua).length ?? 0;
  const trongTrang = useMemo(() => (q.trim() ? timTrongTrang(o, q) : []), [o, q]);
  const nay = useRef<{ o: OChu[]; data: Dong }>({ o, data });
  nay.current = { o, data };

  // Bản đang chạy trên web = dòng chính của tài liệu khi đã xuất bản (lưu nháp không đụng dòng này).
  useEffect(() => {
    if (!id) return;
    let huy = false;
    fetch(`/api/${collectionSlug}/${id}?draft=false&depth=0&locale=${locale}&fallback-locale=none`, { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null)).then((d: Dong | null) => { if (!huy) setCu(d?._status === "published" ? d : null); }).catch(() => { /* giữ bản trước */ });
    return () => { huy = true; };
  }, [id, collectionSlug, locale, mostRecentUpdate]);
  useEffect(() => { window.dispatchEvent(new CustomEvent("hbt:so-thay-doi", { detail: td.length })); }, [td.length]);

  const mo = useCallback(async (ma: string) => {
    const hang = ma.startsWith("muc:") ? ((nay.current.data.muc as Dong[] | undefined) ?? []).findIndex((m) => m.neo === ma.slice(4)) : -1;
    if (!(await moO(ma, hang))) toast.error("Chưa mở được ô này. Thử bấm tab tương ứng bên dưới.");
  }, []);
  const timXa = useCallback(async (cau: string[], vung?: string) => {
    setXa({ cau: cau[0] ?? "", vung, ds: null });
    khung.current?.scrollIntoView({ block: "nearest" });
    const r = await fetch("/api/noi-dung-trang/tim-cau", { method: "POST", credentials: "include", headers: { "content-type": "application/json" },
      body: JSON.stringify({ cau, locale }) }).then((x) => (x.ok ? x.json() : null)).catch(() => null) as { ds?: NoiSua[] } | null;
    const day = `/admin/collections/${collectionSlug}/${id}?`;
    setXa({ cau: cau[0] ?? "", vung, loi: !r, // Bấm ở chân trang / menu thì nơi sửa của đúng vùng đó đứng đầu.
      ds: (r?.ds ?? []).filter((x) => !x.mo.startsWith(day)).sort((a, b) => Number(b.mo === NOI_VUNG[vung ?? ""]) - Number(a.mo === NOI_VUNG[vung ?? ""])) });
  }, [collectionSlug, id, locale]);

  // Mở từ kết quả tìm ở trang khác: ?o=<mã ô>
  const daMo = useRef(false);
  const sanSang = Boolean(data.mac_dinh);
  useEffect(() => {
    if (daMo.current || !sanSang) return;
    daMo.current = true;
    const ma = new URLSearchParams(window.location.search).get("o");
    if (ma) void mo(ma);
  }, [sanSang, mo]);

  useEffect(() => () => xoaGocKhung(), [id, locale]);
  const goc = useMemo(() => { try { return url ? new URL(url).origin : null; } catch { return null; } }, [url]);
  const gui = useCallback((d: Dong) => { if (goc) iframeRef.current?.contentWindow?.postMessage(d, goc); }, [goc, iframeRef]);
  const cheDo = useRef(sua);
  cheDo.current = sua;
  useEffect(() => {
    if (!goc) return;
    const nhan = (e: MessageEvent) => {
      if (e.origin !== goc || e.source !== iframeRef.current?.contentWindow) return;
      const d = e.data as { type?: string; cau?: unknown; vung?: string; anh?: boolean } | null;
      if (d?.type === "hbt-san-sang") { gui({ type: "hbt-che-do", sua: cheDo.current }); setKhungTt((x) => (x === "cu" ? x : "ok")); }
      if (d?.type === "hbt-ban-nhap") { setKhungTt((d as { dung?: unknown }).dung === false ? "cu" : "ok"); return; }
      if (d?.type === "hbt-dang-hien") {
        // Chỉ nhận khi ô đang trống (đang hiện = chữ gốc); ô đã có chữ CMS thì cái đang hiện là chữ CMS.
        const t = d as unknown as Dong, dl = nay.current.data;
        datGocKhung(Object.fromEntries(O_DAU.filter((k) => typeof t[k] === "string" && t[k] && !String(dl[k] ?? "").trim()).map((k) => [k, t[k] as string])));
        return;
      }
      if (d?.type !== "hbt-cau" || !Array.isArray(d.cau)) return;
      const cau = d.cau.filter((x): x is string => typeof x === "string").slice(0, 5);
      const k = d.vung === "chan_trang" || d.vung === "menu" ? undefined : timCau(nay.current.o, cau, 1)[0];
      if (k?.o.khongSua) { setXa({ cau: cau[0] ?? "", ds: [{ noi: k.o.nhan, o: "", chu: "", mo: "", diem: 0, khongSua: k.o.khongSua }] }); khung.current?.scrollIntoView({ block: "nearest" }); }
      else if (k) { setXa(null); void mo(k.o.o); }
      else if (cau.length) void timXa(cau, d.vung);
      else if (d.anh && nay.current.o.some((x) => x.o.startsWith("hinh:"))) void mo(nay.current.o.find((x) => x.o.startsWith("hinh:"))!.o);
    };
    window.addEventListener("message", nhan);
    return () => window.removeEventListener("message", nhan);
  }, [goc, gui, iframeRef, mo, timXa]);
  useEffect(() => {
    if (!isLivePreviewing || !url || previewWindowType !== "iframe") return;
    setKhungTt("");
    const t = setTimeout(() => setKhungTt((x) => x || "im"), 20_000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ đếm lại khi bật khung hoặc đổi trang, không phải mỗi lần link ký lại
  }, [isLivePreviewing, previewWindowType, id, locale, Boolean(url)]);
  useEffect(() => {
    if (!isLivePreviewing) return;
    const vao = (e: FocusEvent) => {
      const ma = maOCua(e.target as Element | null), x = ma ? nay.current.o.find((k) => k.o === ma) : null;
      if (!x) return;
      // Chữ có {bien}: web đã điền giá trị → so bằng mẩu chữ cố định dài nhất.
      const mau = (s: string) => s.split(/\{[a-z_]+\}/).sort((a, b) => b.length - a.length)[0]!.trim();
      gui({ type: "hbt-sang", cau: [...x.nay, ...x.goc].map(mau).filter((s) => s.length > 1) });
    };
    document.addEventListener("focusin", vao);
    return () => document.removeEventListener("focusin", vao);
  }, [isLivePreviewing, gui]);

  if (!id) return null;
  const chip = cu === undefined ? null : dangChay ? { c: "chay", t: `Web đang dùng ${dangChay} ô từ CMS` } : { c: "goc", t: "Web đang dùng toàn bộ chữ gốc" };
  return (
    <div className="hbt-st" ref={khung} data-testid="thanh-sua-trang">
      <div className="hbt-st-dau">
        {chip && <span className={`hbt-chip hbt-chip--${chip.c}`} data-testid="st-chip">{chip.t}</span>}
        <span data-testid="st-dem">Đã sửa <b>{soSua}</b> trong {tong} ô</span>
        <span className="hbt-st-day" />
        {isLivePreviewEnabled && url && isLivePreviewing && previewWindowType === "iframe" && (
          <label className="hbt-st-che-do"><input type="checkbox" checked={sua} data-testid="st-che-do"
            onChange={(e) => { setSua(e.target.checked); gui({ type: "hbt-che-do", sua: e.target.checked }); }} /> Bấm câu trên web để sửa</label>)}
        {isLivePreviewEnabled && url && (
          <button type="button" className="hbt-nut hbt-st-xem" data-testid="st-xem" onClick={() => setIsLivePreviewing(!isLivePreviewing)}>
            {isLivePreviewing ? "Ẩn trang web" : "Xem web cạnh form"}</button>)}
      </div>

      {isLivePreviewing && previewWindowType === "iframe" && (khungTt === "cu" || khungTt === "im") && (
        <p className="hbt-st-khung" role="status" data-testid="st-khung">{khungTt === "cu"
          ? "Khung bên cạnh đang hiện bản đã xuất bản: bạn đã mở trang khác trong khung, hoặc link xem nháp hết hạn. "
          : `Khung web chưa trả lời. Kiểm tra ${goc ?? "địa chỉ web"} có mở được không; nếu mở được mà khung vẫn trắng thì CMS_URL, WEB_URL hoặc CMS_PREVIEW_SECRET ở hai dự án đang lệch nhau. `}
          <button type="button" className="hbt-nut" onClick={() => window.location.reload()}>Tải lại</button></p>)}

      <input type="search" className="hbt-st-tim" value={q} onChange={(e) => { setQ(e.target.value); setXa(null); }} data-testid="st-tim"
        placeholder="Dán câu bạn thấy trên web, hoặc gõ tên ô cần sửa" aria-label="Tìm ô bằng câu thấy trên web"
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (trongTrang[0] && !trongTrang[0].o.khongSua) void mo(trongTrang[0].o.o); else if (q.trim()) void timXa([q]); } }} />
      {q.trim() && (
        <ul className="hbt-st-kq" data-testid="st-ket-qua">
          {trongTrang.map(({ o: x }) => (
            <li key={x.o}>{x.khongSua ? <span><b>{x.nhan}</b><small>{x.khongSua}</small></span>
              : <button type="button" onClick={() => void mo(x.o)}><b>{x.nhan}</b><small>{x.nhom} · {(x.nay.length ? x.nay : x.goc).join(" · ").slice(0, 120)}</small></button>}</li>))}
          <li><button type="button" onClick={() => void timXa([q])} data-testid="st-tim-xa">{trongTrang.length ? "Không phải ô này? Tìm trên toàn site" : "Trang này không có câu đó. Tìm trên toàn site"}</button></li>
        </ul>)}
      {xa && <KetQuaXa xa={xa} dong={() => setXa(null)} />}

      {td.length > 0 && (
        <details className="hbt-st-td" data-testid="st-thay-doi">
          <summary>{td.length} thay đổi chưa lên web</summary>
          <ul>{td.map((x) => (
            <li key={x.o}><button type="button" onClick={() => void mo(x.o)}><b>{x.nhan}</b></button>
              <span className="hbt-st-truoc">{x.truoc}</span><span className="hbt-st-sau">{x.sau}</span></li>))}</ul>
        </details>)}
    </div>
  );
}

export function KetQuaXa({ xa, dong }: { xa: { cau: string; vung?: string; ds: NoiSua[] | null; loi?: boolean }; dong: () => void }) {
  return (
    <div className="hbt-st-xa" role="status" data-testid="tim-xa">
      <p><b>“{xa.cau.slice(0, 120)}”</b> <button type="button" className="hbt-st-dong" onClick={dong} aria-label="Đóng kết quả">✕</button></p>
      {xa.vung && VUNG[xa.vung] && <p>{VUNG[xa.vung]}</p>}
      {!xa.ds ? <p>Đang tìm trên toàn site…</p> : xa.loi ? <p role="alert">Chưa tìm được, bấm tìm lại lần nữa.</p> : xa.ds.length ? (
        <ul className="hbt-st-kq">{xa.ds.map((x, i) => (
          <li key={i}>{x.khongSua ? <span>{x.khongSua}</span> : <a href={x.mo}><b>{x.noi}{x.o ? ` · ${x.o}` : ""}</b><small>{x.chu}</small></a>}</li>))}</ul>
      ) : <p>CMS không có ô nào chứa câu này. Lời luận giải thì sửa ở <b>Quản trị web › Kho tri thức</b>; chữ của nút, ô nhập hoặc kết quả phép tính nằm trong code.</p>}
    </div>
  );
}
