"use client";
// SAO-HH (0030, phần 2) — khối "Huy hiệu" (Bản thân) + dòng tóm tắt (Bản thân đầu trang, Tài khoản).
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { ArrowRight, Award, BadgeCheck, ChevronDown, CalendarCheck, Cloud, Compass, Flame, HeartHandshake, MessageCircle, Orbit, Trophy, UserPlus, Users, type LucideIcon } from "lucide-react";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { CAU_BAN_CHAT_HH_EN, DANH_MUC_HH_EN, ngayUs } from "@/lib/chu/tai-khoan";
import { ghi } from "@/lib/do-luong";
import { NutChiaSeHuyHieu } from "@/components/chia-se/NutChiaSeHuyHieu";
import {
  CAU_BAN_CHAT, DANH_MUC, dangDiGanNhat, demDat, ghiHuyHieuVuaDat, gopHuyHieu, huyHieuMay, nguyenLieuTienDo, tienDoHuyHieu,
  type HuyHieu as HuyHieuKieu, type NguyenLieuTienDo, type TrangThaiHuyHieu,
} from "@/lib/huy-hieu";
import { useHoSo } from "@/lib/hoso";

const ICON: Record<string, LucideIcon> = { Flame, CalendarCheck, Cloud, MessageCircle, UserPlus, Users, BadgeCheck, Compass, HeartHandshake, Trophy, Orbit };
const ngayVn = (iso: string) => iso.split("-").reverse().join("/");
const homNayVn = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

interface KetQua { ds: HuyHieuKieu[]; dangNhap: boolean; nl: NguyenLieuTienDo }

function useHuyHieu(): KetQua | null {
  const [kq, setKq] = useState<KetQua | null>(null);
  const hoSo = useHoSo();
  const daDocHoSo = hoSo !== undefined;
  useEffect(() => {
    if (!daDocHoSo) return;
    let huy = false;
    const may = huyHieuMay(hoSo);
    const nl = nguyenLieuTienDo(homNayVn());
    const xong = (ds: HuyHieuKieu[], dangNhap: boolean) => {
      for (const h of ghiHuyHieuVuaDat(ds)) ghi("badge_earned", { ma: h.ma, nguon: h.nguon });
      setKq({ ds, dangNhap, nl });
    };
    fetch("/api/sao/huy-hieu", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<TrangThaiHuyHieu>) : null))
      .then((t) => {
        if (huy) return;
        const mc = t && t.tai_khoan && t.dang_nhap && t.san_sang ? t.huy_hieu : null;
        xong(gopHuyHieu(mc, may), Boolean(t && t.tai_khoan && t.dang_nhap));
      })
      .catch(() => { if (!huy) xong(gopHuyHieu(null, may), false); });
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [daDocHoSo]);
  return kq;
}

