"use client";
// ND-6 — dải báo "đang xem bản nháp" trên mọi trang khi trình duyệt bật chế độ nháp từ nút "Xem trước" của CMS (layout chỉ
// hiện khi draft mode bật). Bài blog có dải riêng (BaiCms) → ẩn ở /blog/… để không lặp.
// CMS-10: trang đang nằm trong khung "xem trực tiếp" của CMS thì không hiện dải (CMS đã có thanh trạng thái), thay bằng bộ lắng nghe:
// CMS lưu nháp → làm mới trang tại chỗ; bấm một câu → báo CMS mở đúng ô; đang gõ ô nào → câu đó sáng lên.
import { Eye } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HAU_TO_DAI, HAU_TO_NGAN } from "@/lib/tieu-de-seo";
import { cacCau, khitNhat } from "@/lib/xem-truc-tiep";

const boHauTo = (t: string) => [HAU_TO_DAI, HAU_TO_NGAN].reduce((s, h) => (s.endsWith(h) ? s.slice(0, -h.length) : s), t);
const CHU_CSS = `
html[data-cms-sua] body *{cursor:pointer}
.cms-re{outline:2px dashed #C4800A!important;outline-offset:3px}
.cms-sang{outline:3px solid #12B59B!important;outline-offset:4px;border-radius:4px}`;
const THE_CHU = "h1,h2,h3,h4,p,li,a,button,span,dt,dd,summary,label,td,th,strong,em,figcaption,small,b,div";

function NgheCms({ goc }: { goc: string }) {
  const router = useRouter();
  const duong = usePathname() || "/";
  useEffect(() => {
    const cha = window.parent;
    const gui = (d: Record<string, unknown>) => cha.postMessage(d, goc);
    const html = document.documentElement;
    let sua = true, cho: ReturnType<typeof setTimeout> | undefined;
    const datSua = (v: boolean) => { sua = v; if (v) html.dataset.cmsSua = "1"; else delete html.dataset.cmsSua; };
    datSua(true);

    const chuCua = (e: Element) => (e as HTMLElement).innerText ?? e.textContent ?? "";
    let re: Element | null = null;
    const boRe = () => { re?.classList.remove("cms-re"); re = null; };
    const ren = (e: Event) => {
      if (!sua) return;
      const x = (e.target as Element | null)?.closest?.(THE_CHU);
      if (!x || x === re || !chuCua(x).trim() || chuCua(x).length > 400) return;
      boRe(); re = x; x.classList.add("cms-re");
    };
    const bam = (e: MouseEvent) => {
      if (!sua) return;
      e.preventDefault(); e.stopPropagation();
      const goc0 = e.target as Element | null;
      if (!goc0) return;
      const anh = goc0.closest("img,svg,picture");
      const chu: string[] = [];
      for (let x: Element | null = goc0; x && x !== document.body && chu.length < 8; x = x.parentElement) chu.push(chuCua(x));
      // Trang công cụ có <header> riêng bên trong <main> (chứa H1) → chỉ phần NGOÀI <main> mới là menu / chân trang của site.
      const vung = goc0.closest("main") ? "than" : goc0.closest("footer") ? "chan_trang" : goc0.closest("header,nav,aside") ? "menu" : "than";
      gui({ type: "hbt-cau", cau: cacCau(chu), vung, anh: Boolean(anh) });
    };
    // Chữ gốc của vài trang chỉ nằm trong component, sổ trang không có → báo CMS chữ đang hiện thật (CMS dùng khi ô đang trống).
    const baoDangHien = () => {
      const q = (s: string) => document.querySelector(s);
      const chu = (e: Element | null) => (e?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 400);
      gui({ type: "hbt-dang-hien", duong, h1: chu(q("main h1") ?? q("h1")), loi_dan: chu(q('[data-cms="loi_dan"]')),
        tieu_de_seo: boHauTo(document.title), mo_ta_seo: q('meta[name="description"]')?.getAttribute("content") ?? "" });
    };
    const sang = (cau: string[]) => {
      document.querySelectorAll(".cms-sang").forEach((x) => x.classList.remove("cms-sang"));
      const ds = [...document.querySelectorAll(THE_CHU)].filter((x) => x.getClientRects().length > 0);
      const chu = ds.map(chuCua);
      for (const c of cau) {
        const i = khitNhat(chu, c);
        if (i < 0) continue;
        ds[i]!.classList.add("cms-sang");
        ds[i]!.scrollIntoView({ block: "center", behavior: "auto" });
        return;
      }
    };
    const nhan = (e: MessageEvent) => {
      if (e.origin !== goc || !e.data || typeof e.data !== "object") return;
      const d = e.data as { type?: string; cau?: unknown; sua?: unknown };
      if (d.type === "payload-document-event") { clearTimeout(cho); cho = setTimeout(() => { router.refresh(); cho = setTimeout(baoDangHien, 1500); }, 150); }
      else if (d.type === "hbt-sang" && Array.isArray(d.cau)) sang(d.cau.filter((x): x is string => typeof x === "string").slice(0, 4));
      else if (d.type === "hbt-che-do") datSua(d.sua !== false);
    };
    window.addEventListener("message", nhan);
    document.addEventListener("click", bam, true);
    document.addEventListener("mouseover", ren, true);
    // Payload chỉ gửi tin sau khi khung báo sẵn sàng.
    gui({ type: "payload-live-preview", ready: true });
    gui({ type: "hbt-san-sang", duong });
    baoDangHien();
    return () => {
      clearTimeout(cho); boRe(); delete html.dataset.cmsSua;
      window.removeEventListener("message", nhan);
      document.removeEventListener("click", bam, true);
      document.removeEventListener("mouseover", ren, true);
    };
  }, [goc, router, duong]);
  return <style>{CHU_CSS}</style>;
}

export function DaiXemNhap({ gocCms }: { gocCms: string | null }) {
  const duong = usePathname() || "/";
  const [trongKhung, setTrongKhung] = useState(false);
  useEffect(() => setTrongKhung(window.parent !== window), []);
  if (trongKhung && gocCms) return <NgheCms goc={gocCms} />;
  if (duong.startsWith("/blog/")) return null;
  return (
    <div role="status" data-testid="dai-xem-nhap"
      className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-gold/50 bg-gold/15 px-4 py-2 text-center text-sm backdrop-blur">
      <span className="inline-flex items-center gap-2"><Eye className="size-4" aria-hidden /> Đang xem <b>bản nháp</b> từ CMS — người đọc chưa thấy bản này.</span>
      <a href={`/api/cms/thoat-xem-truoc?duong=${encodeURIComponent(duong)}`} className="text-gold underline">Thoát xem trước</a>
    </div>
  );
}
