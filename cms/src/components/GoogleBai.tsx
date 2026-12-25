"use client";
// CMS-15 — cột phải, ngay dưới Kiểm định: Google đang hiện bài này bao nhiêu lần, bao nhiêu người bấm, họ gõ câu gì, và điều đáng sửa.
// Câu tìm so với chữ ĐANG gõ trong form: thêm một mục trả lời câu nào thì dòng câu đó đổi ngay sang "có trong bài".
import { useAllFormFields, useDocumentInfo, useForm } from "@payloadcms/ui";
import { useEffect, useMemo, useState } from "react";
import { docLexical } from "../kiem-dinh/kiem-dinh";
import { duongMoiBai, khoaTu } from "../lib/ban-lam-viec.ts";
import { chuTuKhoa, nhanXet, viTriTrongBai, type ChiMuc, type TrangGoogle } from "../lib/google-bai.ts";

type Tra = { chi_muc?: ChiMuc | null; doc_luc?: string; so?: TrangGoogle | null; tu?: string; den?: string; slug?: string; slug_cu?: string[] | null; ngay_dang?: string; bai_khac?: Record<string, string>; chua_dang?: boolean; chua_noi?: boolean; loi?: string };
const CHO = { dau_de: "ở tiêu đề", trong_bai: "có trong bài", chua: "chưa có" } as const;
const vt = (n: number) => n.toLocaleString("vi", { maximumFractionDigits: 1 });
const ngay = (s = "") => s.split("-").reverse().slice(0, 2).join("/");

/** Ô SEO nằm ở tab khác: mở tab rồi đưa con trỏ tới ô, để người viết thấy ngay chỗ cần sửa. */
function moO(o: string) {
  [...document.querySelectorAll<HTMLButtonElement>(".tabs-field__tab-button")].find((n) => n.textContent?.includes("SEO"))?.click();
  setTimeout(() => { const e = document.getElementById(o); e?.scrollIntoView({ block: "center" }); e?.focus({ preventScroll: true }); }, 150);
}

export function GoogleBai() {
  const { id } = useDocumentInfo();
  const [fields, dispatch] = useAllFormFields();
  const { setModified } = useForm();
  const [d, setD] = useState<Tra | null>(null);
  const [lan, setLan] = useState(0);
  const [het, setHet] = useState(false);
  const [doi, setDoi] = useState("");
  useEffect(() => {
    if (!id) return;
    let bo = false;
    fetch(`/api/bai-viet/${id}/google${lan ? "?lai=1" : ""}`, { credentials: "include" })
      .then((r) => r.json()).catch(() => ({ loi: "Không kết nối được máy chủ." })).then((j: Tra) => { if (!bo) setD(j); });
    return () => { bo = true; };
  }, [id, lan]);

  const v = (k: string) => { const x = fields[k]?.value; return typeof x === "string" ? x : ""; };
  const nn = v("ngon_ngu") === "en" ? "en" as const : "vi" as const, khoa = v("tu_khoa_chinh"), than = fields.noi_dung?.value;
  const chu = useMemo(() => {
    const t = docLexical(than), hoi = Object.keys(fields).filter((k) => /^hoi_dap\.\d+\.cau_hoi$/.test(k)).map((k) => String(fields[k]?.value ?? ""));
    return { dau_de: [v("tieu_de"), v("meta.title"), ...t.tieuDe.map((x) => x.text), ...hoi], van: [v("mo_ta_ngan"), v("tra_loi_nhanh"), t.van].join("\n") };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, than]);

  if (!id || d?.chua_dang) return null;
  const than_ = () => {
    if (!d) return <p>Đang hỏi Google…</p>;
    if (d.loi) return <p>{d.chua_noi ? "Chưa nối Google Search Console. " : ""}{d.loi} <button type="button" onClick={() => { setD(null); setLan(lan + 1); }}>Đọc lại</button></p>;
    const b = { slug: d.slug ?? "", ngon_ngu: nn, tu_khoa_chinh: khoa, ngay_dang: d.ngay_dang, slug_cu: d.slug_cu };
    const s = d.so, nx = nhanXet(b, s ?? null, d.den ?? "", d.chi_muc);
    const giu = (tu: string) => { const x = d.bai_khac?.[khoaTu(tu)]; return x ? `bài “${x}”` : chuTuKhoa(tu, nn, duongMoiBai(b)); };
    const dat = (tu: string) => { dispatch({ type: "UPDATE", path: "tu_khoa_chinh", value: tu, initialValue: tu }); setModified(true); setDoi(tu); moO("field-tu_khoa_chinh"); };
    const so = (ten: string, nay: string, truoc?: string) => <div><strong>{nay}</strong><span>{ten}</span>{truoc !== undefined && <small>trước đó {truoc}</small>}</div>;
    return (
      <>
        {s && s.hien > 0 && <div className="hbt-gg-so">
          {so("lượt hiện", s.hien.toLocaleString("vi"), s.truoc?.hien.toLocaleString("vi"))}
          {so("lượt bấm", s.bam.toLocaleString("vi"), s.truoc?.bam.toLocaleString("vi"))}
          {so("vị trí", vt(s.vi_tri), s.truoc?.hien ? vt(s.truoc.vi_tri) : undefined)}
        </div>}
        {nx.map((x) => (
          <div key={x.ma} className="hbt-gg-nx" data-ma={x.ma} data-muc={x.muc}>
            <p>{x.chu}</p>{x.lam && <p className="hbt-gg-lam">{x.lam}</p>}
            {x.ma === "it_bam" && <button type="button" onClick={() => moO("field-meta__title")}>Mở ô tiêu đề SEO</button>}
            {x.tu && (giu(x.tu) ? <small>Câu này đang là từ khoá của {giu(x.tu)}: đặt link về đó, đừng đổi.</small>
              : <button type="button" onClick={() => dat(x.tu!)}>Lấy “{x.tu}” làm từ khoá chính</button>)}
          </div>))}
        {doi && <p role="status">Đã đổi từ khoá chính thành “{doi}”. Xem lại khung Kiểm định rồi xuất bản.</p>}
        {s && s.cau.length > 0 && <>
          <p className="hbt-gg-dau">Người ta gõ gì để gặp bài này</p>
          <ul>{s.cau.slice(0, het ? 20 : 6).map((c) => {
            const cho = viTriTrongBai(c.tu, chu, nn === "en");
            return <li key={c.tu} data-cho={cho}><span>{c.tu}</span><small>{c.hien} lần hiện, {c.bam} bấm, vị trí {vt(c.vi_tri)}</small><em>{CHO[cho]}</em></li>;
          })}</ul>
          {s.cau.length > 6 && <button type="button" onClick={() => setHet(!het)}>{het ? "Thu gọn" : `Xem thêm ${s.cau.length - 6} câu`}</button>}
        </>}
        <p className="hbt-gg-chan">Search Console {ngay(d.tu)} tới {ngay(d.den)}. Google giấu những câu ít người gõ nên danh sách có thể thiếu.
          {d.doc_luc && ` Đọc lúc ${new Date(d.doc_luc).toLocaleString("vi", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "numeric" })}.`}</p>
      </>
    );
  };
  return <details open className="hbt-sl-cot hbt-gg" data-testid="google-bai"><summary>Google nói gì về bài này</summary>{than_()}</details>;
}
