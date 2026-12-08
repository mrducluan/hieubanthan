"use client";
// SAO-V "Tặng một chương" — phần trình duyệt của trang nhận quà. Khách → đăng nhập rồi quay lại đúng link này; có tài
// khoản mà chưa lưu hồ sơ → hướng dẫn lưu (chương được tặng nằm trong báo cáo của CHÍNH người nhận); đủ điều kiện → "Nhận
// quà" rồi chuyển tới trang công cụ của mảng. Quà đã nhận / hết hạn → câu nhẹ nhàng + công cụ miễn phí.
import Link from "@/components/khung/Lien";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Gift, LogIn, Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_THE_CHIA_SE, LOI_KET_QUA_QUA_EN, TEN_BAO_CAO_EN } from "@/lib/chu/the-chia-se";
import { ghi } from "@/lib/do-luong";
import { DUONG_BAO_CAO, TEN_BAO_CAO, type MangLuanGiai } from "@/lib/luan-giai-mang";
import type { TrangQua } from "@/lib/qua-chuong";

const LOI_KET_QUA: Record<string, string> = {
  tu_tang: "Đây là quà bạn tạo — hãy gửi link này cho một người bạn nhé.",
  da_dung: "Món quà này đã có người nhận rồi.",
  het_han: "Link quà đã hết hạn (quà giữ trong 7 ngày).",
  khong_hop_le: "Link quà không đúng — có thể bị chép thiếu.",
};

const ngayHetHan = (iso: string, en: boolean) =>
  en
    ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(iso))
    : new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "numeric", month: "numeric" }).format(new Date(iso));

