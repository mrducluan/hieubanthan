"use client";
// BLOG-14 — ô tra nhỏ giữa bài blog (chủ dự án duyệt "tự cài theo môn" 29/11/2026). Máy chủ chèn mốc rỗng
// `[data-o-tra]` vào thân bài (lib/o-tra-blog.ts); sau khi hydrate, ô vẽ vào mốc bằng portal.
// Có hồ sơ trên máy → tự tra khi ô hiện ra (không phải gõ lại); không có → ô nhập ngày / tháng / năm (luôn đúng thứ tự
// ngày trước — ô date của trình duyệt có máy hiện mm/dd). Kết quả: một điểm nhìn lớn (con số, ký hiệu cung, sao hạn,
// la bàn 8 hướng) + một câu + một nút chính. Engine tính qua route web; ngày sinh gõ ở đây KHÔNG lưu, không gửi đo lường.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "@/components/khung/Lien";
import { ArrowRight, Sparkles } from "lucide-react";
import { postJson } from "@/lib/goi-api";
import { ngayHopLe, ngaySinhIso, tenGoi, useHoSo } from "@/lib/hoso";
import { docQuyUocDD } from "@/lib/quy-uoc-dd";
import { ghi } from "@/lib/do-luong";
import { TRANG_CUNG, type LoaiOTra } from "@/lib/o-tra-blog";
import { THAN_BAI_ID } from "@/components/blog/KhungBaiDoc";

type DauVao = { ngay: number; thang: number; nam: number; gioi?: "nam" | "nu"; /** chỉ nhập năm sinh (ngày/tháng giả) */ chiNam?: boolean };
type Lien = { nhan: string; duong: string };
type KetQua = { diem: ReactNode; dong: string; phu?: string; chinh: Lien; them?: Lien };

const TIEU_DE: Record<LoaiOTra, string> = {
  so_chu_dao: "Số chủ đạo của bạn là số mấy?",
  cung_hoang_dao: "Bạn thuộc cung hoàng đạo nào?",
  nam_theo_tuoi: "Năm tới của tuổi bạn thế nào?",
  huong_hop_tuoi: "Tuổi bạn hợp hướng nào?",
};
/** Ô cần gì: ngày sinh đủ (số chủ đạo, cung hoàng đạo, cung phi — đổi năm ở Lập xuân) hay chỉ năm sinh; có cần giới tính. */
const CAN: Record<LoaiOTra, { ngay: boolean; gioi: boolean }> = {
  so_chu_dao: { ngay: true, gioi: false }, cung_hoang_dao: { ngay: true, gioi: false },
  nam_theo_tuoi: { ngay: false, gioi: true }, huong_hop_tuoi: { ngay: true, gioi: true },
};

const HUONG8 = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];
const NGAN: Record<string, string> = { "Bắc": "B", "Đông Bắc": "ĐB", "Đông": "Đ", "Đông Nam": "ĐN", "Nam": "N", "Tây Nam": "TN", "Tây": "T", "Tây Bắc": "TB" };

/** La bàn 8 hướng, Bắc ở trên; ô vàng = hướng hợp (engine trả `huong_cat`). Chỉ vẽ, không tính. */
function LaBan({ tot }: { tot: string[] }) {
  const r = 46, ri = 20;
  const diem = (g: number, rr: number) => [50 + rr * Math.sin((g * Math.PI) / 180), 50 - rr * Math.cos((g * Math.PI) / 180)];
  return (
    <svg viewBox="0 0 100 100" className="size-24" role="img" aria-label={`Bốn hướng hợp: ${tot.join(", ")}`}>
      {HUONG8.map((h, i) => {
        const a = i * 45 - 22.5, b = i * 45 + 22.5;
        const [x1, y1] = diem(a, r), [x2, y2] = diem(b, r), [x3, y3] = diem(b, ri), [x4, y4] = diem(a, ri);
        const [tx, ty] = diem(i * 45, 33);
        const hop = tot.includes(h);
        return (
          <g key={h}>
            <path d={`M${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2} L${x3},${y3} A${ri},${ri} 0 0 0 ${x4},${y4} Z`}
              fill={hop ? "rgb(var(--gold) / 0.85)" : "rgb(var(--fg) / 0.06)"} stroke="rgb(var(--bg))" strokeWidth="1.2" />
            <text x={tx} y={(ty ?? 0) + 2.6} textAnchor="middle" fontSize="7.5" fontWeight={hop ? 700 : 500}
              fill={hop ? "rgb(var(--bg))" : "rgb(var(--fg) / 0.6)"}>{NGAN[h]}</text>
          </g>
        );
      })}
      <circle cx="50" cy="50" r="5" fill="rgb(var(--gold))" />
    </svg>
  );
}

