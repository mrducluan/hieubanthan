"use client";
// BLOG-14 — ô tra nhỏ giữa bài blog (chủ dự án duyệt "tự cài theo môn" 29/11/2026). Máy chủ chèn mốc rỗng
// `[data-o-tra]` vào thân bài (lib/o-tra-blog.ts); sau khi hydrate, ô vẽ vào mốc bằng portal.
// Có hồ sơ trên máy → tự tra khi ô hiện ra (không phải gõ lại); không có → một ô nhập ngày / năm sinh.
// Engine tính qua route web; ngày sinh gõ ở đây KHÔNG lưu (không localStorage, không gửi đo lường) — chỉ mã loại ô.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "@/components/khung/Lien";
import { Sparkles } from "lucide-react";
import { postJson } from "@/lib/goi-api";
import { ngaySinhIso, useHoSo } from "@/lib/hoso";
import { docQuyUocDD } from "@/lib/quy-uoc-dd";
import { ghi } from "@/lib/do-luong";
import { TRANG_CUNG, type LoaiOTra } from "@/lib/o-tra-blog";
import { THAN_BAI_ID } from "@/components/blog/KhungBaiDoc";

type DauVao = { ngay: number; thang: number; nam: number; gioi?: "nam" | "nu" };
type KetQua = { dong: string; phu?: string; lien: { nhan: string; duong: string }[] };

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

async function tra(loai: LoaiOTra, d: DauVao, namXem: number): Promise<KetQua> {
  const iso = ngaySinhIso(d);
  if (loai === "so_chu_dao") {
    const r = await postJson<{ duong_doi: number }>("/api/thanso/chu-ky",
      { ngay: d.ngay, thang: d.thang, nam: d.nam, tu_nam: namXem, den_nam: namXem, quy_uoc_duong_doi: docQuyUocDD() });
    return { dong: `Số chủ đạo (đường đời) của bạn: ${r.duong_doi}.`,
      lien: [{ nhan: `Đọc số chủ đạo ${r.duong_doi}`, duong: `/than-so/y-nghia-so/so-${r.duong_doi}` }, { nhan: "Xem đủ bốn con số", duong: "/than-so" }] };
  }
  if (loai === "cung_hoang_dao") {
    const r = await postJson<{ cau: string; giap_ranh: boolean; cung: { slug: string; ten: string } | null }>("/api/chiem-tinh/cung-hoang-dao", { ngay: iso });
    return { dong: r.cau, phu: r.giap_ranh ? "Bạn sinh sát ngày chuyển cung — cần giờ sinh để biết chắc." : undefined,
      lien: [...(r.cung ? [{ nhan: `Đọc về cung ${r.cung.ten}`, duong: `/chiem-tinh/cung-hoang-dao/${r.cung.slug}` }] : []), { nhan: "Lập bản đồ sao", duong: "/chiem-tinh" }] };
  }
  if (loai === "nam_theo_tuoi") {
    const r = await postJson<{ tra_loi_nhanh: string; tam_tai: unknown; kim_lau: unknown }>("/api/tuoi/sao-han",
      { nam: namXem, nam_sinh: d.nam, gioi_tinh: d.gioi ?? "nam" });
    const them = [r.tam_tai ? "năm này vào Tam tai" : "", r.kim_lau ? "phạm Kim lâu" : ""].filter(Boolean).join(", ");
    return { dong: r.tra_loi_nhanh, phu: them ? `Theo tục: ${them} — xem cách dân gian thường làm ở trang năm theo tuổi.` : undefined,
      lien: [{ nhan: `Năm ${namXem} của tuổi ${d.nam}`, duong: `/nam/${namXem}/tuoi-${d.nam}` }, { nhan: `Sao hạn ${namXem}`, duong: `/xem-sao-han/${namXem}` }] };
  }
  const r = await postJson<{ quai: string; nhom: string; huong_cat: string[] }>("/api/phongthuy/menh-quai", { birth_date: iso, gender: d.gioi ?? "nam" });
  const trang = TRANG_CUNG[r.quai];
  return { dong: `Cung ${r.quai} (${r.nhom}) — bốn hướng hợp: ${r.huong_cat.join(", ")}.`,
    lien: [...(trang ? [{ nhan: `Đọc về cung ${r.quai}`, duong: `/phong-thuy/huong-hop-tuoi/${trang}` }] : []), { nhan: "Đo hướng nhà của bạn", duong: "/phong-thuy" }] };
}