export function NhanQua({ ma, banDau }: { ma: string; banDau: TrangQua | null }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();
  const c = taoChu(CHU_THE_CHIA_SE, null, ngonNgu);

  const router = useRouter();
  const [tt, setTt] = useState<TrangQua | null>(banDau);
  const [loiDoc, setLoiDoc] = useState(false);
  const [dang, setDang] = useState(false);
  const [ketQua, setKetQua] = useState<{ ma: string; mo_dun?: MangLuanGiai } | null>(null);
  const [loi, setLoi] = useState<string | null>(null);

  useEffect(() => {
    if (banDau || !ma) return;
    let huy = false;
    fetch(`/api/qua/${ma}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error("loi"))))
      .then((data: TrangQua) => { if (!huy) setTt(data); })
      .catch(() => { if (!huy) setLoiDoc(true); });
    return () => { huy = true; };
  }, [banDau, ma]);

  const daGhi = useRef(false);
  useEffect(() => {
    if (!tt || daGhi.current) return;
    daGhi.current = true;
    ghi("gift_opened", { mo_dun: tt.qua?.mo_dun ?? "khong_co", con_dung: tt.qua?.con_dung ? 1 : 0 });
  }, [tt]);

  async function nhan() {
    if (!tt?.qua) return;
    setDang(true); setLoi(null);
    const mang = tt.qua.mo_dun;
    try {
      const r = await fetch(`/api/qua/${ma}`, { method: "POST" });
      const data = (await r.json().catch(() => ({}))) as { ket_qua?: string; mo_dun?: MangLuanGiai; error?: string; can?: string };
      if (r.status === 401) { setTt({ ...tt, dang_nhap: false }); return; }
      if (!r.ok || !data.ket_qua) { setLoi(data.error ?? c("qua.loi_nhan")); return; }
      ghi("gift_claimed", { mo_dun: data.mo_dun ?? mang, ket_qua: data.ket_qua });
      if (data.ket_qua === "da_nhan") { router.push(d(DUONG_BAO_CAO[data.mo_dun ?? mang])); return; }
      if (data.ket_qua === "chua_luu_ho_so") { setTt({ ...tt, co_ho_so: false }); return; }
      setKetQua({ ma: data.ket_qua, mo_dun: data.mo_dun });
    } catch {
      setLoi(c("qua.loi_nhan"));
    } finally {
      setDang(false);
    }
  }

  const tenBaoCao = (m: MangLuanGiai) => (en ? TEN_BAO_CAO_EN[m] : TEN_BAO_CAO[m]);

  const khung = (noiDung: React.ReactNode) => (
    <div className="mx-auto max-w-md py-10 text-center" data-testid="nhan-qua">
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--moon) / 0.35) 45%, rgb(var(--jade) / 0.5))" }}>
        <div className="rounded-2xl bg-surface px-6 py-8">
          <Logo className="mx-auto h-8 w-auto" />
          {noiDung}
        </div>
      </div>
      <p className="mt-6 text-xs text-fg-faint">{c("qua.ghi_chu")}</p>
    </div>
  );

  const congCu = (mang?: MangLuanGiai) => (
    <div className="mt-6 flex flex-col gap-2">
      <Button asChild><Link href={d(mang ? DUONG_BAO_CAO[mang] : "/than-so")}><Sparkles aria-hidden /> {mang ? c("qua.xem_cua_ban", { ten: tenBaoCao(mang) }) : c("qua.xem_so_mp")}</Link></Button>
      <Button asChild variant="ghost"><Link href={d("/huyen-hoc")}>{c("qua.cong_cu_khac")}</Link></Button>
    </div>
  );

  if (!tt) {
    return khung(loiDoc || !ma ? (
      <>
        <h1 className="mt-4 font-serif text-3xl">{ma ? c("qua.chua_mo_td") : c("qua.sai_link_td")}</h1>
        <p className="mt-3 text-fg-muted" data-testid="nhan-qua-trang-thai">
          {ma ? c("qua.ban_mo") : c("qua.thieu_mo")}
        </p>
        {congCu()}
      </>
    ) : <p className="mt-6 text-fg-muted">{c("qua.dang_mo")}</p>);
  }

  const qua = tt.qua;
  if (!qua || !qua.con_dung || (ketQua && ketQua.ma !== "da_co_qua")) {
    const loiKq = ketQua ? (en ? LOI_KET_QUA_QUA_EN[ketQua.ma] : LOI_KET_QUA[ketQua.ma]) : null;
    return khung(
      <>
        <h1 className="mt-4 font-serif text-3xl">{c("qua.da_mo_td")}</h1>
        <p className="mt-3 text-fg-muted" data-testid="nhan-qua-trang-thai">
          {loiKq ?? (qua ? c("qua.da_mo_co") : c("qua.da_mo_ko"))}
        </p>
        {congCu(qua?.mo_dun)}
      </>,
    );
  }

  const ten = tenBaoCao(qua.mo_dun);
  const tiep = en ? `/en/gift/${ma}` : `/qua/${ma}`;
  return khung(
    <>
      <p className="eyebrow mt-4 inline-flex items-center gap-1.5"><Gift className="size-3.5" aria-hidden /> {c("qua.eyebrow")}</p>
      <h1 className="mt-2 font-serif text-3xl">{c("qua.h1", { ten })}</h1>
      <p className="mt-3 text-fg-muted">
        {c("qua.mo_1", { ten })}<b className="text-fg">{c("qua.mo_bold")}</b>{c("qua.mo_2", { ten })}
      </p>
      <p className="mt-2 text-xs text-fg-faint">{c("qua.nhan_truoc", { ngay: ngayHetHan(qua.het_han, en) })}</p>

      {ketQua?.ma === "da_co_qua" ? (
        <>
          <p className="mt-6 rounded-xl bg-moon/10 px-4 py-3 text-sm text-moon" data-testid="nhan-qua-trang-thai">
            {c("qua.da_co")}
          </p>
          {congCu(qua.mo_dun)}
        </>
      ) : !tt.dang_nhap ? (
        <div className="mt-6 space-y-2">
          <Button asChild className="w-full"><Link href={`${en ? "/en/sign-in" : "/dang-nhap"}?tiep=${encodeURIComponent(tiep)}`} data-testid="nhan-qua-dang-nhap"><LogIn aria-hidden /> {c("qua.dn_de_nhan")}</Link></Button>
          <p className="text-xs text-fg-faint">{c("qua.dn_ghi_chu")}</p>
        </div>
      ) : !tt.co_ho_so ? (
        <div className="mt-6 space-y-2 text-left" data-testid="nhan-qua-luu-ho-so">
          <p className="text-sm text-fg-muted">
            {c("qua.can_hs_1")}<b className="text-fg">{c("qua.can_hs_bold")}</b>{c("qua.can_hs_2")}
          </p>
          <Button asChild className="w-full"><Link href={en ? "/en/account#tai-khoan" : "/tai-khoan#tai-khoan"}><Save aria-hidden /> {c("qua.luu_hs_nut")}</Link></Button>
        </div>
      ) : (
        <div className="mt-6 space-y-2">
          <Button onClick={nhan} disabled={dang} className="w-full" data-testid="nhan-qua-nut">
            <Gift aria-hidden /> {dang ? c("qua.dang_nhan") : c("qua.nhan_nut")}
          </Button>
          {loi && <p role="alert" className="text-sm text-cinnabar">{loi}</p>}
        </div>
      )}
    </>,
  );
}