const O_DIEM = "flex size-24 shrink-0 items-center justify-center rounded-2xl border border-gold/50 bg-gold/10 text-center";

async function tra(loai: LoaiOTra, d: DauVao, namXem: number): Promise<KetQua> {
  const iso = ngaySinhIso(d);
  if (loai === "so_chu_dao") {
    const r = await postJson<{ duong_doi: number }>("/api/thanso/chu-ky",
      { ngay: d.ngay, thang: d.thang, nam: d.nam, tu_nam: namXem, den_nam: namXem, quy_uoc_duong_doi: docQuyUocDD() });
    return {
      diem: <span className={`${O_DIEM} font-serif text-5xl font-semibold`} aria-hidden><span className="chu-sao">{r.duong_doi}</span></span>,
      dong: `Số chủ đạo (đường đời) của bạn là ${r.duong_doi} — con số nói về hướng đi lớn của cả đời.`,
      chinh: { nhan: `Đọc số chủ đạo ${r.duong_doi}`, duong: `/than-so/y-nghia-so/so-${r.duong_doi}` },
      them: { nhan: "Xem đủ bốn con số", duong: "/than-so" },
    };
  }
  if (loai === "cung_hoang_dao") {
    const r = await postJson<{ cau: string; giap_ranh: boolean; cung: { slug: string; ten: string; ky_hieu: string; khoang_thuong: string } | null }>(
      "/api/chiem-tinh/cung-hoang-dao", { ngay: iso });
    return {
      diem: r.cung ? <span className={`${O_DIEM} flex-col text-gold`} aria-hidden><span className="text-4xl leading-none">{r.cung.ky_hieu}</span>
        <span className="mt-1 text-xs text-fg-muted">{r.cung.khoang_thuong}</span></span> : null,
      dong: r.cau,
      phu: r.giap_ranh ? "Bạn sinh sát ngày chuyển cung — cần giờ sinh để biết chắc." : undefined,
      chinh: r.cung ? { nhan: `Đọc về cung ${r.cung.ten}`, duong: `/chiem-tinh/cung-hoang-dao/${r.cung.slug}` } : { nhan: "Lập bản đồ sao", duong: "/chiem-tinh" },
      them: r.cung ? { nhan: "Lập bản đồ sao đủ", duong: "/chiem-tinh" } : undefined,
    };
  }
  if (loai === "nam_theo_tuoi") {
    // Có ngày + tháng → engine tự xét sinh trước Tết (năm âm là năm trước); chỉ có năm → lấy năm đã nhập.
    const r = await postJson<{ nguoi: { can_chi: string; nam_am?: number }; tuoi_mu: number; sao: { ten: string; nghia: string }; han: { ten: string };
      tam_tai: unknown; kim_lau: unknown }>("/api/tuoi/sao-han", { nam: namXem, nam_sinh: d.nam, gioi_tinh: d.gioi ?? "nam",
        ...(d.chiNam ? {} : { thang_sinh: d.thang, ngay_sinh: d.ngay }) });
    const ns = r.nguoi.nam_am ?? d.nam;
    const co = [r.tam_tai ? "Tam tai" : "", r.kim_lau ? "Kim lâu" : ""].filter(Boolean);
    return {
      diem: <span className={`${O_DIEM} flex-col px-2`} aria-hidden>
        <span className="text-[0.65rem] uppercase tracking-[0.12em] text-fg-faint">Sao</span>
        <span className="font-serif text-lg leading-tight text-gold">{r.sao.ten}</span>
        <span className="mt-1 text-[0.65rem] uppercase tracking-[0.12em] text-fg-faint">Hạn {r.han.ten}</span></span>,
      dong: `Tuổi ${r.nguoi.can_chi} (${r.tuoi_mu} tuổi mụ) năm ${namXem}: ${r.sao.nghia}`,
      phu: co.length ? `Theo tục năm này còn gặp ${co.join(" và ")} — xem dân gian thường làm gì ở trang năm theo tuổi.`
        : "Năm này không gặp Tam tai, không phạm Kim lâu. Sao hạn là tập quán, không tính từ lá số.",
      chinh: { nhan: `Năm ${namXem} của tuổi ${ns}`, duong: `/nam/${namXem}/tuoi-${ns}` },
      them: { nhan: `Sao hạn ${namXem} theo tuổi`, duong: `/xem-sao-han/${namXem}` },
    };
  }
  const r = await postJson<{ quai: string; nhom: string; huong_cat: string[] }>("/api/phongthuy/menh-quai", { birth_date: iso, gender: d.gioi ?? "nam" });
  const trang = TRANG_CUNG[r.quai];
  return {
    diem: <span className="shrink-0"><LaBan tot={r.huong_cat} /></span>,
    dong: `Cung ${r.quai} (${r.nhom}). Bốn hướng hợp: ${r.huong_cat.join(", ")} — hợp đặt cửa, bàn làm việc, đầu giường.`,
    chinh: trang ? { nhan: `Đọc về cung ${r.quai}`, duong: `/phong-thuy/huong-hop-tuoi/${trang}` } : { nhan: "Đo hướng nhà", duong: "/phong-thuy" },
    them: trang ? { nhan: "Đo hướng nhà của bạn", duong: "/phong-thuy" } : undefined,
  };
}

