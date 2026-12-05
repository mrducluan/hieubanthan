"use client";
// GN — giải nghĩa thuật ngữ bằng ngôn ngữ đời thường (chủ dự án yêu cầu 2026-10-02). Engine trả danh sách
// thuật ngữ có trong đoạn văn (tra từ điển KB, `thuat_ngu`); web chỉ gạch chân đúng các chữ đã khớp và hiện
// lời giải nghĩa — không tự tìm hay tự viết nghĩa.
import Link from "@/components/khung/Lien";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDuong } from "@/components/khung/NgonNgu";
import { banAnh } from "@/lib/duong-en";
import { taoChu } from "@/lib/chu-trang";
import { CHU_HOI_DAP } from "@/lib/chu/hoi-dap";
import { maNgonNguTrang } from "@/lib/ngon-ngu";

/** EN-ALL: Từ điển chưa có bản Anh → bản Anh không trỏ sang trang tiếng Việt (link hiện lại khi /tu-dien mở bản Anh). */
const coTuDien = (en: boolean) => !en || Boolean(banAnh("/tu-dien"));
import { useChuHoiDap } from "@/components/luan-giai/chu-bao-cao";

export interface ThuatNgu {
  ma: string;
  ten: string;
  han: string | null;
  mo_dun: string;
  de_hieu: string;
  vi_du: string | null;
  khop: string[];
}

function The({ t, children }: { t: ThuatNgu; children: ReactNode }) {
  const [mo, setMo] = useState(false);
  const [lechPhai, setLechPhai] = useState(false);
  const hd = useChuHoiDap();
  const d = useDuong();
  const goc = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!mo) return;
    const dong = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !goc.current?.contains(e.target as Node)) setMo(false);
    };
    document.addEventListener("mousedown", dong);
    document.addEventListener("keydown", dong);
    return () => { document.removeEventListener("mousedown", dong); document.removeEventListener("keydown", dong); };
  }, [mo]);
  const batTat = () => {
    if (!mo && typeof window !== "undefined") {
      const r = goc.current?.getBoundingClientRect();
      setLechPhai(Boolean(r && r.left > window.innerWidth / 2));
    }
    setMo((v) => !v);
  };
  return (
    <span ref={goc} className="relative inline">
      <button type="button" aria-expanded={mo} onClick={batTat} data-thuat-ngu={t.ma}
        className="cursor-help rounded-sm underline decoration-gold/60 decoration-dotted decoration-2 underline-offset-[3px] hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
        {children}
      </button>
      {mo && (
        <span role="tooltip" className={`absolute ${lechPhai ? "right-0" : "left-0"} top-full z-30 mt-1.5 block w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-surface p-3 text-left text-sm font-normal not-italic text-fg shadow-card`}>
          <span className="block font-semibold text-gold">{t.ten}{t.han && <span className="ml-1.5 font-normal text-fg-faint" lang="zh-Hant" style={{ fontFamily: "var(--font-han), serif" }}>{t.han}</span>}</span>
          <span className="mt-1 block leading-relaxed">{t.de_hieu}</span>
          {t.vi_du && <span className="mt-1 block text-fg-muted">{`${hd.c("vi_du")} `}{t.vi_du}</span>}
          {coTuDien(hd.en) && <Link href={d(`/tu-dien#${t.ma}`)} className="mt-1.5 block text-xs text-gold underline">{hd.c("xem_tu_dien")}</Link>}
        </span>
      )}
    </span>
  );
}

/** Các đoạn văn (tách bởi dòng trống) với thuật ngữ gạch chân — mỗi thuật ngữ chỉ gạch ở lần xuất hiện đầu tiên.
 *  `chieu` (HD-CS ý 3): cụm chữ trỏ về một mục của hình — gạch liền màu ngọc, bấm thì mục hình sáng lên; cụm vừa là thuật ngữ
 *  vừa trỏ về hình thì ưu tiên hình (lời giải nghĩa vẫn ở khung "Giải nghĩa thuật ngữ"). */