export function HuyHieu() {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const kq = useHuyHieu();
  const coKq = Boolean(kq);
  useEffect(() => {
    if (coKq && location.hash === "#huy-hieu") document.getElementById("huy-hieu")?.scrollIntoView({ block: "start" });
  }, [coKq]);
  if (!kq) return null;
  const dat = demDat(kq.ds);
  return (
    <section id="huy-hieu" aria-labelledby="muc-huy-hieu" className="scroll-mt-24" data-testid="huy-hieu">
      <TieuDeMuc
        id="muc-huy-hieu"
        nho={en ? "Badges" : "Huy hiệu"}
        lon={en
          ? (dat > 0 ? `You have ${dat} milestone${dat === 1 ? "" : "s"}` : "Your personal milestones")
          : (dat > 0 ? `Bạn đã có ${dat} dấu mốc` : "Những dấu mốc của riêng bạn")}
        mo_ta={en
          ? (kq.dangNhap ? "Milestones tracked on your account, plus a few saved on this device." : "Tracked on this device while signed out — switching devices or clearing browser data resets the count.")
          : (kq.dangNhap ? "Dấu mốc theo tài khoản, kèm vài dấu mốc ghi trên máy này." : "Ghi trên máy này (chưa đăng nhập) — đổi máy hay xoá dữ liệu trình duyệt thì đếm lại.")}
      />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="huy-hieu-ds" data-dat={dat}>
        {kq.ds.map((h) => {
          const dm = DANH_MUC[h.ma];
          const ten = en ? DANH_MUC_HH_EN[h.ma].ten : dm.ten;
          const dieuKien = en ? DANH_MUC_HH_EN[h.ma].dieu_kien : dm.dieu_kien;
          const Icon = ICON[dm.bieu_tuong] ?? Award;
          const td = tienDoHuyHieu(h, kq.nl);
          return (
            <li key={h.ma} data-testid={`hh-${h.ma}`} data-dat={h.dat ? 1 : 0}
              className={`flex gap-3 rounded-2xl border p-4 ${h.dat ? "the-tot" : td && td.co > 0 ? "glass border-moon/40" : "glass"}`}>
              <span className={`grid size-10 shrink-0 place-items-center rounded-full border ${h.dat ? "the-tot text-[rgb(var(--tot-chu))]" : td && td.co > 0 ? "border-moon/40 bg-moon/15 text-moon" : "border-line bg-surface-2 text-fg-faint"}`} aria-hidden>
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="flex items-baseline justify-between gap-2 font-medium text-fg">
                  <span>{ten}</span>
                  {td && <span className="shrink-0 text-xs font-semibold tabular-nums text-moon" data-testid="hh-tien-do">{td.co}/{td.can}</span>}
                </p>
                {h.dat
                  ? <p className="text-xs text-fg-muted">{en ? "Earned" : "Đã đạt"}{h.luc ? ` · ${en ? ngayUs(h.luc) : ngayVn(h.luc)}` : ""}{kq.dangNhap && h.nguon === "may" ? (en ? " · this device" : " · máy này") : ""}</p>
                  : <p className="text-xs text-fg-muted">{dieuKien}{kq.dangNhap && h.nguon === "may" ? (en ? " · this device" : " · máy này") : ""}</p>}
                {td && (
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={td.can} aria-valuenow={td.co} aria-label={`${ten}: ${td.co}/${td.can}`}>
                    <div className="h-full rounded-full bg-moon" style={{ width: `${Math.round((td.co / td.can) * 100)}%` }} />
                  </div>
                )}
                {h.dat && <NutChiaSeHuyHieu ma={h.ma} />}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-fg-faint">{en ? CAU_BAN_CHAT_HH_EN : CAU_BAN_CHAT}</p>
    </section>
  );
}

export function TomTatHuyHieu({ taiBanThan = false, className }: { taiBanThan?: boolean; className?: string }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();
  const kq = useHuyHieu();
  if (!kq) return null;
  const dat = demDat(kq.ds);
  const di = dangDiGanNhat(kq.ds, kq.nl);
  const tenDi = di ? (en ? DANH_MUC_HH_EN[di.ma].ten : DANH_MUC[di.ma].ten) : "";
  const chu = (
    <>
      <Award className="size-4 shrink-0 text-gold" aria-hidden />
      <span>{en ? `Badges: ${dat}/${kq.ds.length} milestones` : `Huy hiệu: ${dat}/${kq.ds.length} dấu mốc`}</span>
      {di && <span data-testid="huy-hieu-dang-di">{en ? `· in progress “${tenDi}” ${di.co}/${di.can}` : `· đang đi “${tenDi}” ${di.co}/${di.can}`}</span>}
      <span className="inline-flex items-center gap-0.5 text-gold">
        {en ? (taiBanThan ? "View details" : "View on My page") : (taiBanThan ? "Xem chi tiết" : "Xem ở Bản thân")}
        {taiBanThan ? <ChevronDown className="size-4" aria-hidden /> : <ArrowRight className="size-4" aria-hidden />}
      </span>
    </>
  );
  const lop = `glass inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-2xl border-gold/40 px-3 py-1.5 text-sm text-fg-muted transition-colors hover:border-gold hover:text-fg ${className ?? ""}`;
  if (!taiBanThan) return <Link href={en ? "/en/me#huy-hieu" : d("/ban-than#huy-hieu")} className={lop} data-testid="huy-hieu-tom-tat">{chu}</Link>;
  return (
    <a href="#huy-hieu" className={lop} data-testid="huy-hieu-tom-tat"
      onClick={(e) => {
        const dich = document.getElementById("huy-hieu");
        if (!dich) return;
        e.preventDefault();
        const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        dich.scrollIntoView({ behavior: giam ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", "#huy-hieu");
      }}>
      {chu}
    </a>
  );
}
