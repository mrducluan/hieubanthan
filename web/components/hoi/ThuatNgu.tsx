"use client";
// GN — giải nghĩa thuật ngữ bằng ngôn ngữ đời thường (chủ dự án yêu cầu 2026-10-02). Engine trả danh sách
// thuật ngữ có trong đoạn văn (tra từ điển KB, `thuat_ngu`); web chỉ gạch chân đúng các chữ đã khớp và hiện
// lời giải nghĩa — không tự tìm hay tự viết nghĩa.
import { phuHien } from "@/lib/phu-hien";
import Link from "@/components/khung/Lien";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCoTrang, useDuong } from "@/components/khung/NgonNgu";
import { banAnh } from "@/lib/duong-en";
import { taoChu } from "@/lib/chu-trang";
import { CHU_HOI_DAP } from "@/lib/chu/hoi-dap";
import { maNgonNguTrang } from "@/lib/ngon-ngu";
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { viTriNoi, type ViTri } from "@/lib/vi-tri-noi";

/** EN-ALL: Từ điển chưa có bản Anh → bản Anh không trỏ sang trang tiếng Việt (link hiện lại khi /tu-dien mở bản Anh). */
const coTuDien = (en: boolean) => !en || Boolean(banAnh("/tu-dien"));
import { useChuHoiDap } from "@/components/luan-giai/chu-bao-cao";

/** Tên chữ Hán đứng cạnh tên là thừa khi trang đã viết bằng chữ Hán (bản giản thể sẽ in cùng một tên hai lần). */
const hienHan = (t: { ten: string; han: string | null }) => !!t.han && !t.ten.includes(t.han) && !/^\p{Script=Han}/u.test(t.ten);

export interface ThuatNgu {
  ma: string;
  ten: string;
  han: string | null;
  mo_dun: string;
  de_hieu: string;
  vi_du: string | null;
  khop: string[];
}

/** Hộp giải nghĩa hiện ở TẦNG TRÊN CÙNG của trang (portal vào <body>, `position: fixed`): không bị khung cha có overflow
 *  hidden cắt (.glass), không nằm dưới đoạn văn sau (mỗi bước / mục tạo stacking context riêng), không vướng bẫy `fixed`
 *  trong phần tử có backdrop-filter. Vị trí do `viTriNoi` (hàm thuần, có test): lề 16px hai bên, lật lên trên khi sát
 *  đáy hoặc thanh tab dưới. HARNESS: e2e/cong-bo-cuc.spec.ts kiểm hộp nằm trọn màn hình và không bị che. */
