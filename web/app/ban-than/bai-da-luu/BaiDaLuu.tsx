"use client";
// LG-ĐS — danh sách + xem + xoá bài luận đã lưu (máy chủ: /api/luan-giai/luu, RLS chủ sở hữu). Bài mở ra hiện bằng
// CÙNG component với lúc vừa đọc (components/luan-giai/BaoCaoDoiSong) — không gọi lại engine.
import Link from "@/components/khung/Lien";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, BookOpenText, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KhungTai } from "@/components/khung/TieuDe";
import { BaoCaoDoiSongView } from "@/components/luan-giai/BaoCaoDoiSong";
import { laBaoCaoDoiSong } from "@/components/luan-giai/kieu";
import { ChanDungNet } from "@/components/chan-dung/ChanDungNet";
import { TrucQuan, type KhoiTrucQuan } from "@/components/hoi/TrucQuan";
import { ViSao } from "@/components/luan-giai/HopNoiBat";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TAI_KHOAN, TEN_MO_DUN_EN } from "@/lib/chu/tai-khoan";

/** HD-CS đợt 3 (ý 6) — câu trả lời hỏi đáp người dùng bấm "Lưu" (CauTraLoi). */
type HoiDap = { loai: "hoi_dap"; cau_hoi: string; cau_tra_loi: string; truc_quan?: KhoiTrucQuan[]; can_cu?: string[]; ghi_chu?: string };
const laHoiDap = (x: unknown): x is HoiDap => (x as { loai?: unknown } | null)?.loai === "hoi_dap" && typeof (x as HoiDap).cau_tra_loi === "string";

function HoiDapDaLuu({ nd, nhanBanHoi }: { nd: HoiDap; nhanBanHoi: string }) {
  return (
    <article className="glass space-y-5 rounded-2xl p-5 sm:p-8" data-testid="hoi-dap-da-luu">
      {nd.cau_hoi && (<div>
        <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-gold/90">{nhanBanHoi}</p>
        <h2 className="mt-1 font-serif text-2xl leading-snug">{nd.cau_hoi}</h2>
      </div>)}
      <TrucQuan ds={nd.truc_quan} tinh />
      <div className="prose-vn space-y-3 text-[1.05rem] leading-[1.75]">{nd.cau_tra_loi.split("\n\n").map((d, i) => <p key={i} className="whitespace-pre-line">{d}</p>)}</div>
      <ViSao canCu={nd.can_cu} />
      {nd.ghi_chu && <p className="text-xs text-fg-faint">{nd.ghi_chu}</p>}
    </article>
  );
}

interface DongBai { id: string; mo_dun: string; tieu_de: string; tao_luc: string }
type TrangThai = { kieu: "tai" } | { kieu: "can_dang_nhap" } | { kieu: "chua_bat" } | { kieu: "loi" } | { kieu: "xong"; ds: DongBai[] };

const TEN_MO_DUN: Record<string, string> = {
  tuvi: "Tử vi", battu: "Bát tự", thanso: "Thần số", phongthuy: "Phong thuỷ", kinhdich: "Kinh Dịch",
  chan_dung: "Chân dung", thoi_gian: "Thời gian tới", nhan_tuong: "Nhân tướng",
};
const ngay = (s: string, en: boolean) => {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "";
  return en
    ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
};