const O_NHAP = "mt-1 block rounded-xl border border-line bg-bg px-3 py-2 text-center text-fg tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";

function O({ loai, namXem }: { loai: LoaiOTra; namXem: number }) {
  const hs = useHoSo();
  const goc = useRef<HTMLElement>(null);
  const [thay, setThay] = useState(false);
  const [kq, setKq] = useState<KetQua | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dang, setDang] = useState(false);
  const [cuaAi, setCuaAi] = useState<string | null>(null);
  const [ng, setNg] = useState(""), [th, setTh] = useState(""), [nam, setNam] = useState(""), [gioi, setGioi] = useState<"nam" | "nu">("nam");
  const can = CAN[loai];

  useEffect(() => {
    const el = goc.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setThay(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const chay = async (d: DauVao, ten: string | null) => {
    setDang(true); setLoi(null);
    try { setKq(await tra(loai, d, namXem)); setCuaAi(ten); ghi("chart_interacted", { mo_dun: "blog", kind: "o_tra", loai, tu_ho_so: Boolean(ten) }); }
    catch (e) { setLoi(e instanceof Error ? e.message : "Chưa tra được lúc này."); }
    finally { setDang(false); }
  };

  // Có hồ sơ (đủ thứ ô cần) → tự tra khi ô hiện ra.
  useEffect(() => {
    if (!thay || kq || dang || !hs) return;
    if (can.gioi && !hs.gioi_tinh) return;
    void chay({ ngay: hs.ngay, thang: hs.thang, nam: hs.nam, gioi: hs.gioi_tinh }, tenGoi(hs));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thay, hs]);

  const gui = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(nam);
    if (!(n >= 1920 && n <= namXem)) { setLoi("Nhập năm sinh 4 chữ số, ví dụ 1990."); return; }
    if (can.ngay) {
      const d = Number(ng), t = Number(th);
      if (!ngayHopLe(d, t, n)) { setLoi("Ngày sinh chưa đúng — kiểm lại ngày và tháng (dương lịch)."); return; }
      void chay({ nam: n, thang: t, ngay: d, gioi }, null);
    } else void chay({ nam: n, thang: 6, ngay: 15, gioi, chiNam: true }, null);
  };
  const so = (set: (v: string) => void, max: number) => (e: React.ChangeEvent<HTMLInputElement>) => set(e.target.value.replace(/\D/g, "").slice(0, max));

  return (
    <aside ref={goc} aria-label="Tra nhanh" data-testid="o-tra" data-loai={loai}
      className="not-prose my-8 rounded-2xl border border-gold/40 bg-gold/5 p-5 sm:p-6">
      <p className="eyebrow inline-flex items-center gap-1.5"><Sparkles className="size-3.5" aria-hidden />
        {kq && cuaAi ? `Theo hồ sơ của ${cuaAi}` : "Thử ngay — 10 giây"}</p>
      <p className="mt-1 text-lg font-medium text-fg">{TIEU_DE[loai]}</p>
      {kq ? (
        <div className="mt-4" aria-live="polite" data-testid="o-tra-kq">
          <div className="flex items-start gap-4">
            {kq.diem}
            <div className="min-w-0 space-y-1.5">
              <p className="text-fg">{kq.dong}</p>
              {kq.phu && <p className="text-sm text-fg-muted">{kq.phu}</p>}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href={kq.chinh.duong} className="btn-primary-v2 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold !no-underline transition-all">
              {kq.chinh.nhan} <ArrowRight className="size-4" aria-hidden />
            </Link>
            {kq.them && <Link href={kq.them.duong} className="text-sm text-gold underline underline-offset-4">{kq.them.nhan}</Link>}
            <button type="button" onClick={() => { setKq(null); setCuaAi(null); }} className="text-sm text-fg-faint underline underline-offset-4">
              {cuaAi ? "Tra cho người khác" : "Tra ngày khác"}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={gui} className="mt-3 flex flex-wrap items-end gap-3">
          {can.ngay && (
            <>
              <label className="text-sm text-fg-muted">Ngày
                <input id="o-tra-ngay" inputMode="numeric" value={ng} onChange={so(setNg, 2)} placeholder="12" className={`${O_NHAP} w-16`} />
              </label>
              <label className="text-sm text-fg-muted">Tháng
                <input id="o-tra-thang" inputMode="numeric" value={th} onChange={so(setTh, 2)} placeholder="5" className={`${O_NHAP} w-16`} />
              </label>
            </>
          )}
          <label className="text-sm text-fg-muted">Năm sinh
            <input id="o-tra-nam" inputMode="numeric" value={nam} onChange={so(setNam, 4)} placeholder="1990" className={`${O_NHAP} w-24`} />
          </label>
          {can.gioi && (
            <fieldset className="text-sm text-fg-muted">
              <legend>Giới tính</legend>
              <div className="mt-1 flex gap-2">
                {(["nam", "nu"] as const).map((g) => (
                  <button key={g} type="button" aria-pressed={gioi === g} onClick={() => setGioi(g)}
                    className={`rounded-xl border px-3 py-2 ${gioi === g ? "border-gold bg-gold/15 text-fg" : "border-line text-fg-muted"}`}>
                    {g === "nam" ? "Nam" : "Nữ"}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <button type="submit" disabled={dang} className="btn-primary-v2 rounded-xl px-4 py-2 font-semibold transition-all disabled:opacity-60">
            {dang ? "Đang tra…" : "Xem ngay"}
          </button>
          {loi && <p role="alert" className="w-full text-sm text-gold">{loi}</p>}
          <p className="w-full text-xs text-fg-faint">{can.ngay ? "Dương lịch." : "Năm âm lịch: sinh tháng 1–2 trước Tết thì nhập năm trước."} Không lưu ngày sinh — tính xong là thôi.</p>
        </form>
      )}
    </aside>
  );
}

/** Vẽ ô vào mốc `[data-o-tra]` của thân bài (máy chủ đã chèn). Không có mốc → không vẽ gì. */
export function OTraBlog({ loai, namXem }: { loai: LoaiOTra; namXem: number }) {
  const [cho, setCho] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(`#${THAN_BAI_ID} [data-o-tra]`);
    if (el) { el.replaceChildren(); setCho(el); }
  }, []);
  return cho ? createPortal(<O loai={loai} namXem={namXem} />, cho) : null;
}