function The({ t, children }: { t: ThuatNgu; children: ReactNode }) {
  const [mo, setMo] = useState(false);
  const [vt, setVt] = useState<ViTri | null>(null);
  const hd = useChuHoiDap();
  const d = useDuong(), coTrang = useCoTrang();
  const id = useId();
  const nut = useRef<HTMLButtonElement>(null);
  const hop = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!mo) return;
    const dong = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) { if (e.key === "Escape") { setMo(false); nut.current?.focus(); } return; }
      const o = e.target as Node;
      if (!nut.current?.contains(o) && !hop.current?.contains(o)) setMo(false);
    };
    document.addEventListener("mousedown", dong);
    document.addEventListener("keydown", dong);
    return () => { document.removeEventListener("mousedown", dong); document.removeEventListener("keydown", dong); };
  }, [mo]);
  useLayoutEffect(() => {
    if (!mo) { setVt(null); return; }
    const dat = () => {
      const ds = nut.current?.getClientRects();
      if (!ds?.length || !hop.current) return;
      const dau = ds[0]!, cuoi = ds[ds.length - 1]!;   // ds.length > 0 đã kiểm ở trên
      // Vùng thật sự nhìn thấy: dưới thanh đầu trang (dính), trên thanh tab dưới của điện thoại.
      const tab = document.querySelector<HTMLElement>("[data-thanh-duoi]")?.getBoundingClientRect();
      const day = tab && tab.height > 0 && tab.top < window.innerHeight ? tab.top : window.innerHeight;
      const dau_trang = document.querySelector<HTMLElement>("header")?.getBoundingClientRect();
      const dinh = dau_trang && dau_trang.bottom > 0 ? dau_trang.bottom : 0;
      setVt(viTriNoi({ trai: dau.left, tren: dau.top, duoi: cuoi.bottom },
        { rong: hop.current.offsetWidth, cao: hop.current.offsetHeight },
        { khung: document.documentElement.clientWidth, day, dinh }));
    };
    dat();
    window.addEventListener("resize", dat);
    window.addEventListener("scroll", dat, { capture: true, passive: true });
    return () => { window.removeEventListener("resize", dat); window.removeEventListener("scroll", dat, { capture: true }); };
  }, [mo]);
  return (
    <>
      <button ref={nut} type="button" aria-expanded={mo} aria-controls={mo ? id : undefined} onClick={() => setMo((v) => !v)} data-thuat-ngu={t.ma}
        className="cursor-help rounded-sm underline decoration-gold/60 decoration-dotted decoration-2 underline-offset-[3px] hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
        {children}
      </button>
      {mo && createPortal(
        // Lần vẽ đầu chưa có vị trí: đặt ẩn (visibility) để đo kích thước, rồi mới hiện đúng chỗ — không nháy.
        <span ref={hop} id={id} role="tooltip" data-thuat-ngu-hop={t.ma}
          style={{ left: vt?.left ?? 0, top: vt?.top ?? 0, visibility: vt ? "visible" : "hidden" }}
          className="glass-read fixed z-50 block w-72 max-w-[calc(100vw-2rem)] rounded-2xl p-3.5 text-left text-sm font-normal not-italic text-fg backdrop-blur-xl">
          <span className="block font-semibold text-gold">{t.ten}{hienHan(t) && <ChuHan className="ml-1.5 font-normal text-fg-faint">{t.han}</ChuHan>}</span>
          <span className="mt-1 block leading-relaxed">{t.de_hieu}</span>
          {t.vi_du && <span className="mt-1 block text-fg-muted">{`${hd.c("vi_du")} `}{t.vi_du}</span>}
          {coTuDien(hd.en) && coTrang("/tu-dien") && <Link href={d(`/tu-dien#${t.ma}`)} className="mt-1.5 block text-xs text-gold underline">{hd.c("xem_tu_dien")}</Link>}
        </span>,
        document.body,
      )}
    </>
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
            <button key={j} type="button" onClick={() => chieu.bam(id)} data-chieu={id} aria-label={taoChu(CHU_HOI_DAP, phuHien("hoi_dap") ?? null, maNgonNguTrang() === "vi" ? "vi" : "en")("xem_tren_hinh", { chu: manh })}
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
  const d = useDuong(), coTrang = useCoTrang();
  if (!ds?.length) return null;
  return (
    <details open={moSan} className="group rounded-xl border border-line/70 bg-surface-2/60 px-4 py-2.5 text-sm" data-testid="giai-nghia">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-fg-muted marker:hidden hover:text-fg">
        <BookOpen className="size-4 text-gold" aria-hidden />
        {hd.en ? <>{hd.c("giai_nghia", { so: String(ds.length) })} <span className="text-xs text-fg-faint group-open:hidden">{hd.c("bam_mo")}</span></>
          : <>Giải nghĩa thuật ngữ ({ds.length}) <span className="text-xs text-fg-faint group-open:hidden">· bấm để mở</span></>}
      </summary>
      <dl className="mt-2.5 space-y-2.5">
        {ds.map((t) => (
          <div key={t.ma}>
            <dt className="font-semibold text-fg">
              {t.ten}{hienHan(t) && <ChuHan className="ml-1.5 font-normal text-fg-faint">{t.han}</ChuHan>}
            </dt>
            <dd className="leading-relaxed text-fg-muted">
              {t.de_hieu}{t.vi_du && <> <span className="text-fg-faint">{`${hd.c("vi_du")} `}{t.vi_du}</span></>}
              {coTuDien(hd.en) && coTrang("/tu-dien") && <>{" "}<Link href={d(`/tu-dien#${t.ma}`)} className="text-xs text-gold underline">{hd.c("tu_dien")}</Link></>}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