export function doanCoThuatNgu(van: string, ds: ThuatNgu[] | undefined, lopDoan?: (doan: string) => string,
                               chieu?: { theo: Map<string, string>; bam: (id: string) => void }): ReactNode[] {
  const doan = van.split("\n\n");
  const theoChu = new Map<string, ThuatNgu>();
  for (const t of ds ?? []) {
    // Phòng vệ lệch phiên bản (#421): nếu `thuat_ngu` chưa mở rộng (mảng mã chuỗi thay vì object) thì bỏ qua an toàn.
    if (!t || typeof t !== "object" || !Array.isArray(t.khop)) continue;
    for (const k of t.khop) theoChu.set(k, t);
  }
  const theoHinh = chieu?.theo ?? new Map<string, string>();
  const khoa = [...new Set([...theoChu.keys(), ...theoHinh.keys()])];
  if (!khoa.length) return doan.map((p, i) => <p key={i} className={cn("whitespace-pre-line", lopDoan?.(p))}>{p}</p>);
  const mau = new RegExp(`(?<![\\p{L}\\p{N}])(${khoa.sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{N}])`, "gu");
  const daGach = new Set<string>();
  return doan.map((p, i) => (
    <p key={i} className={cn("whitespace-pre-line", lopDoan?.(p))}>
      {p.split(mau).map((manh, j) => {
        if (j % 2 === 0) return manh;
        const id = theoHinh.get(manh);
        if (id && chieu && !daGach.has(`h:${id}`)) {
          daGach.add(`h:${id}`);
          return (
            <button key={j} type="button" onClick={() => chieu.bam(id)} data-chieu={id} aria-label={taoChu(CHU_HOI_DAP, null, maNgonNguTrang() === "vi" ? "vi" : "en")("xem_tren_hinh", { chu: manh })}
              className="rounded-sm text-fg underline decoration-jade/70 decoration-2 underline-offset-[3px] hover:bg-jade/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-jade">
              {manh}
            </button>
          );
        }
        const t = theoChu.get(manh);
        if (!t || daGach.has(t.ma)) return manh;
        daGach.add(t.ma);
        return <The key={j} t={t}>{manh}</The>;
      })}
    </p>
  ));
}

/** Khung "Giải nghĩa thuật ngữ" cuối câu trả lời / chương. */
export function KhungGiaiNghia({ ds, moSan = false }: { ds: ThuatNgu[] | undefined; moSan?: boolean }) {
  const hd = useChuHoiDap();
  const d = useDuong();
  if (!ds?.length) return null;
  return (
    <details open={moSan} className="group rounded-xl border border-line/70 bg-bg/30 px-4 py-2.5 text-sm" data-testid="giai-nghia">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-fg-muted marker:hidden hover:text-fg">
        <BookOpen className="size-4 text-gold" aria-hidden />
        {hd.en ? <>{hd.c("giai_nghia", { so: String(ds.length) })} <span className="text-xs text-fg-faint group-open:hidden">{hd.c("bam_mo")}</span></>
          : <>Giải nghĩa thuật ngữ ({ds.length}) <span className="text-xs text-fg-faint group-open:hidden">· bấm để mở</span></>}
      </summary>
      <dl className="mt-2.5 space-y-2.5">
        {ds.map((t) => (
          <div key={t.ma}>
            <dt className="font-semibold text-fg">
              {t.ten}{t.han && <span className="ml-1.5 font-normal text-fg-faint" lang="zh-Hant" style={{ fontFamily: "var(--font-han), serif" }}>{t.han}</span>}
            </dt>
            <dd className="leading-relaxed text-fg-muted">
              {t.de_hieu}{t.vi_du && <> <span className="text-fg-faint">{`${hd.c("vi_du")} `}{t.vi_du}</span></>}
              {coTuDien(hd.en) && <>{" "}<Link href={d(`/tu-dien#${t.ma}`)} className="text-xs text-gold underline">{hd.c("tu_dien")}</Link></>}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