function O({ loai, namXem }: { loai: LoaiOTra; namXem: number }) {
  const hs = useHoSo();
  const goc = useRef<HTMLElement>(null);
  const [thay, setThay] = useState(false);
  const [kq, setKq] = useState<KetQua | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dang, setDang] = useState(false);
  const [tuHoSo, setTuHoSo] = useState(false);
  const [ngay, setNgay] = useState(""), [nam, setNam] = useState(""), [gioi, setGioi] = useState<"nam" | "nu">("nam");
  const can = CAN[loai];

  useEffect(() => {
    const el = goc.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setThay(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const chay = async (d: DauVao, laHoSo: boolean) => {
    setDang(true); setLoi(null);
    try { setKq(await tra(loai, d, namXem)); setTuHoSo(laHoSo); ghi("chart_interacted", { mo_dun: "blog", kind: "o_tra", loai, tu_ho_so: laHoSo }); }
    catch (e) { setLoi(e instanceof Error ? e.message : "Chưa tra được lúc này."); }
    finally { setDang(false); }
  };

  // Có hồ sơ (đủ thứ ô cần) → tự tra khi ô hiện ra.
  useEffect(() => {
    if (!thay || kq || dang || !hs) return;
    if (can.gioi && !hs.gioi_tinh) return;
    void chay({ ngay: hs.ngay, thang: hs.thang, nam: hs.nam, gioi: hs.gioi_tinh }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thay, hs]);

  const gui = (e: React.FormEvent) => {
    e.preventDefault();
    if (can.ngay) {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ngay);
      if (!m) { setLoi("Chọn ngày sinh (dương lịch)."); return; }
      void chay({ nam: Number(m[1]), thang: Number(m[2]), ngay: Number(m[3]), gioi }, false);
    } else {
      const n = Number(nam);
      if (!(n >= 1920 && n <= namXem)) { setLoi("Nhập năm sinh, ví dụ 1990."); return; }
      void chay({ nam: n, thang: 6, ngay: 15, gioi }, false);
    }
  };

  return (
    <aside ref={goc} aria-label="Tra nhanh" data-testid="o-tra" data-loai={loai}
      className="not-prose my-8 rounded-2xl border border-gold/40 bg-gold/5 p-5">
      <p className="eyebrow inline-flex items-center gap-1.5"><Sparkles className="size-3.5" aria-hidden /> Thử ngay</p>
      <p className="mt-1 text-lg font-medium text-fg">{TIEU_DE[loai]}</p>
      {kq ? (
        <div className="mt-3 space-y-2" aria-live="polite">
          <p className="text-fg">{kq.dong}</p>
          {kq.phu && <p className="text-sm text-fg-muted">{kq.phu}</p>}
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {kq.lien.map((l) => <Link key={l.duong} href={l.duong} className="text-gold underline underline-offset-4">{l.nhan} →</Link>)}
            <button type="button" onClick={() => setKq(null)} className="text-fg-faint underline underline-offset-4">
              {tuHoSo ? "Tra cho người khác" : "Tra ngày khác"}
            </button>
          </p>
        </div>
      ) : (
        <form onSubmit={gui} className="mt-3 flex flex-wrap items-end gap-3">
          {can.ngay ? (
            <label className="text-sm text-fg-muted">Ngày sinh (dương lịch)
              <input type="date" value={ngay} onChange={(e) => setNgay(e.target.value)} min="1920-01-01" max={`${namXem}-12-31`}
                className="mt-1 block rounded-xl border border-line bg-bg px-3 py-2 text-fg" />
            </label>
          ) : (
            <label className="text-sm text-fg-muted">Năm sinh
              <input inputMode="numeric" value={nam} onChange={(e) => setNam(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="1990"
                className="mt-1 block w-28 rounded-xl border border-line bg-bg px-3 py-2 text-fg" />
            </label>
          )}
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
          <button type="submit" disabled={dang} className="rounded-xl bg-gold px-4 py-2 font-medium text-bg disabled:opacity-60">
            {dang ? "Đang tra…" : "Xem ngay"}
          </button>
          {loi && <p role="alert" className="w-full text-sm text-amber-300">{loi}</p>}
          <p className="w-full text-xs text-fg-faint">Không lưu ngày sinh. Tính từ kho tri thức, để tham khảo.</p>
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