export function BaiDaLuu() {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();
  const c = taoChu(CHU_TAI_KHOAN, null, ngonNgu);

  const tim = useSearchParams();
  const router = useRouter();
  const idMo = tim.get("id");
  const [tt, setTt] = useState<TrangThai>({ kieu: "tai" });
  const [bai, setBai] = useState<{ id: string; noi_dung: unknown } | null>(null);
  const [dangMo, setDangMo] = useState(false);
  const [loiBai, setLoiBai] = useState<string | null>(null);
  const [xoa, setXoa] = useState<string | null>(null);

  const taiDs = useCallback(async () => {
    try {
      const r = await fetch("/api/luan-giai/luu");
      const data = (await r.json().catch(() => null)) as { ds?: DongBai[]; ok?: boolean; ly_do?: string } | null;
      if (data?.ok === false && data.ly_do === "chua_bat") return setTt({ kieu: "chua_bat" });
      if (r.status === 401 || data?.ok === false) return setTt({ kieu: "can_dang_nhap" });
      if (!r.ok || !Array.isArray(data?.ds)) return setTt({ kieu: "loi" });
      setTt({ kieu: "xong", ds: data.ds.map((b) => ({ ...b, id: String(b.id) })) });
    } catch { setTt({ kieu: "loi" }); }
  }, []);
  useEffect(() => { void taiDs(); }, [taiDs]);

  useEffect(() => {
    if (!idMo) { setBai(null); return; }
    let huy = false;
    setDangMo(true); setLoiBai(null);
    fetch(`/api/luan-giai/luu/${encodeURIComponent(idMo)}`)
      .then(async (r) => {
        const data = (await r.json().catch(() => null)) as { noi_dung?: unknown; bai?: { noi_dung?: unknown } } | null;
        if (huy) return;
        const nd = data?.noi_dung ?? data?.bai?.noi_dung;
        if (!r.ok || !nd) { setLoiBai(c("bl.loi_mo")); setBai(null); return; }
        setBai({ id: idMo, noi_dung: nd });
      })
      .catch(() => { if (!huy) setLoiBai(c("bl.loi_mang")); })
      .finally(() => { if (!huy) setDangMo(false); });
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idMo]);

  const duongGoc = en ? "/en/me/saved" : d("/ban-than/bai-da-luu");
  const moBai = (id: string | null) => router.push(id ? `${duongGoc}?id=${encodeURIComponent(id)}` : duongGoc, { scroll: true });

  const xoaBai = async (id: string) => {
    setXoa(id);
    try {
      const r = await fetch(`/api/luan-giai/luu/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (r.ok) {
        setTt((t) => (t.kieu === "xong" ? { kieu: "xong", ds: t.ds.filter((b) => b.id !== id) } : t));
        if (idMo === id) moBai(null);
      }
    } finally { setXoa(null); }
  };

  if (idMo) {
    const dong = tt.kieu === "xong" ? tt.ds.find((b) => b.id === idMo) : undefined;
    return (
      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Button variant="ghost" size="sm" onClick={() => moBai(null)}><ArrowLeft aria-hidden /> {c("bl.ds_bai")}</Button>
          {bai && <Button variant="ghost" size="sm" onClick={() => window.print()}><Printer aria-hidden /> {c("bl.in_pdf")}</Button>}
          {bai && (
            <Button variant="ghost" size="sm" onClick={() => void xoaBai(bai.id)} disabled={xoa === bai.id} data-testid="xoa-bai-dang-xem">
              <Trash2 aria-hidden /> {c("bl.xoa_bai_nay")}
            </Button>
          )}
        </div>
        {dangMo && <KhungTai dong={4} />}
        {loiBai && <p role="alert" className="text-sm text-fg-muted">{loiBai}</p>}
        {bai && (laBaoCaoDoiSong(bai.noi_dung)
          ? <>
              {bai.noi_dung.chan_dung_net && <ChanDungNet d={bai.noi_dung.chan_dung_net} className="mb-6" />}
              <BaoCaoDoiSongView bc={bai.noi_dung} ten={dong?.tieu_de.replace(/^Luận giải\s*/i, "") ?? (en ? "saved" : "đã lưu")} />
            </>
          : laHoiDap(bai.noi_dung) ? <HoiDapDaLuu nd={bai.noi_dung} nhanBanHoi={c("bl.ban_hoi")} /> : <BaiCu noiDung={bai.noi_dung} />)}
      </div>
    );
  }

  if (tt.kieu === "tai") return <div className="mt-6"><KhungTai dong={3} /></div>;
  if (tt.kieu === "can_dang_nhap") {
    const signIn = en ? `/en/sign-in?tiep=${encodeURIComponent("/en/me/saved")}` : "/dang-nhap?tiep=%2Fban-than%2Fbai-da-luu";
    return (
      <p className="mt-6 text-fg-muted" data-testid="bai-luu-dang-nhap">
        {c("bl.can_dang_nhap")}{" "}
        <Link href={signIn} className="text-gold underline">{c("tk.dang_nhap")}</Link>
      </p>
    );
  }
  if (tt.kieu === "chua_bat") return <p className="mt-6 text-fg-muted">{c("bl.chua_bat")}</p>;
  if (tt.kieu === "loi") return <p role="alert" className="mt-6 text-fg-muted">{c("bl.loi_tai")}</p>;
  if (!tt.ds.length) {
    return (
      <p className="mt-6 text-fg-muted" data-testid="bai-luu-trong">
        {c("bl.trong_1")}<Link href={d("/tu-vi")} className="text-gold underline">{c("bl.trong_link")}</Link>{c("bl.trong_2")}
      </p>
    );
  }
  const tenMoDun = (m: string) => (en ? (TEN_MO_DUN_EN[m] ?? m) : (TEN_MO_DUN[m] ?? m));
  return (
    <ul className="mt-6 space-y-2" data-testid="ds-bai-luu">
      {tt.ds.map((b) => (
        <li key={b.id} className="glass flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3" data-testid="bai-luu">
          <BookOpenText className="size-5 shrink-0 text-gold" aria-hidden />
          <button type="button" onClick={() => moBai(b.id)} className="min-w-0 flex-1 text-left">
            <span className="block font-medium text-fg hover:text-gold">{b.tieu_de}</span>
            <span className="text-xs text-fg-faint">{tenMoDun(b.mo_dun)} · {c("bl.luu_ngay", { ngay: ngay(b.tao_luc, en) })}</span>
          </button>
          <Button variant="ghost" size="sm" onClick={() => void xoaBai(b.id)} disabled={xoa === b.id} aria-label={c("bl.xoa_aria", { ten: b.tieu_de })}>
            <Trash2 aria-hidden /> {c("tk.xoa")}
          </Button>
        </li>
      ))}
    </ul>
  );
}

/** Bài lưu không phải báo cáo đời sống (bản cũ / mảng khác): hiện tiêu đề chương + đoạn văn. */
function BaiCu({ noiDung }: { noiDung: unknown }) {
  const ds = (noiDung as { chuong?: { ma: string; tieu_de: string; doan?: string[] }[] })?.chuong ?? [];
  return (
    <article className="glass space-y-6 rounded-2xl p-5 sm:p-8">
      {ds.map((c) => (
        <section key={c.ma}>
          <h2 className="font-serif text-2xl">{c.tieu_de}</h2>
          <div className="mt-2 space-y-2 text-fg-muted">{(c.doan ?? []).map((d, i) => <p key={i}>{d}</p>)}</div>
        </section>
      ))}
    </article>
  );
}
