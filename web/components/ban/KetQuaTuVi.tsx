"use client";
// UI-5 — kết quả Tử vi của bản dùng kho lời riêng: tổng quan → lá số 12 cung (đúng component SVG của bản Việt / Anh) + chi tiết cung → bài đọc
// theo chương. Chỉ vẽ dữ kiện engine trả.
import { useEffect, useRef, useState } from "react";
import { BookOpen, CalendarRange, LayoutGrid, Sparkles } from "lucide-react";
import type { LaSoOutputT, VanHanOutputT } from "@/app/api/tuvi/schema";
import { DaiHanNhay, DongHoaHan } from "@/components/huyen-hoc/HanLaSo";
import { KhungLaSo } from "@/components/huyen-hoc/KhungLaSo";
import { LaSoTuVi } from "@/components/huyen-hoc/LaSoTuVi";
import { ThanhMucLucNhanh } from "@/components/huyen-hoc/ThanhMucLucNhanh";
import { useChuTuVi } from "@/components/huyen-hoc/chu-tu-vi";
import { MocDocXong } from "@/components/khung/MocDocXong";
import { NapPhongHan } from "@/components/khung/NapPhongHan";
import { TenHienProvider } from "@/components/khung/TenHien";
import { BaiDocBan, baHop, Muc, type ChuongBan, type MucBan } from "@/components/ban/BaiDoc";
import { CachTinh, NhacNguoi, NutGiaoDien, TieuDeKhoi } from "@/components/ban/khungKetQua";
import type { BanGoc, ChuKetQua } from "@/lib/ban/kieu";
import { goiBan, type VaoSinh } from "@/lib/ban/cho";
import { useGiaoDien } from "@/lib/giao-dien-la-so";
import { cn } from "@/lib/utils";

interface Sao { ten: string; slug: string; sang: string | null; hoa: string | null; sang_loi?: string | null; hay?: string; luu?: string; viec?: string }
interface Cung { ma: string; ten: string; slug: string; can_chi: string; chi: string; la_menh: boolean; noi: string | null; than: string | null; hai_sao: string | null; an: boolean; muon: string | null; nhac: string | null; sao: Sao[]; phu_tinh: { ten: string; hoa: string | null; loi: string | null }[]; hoa: { tieu_de: string; loi: string }[]; han: [number, number] }
interface Doan { trung?: string | null; tieu_de: string; loi: string | null; chi: string }
export interface KqTuVi {
  cung: Cung[]; menh: string; chinh: { ten: string; slug: string; net?: string; manh?: string; luu_y?: string; viec?: string }[]; han: Doan[]; nam: (Doan & { nam: number })[];
  nguoi: { ma: string; loi: string | null }; ghi_chu: string[]; la_so: LaSoOutputT;
}

/** Lời của một cung (chi tiết cung và chương bài đọc dùng chung). */
function mucCung(c: Cung, kq: KqTuVi, chu: ChuKetQua, goc: BanGoc): MucBan[] {
  const v = chu.tv!, lien = { href: `${goc.cum.cung!.duong}/${c.slug}`, ten: `${c.ten} · ${chu.docThem}` };
  const dau: MucBan = { ten: c.ten, phu: c.can_chi, dan: c.an ? [c.noi, kq.nguoi.loi] : [c.noi, c.than, c.muon, c.hai_sao] };
  if (c.an) return [{ ...dau, lien }];
  const them = [...c.hoa.map((h) => ({ loai: "cot_loi" as const, nhan: chu.hoa, tieu_de: h.tieu_de, loi: h.loi })),
    ...(c.phu_tinh.some((s) => s.loi) ? [{ loai: "cot_loi" as const, nhan: v.phuTinh, ds: c.phu_tinh.filter((s) => s.loi).map((s) => `${s.ten}：${s.loi}`) }] : [])];
  return [dau, ...c.sao.map((s) => ({ ten: s.ten, phu: [s.sang, s.hoa].filter(Boolean).join(" · "), dan: [s.sang_loi], hop: baHop(s.hay, s.luu, s.viec) })), { hop: them, lien }];
}
function chuongCua(kq: KqTuVi, chu: ChuKetQua, goc: BanGoc): ChuongBan[] {
  const v = chu.tv!, cung = (m: string) => kq.cung.find((x) => x.ma === m)!;
  const ds: ChuongBan[] = v.ch.map((h) => {
    const cc = h.cung.map(cung).filter((c) => !c.an);
    const muc = cc.flatMap((c): MucBan[] => c.la_menh   // cung Mệnh: chân dung của sao chính (lời riêng của sao ở cung Mệnh nằm ở chi tiết cung)
      ? kq.chinh.map((s) => ({ ten: s.ten, phu: [`${c.ten} ${c.can_chi}`, ...c.sao.filter((x) => x.slug === s.slug).flatMap((x) => [x.sang, x.hoa])].filter(Boolean).join(" · "), hop: baHop(s.manh, s.luu_y, s.viec), lien: { href: `${goc.cum.sao!.duong}/${s.slug}`, ten: `${s.ten} · ${chu.docThem}` } })) : mucCung(c, kq, chu, goc));
    return { ma: h.ma, ten: h.ten, muc, nhac: cc.map((c) => c.nhac).find(Boolean) };
  });
  const han = [...kq.han, ...kq.nam];
  if (han.length) ds.push({ ma: "han", ten: v.chNam, muc: [{ hop: han.map((d) => ({ loai: "thoi_diem" as const, tieu_de: d.tieu_de, loi: [d.trung, d.loi].filter(Boolean).join("") })) }] });
  return ds.filter((c) => c.muc.length);
}

export function KetQuaTuVi(p: { kq: KqTuVi; vao: VaoSinh; chu: ChuKetQua; goc: BanGoc; duong: string }) {
  return <TenHienProvider ten={[p.kq.la_so.ten_hien]}><Trong {...p} /></TenHienProvider>;
}
function Trong({ kq, vao, chu, goc, duong }: { kq: KqTuVi; vao: VaoSinh; chu: ChuKetQua; goc: BanGoc; duong: string }) {
  const v = chu.tv!, ls = kq.la_so, { c: ct } = useChuTuVi();
  const namNay = kq.nam[0]?.nam ?? new Date().getFullYear();
  const [gd, doiGd] = useGiaoDien("tuvi");
  const [chon, setChon] = useState(kq.menh);
  const [nam, setNam] = useState(namNay);
  const [vh, setVh] = useState<VanHanOutputT | null>(null);
  const [lop, setLop] = useState({ dai_han: false, luu_nien: true });
  const [dangDi, setDangDi] = useState<{ chi: string; nam: number } | null>(null);
  const chiTiet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let con = true;
    void goiBan<VanHanOutputT>(goc.ma, `tu-vi/nam/${nam}`, vao, "").then((r) => {
      if (!con || !("kq" in r)) return;
      setVh(r.kq);
      if (nam === namNay && !r.kq.dai_han.dong_han) setDangDi({ chi: ls.cung[r.kq.dai_han.chi_so]!.chi, nam });
    });
    return () => { con = false; };
  }, [nam, namNay, vao, goc.ma, ls]);
  const c = kq.cung.find((x) => x.chi === chon)!, ten = kq.chinh.map((s) => s.ten).join("、");
  const muon = kq.cung.some((x) => x.la_menh && x.muon), tre = kq.nguoi.ma === "cha_me";
  return (
    <div className="space-y-10" data-testid="kq-tuvi">
      <ThanhMucLucNhanh moDun="tuvi" ariaLabel={chu.mucLuc} muc={[{ id: "tong-quan", nhan: chu.muc.tongQuan, Icon: Sparkles }, { id: "la-so", nhan: chu.muc.laSo, Icon: LayoutGrid }, { id: "bai-doc", nhan: chu.muc.baiDoc, Icon: BookOpen, noiBat: true }]} />
      <section id="tong-quan" className="scroll-mt-28 space-y-4">
        <NhacNguoi loi={kq.nguoi.loi} />
        <article className="glass rounded-3xl p-5 sm:p-6">
          <p className="eyebrow">{chu.muc.tongQuan}</p>
          <h2 className="mt-1 text-3xl">{(muon ? v.muonMenh : tre ? v.menhTre : v.menh).replace("{x}", ten)}</h2>
          <div className={cn("mt-3 grid gap-x-8 gap-y-2", kq.chinh.length > 1 && "md:grid-cols-2")}>{kq.chinh.map((s) => s.net && <p key={s.slug} className="text-lg leading-relaxed">{kq.chinh.length > 1 && <b className="text-gold">{s.ten}　</b>}{s.net}</p>)}</div>
          {(kq.han[0] ?? kq.nam[0]) && <p className="mt-4 flex items-start gap-2 border-t border-line/60 pt-4 text-fg-muted"><CalendarRange className="mt-1 size-4 shrink-0 text-gold" aria-hidden />{(kq.han[0] ?? kq.nam[0])!.tieu_de}</p>}
        </article>
      </section>
      <section id="la-so" className="scroll-mt-28 space-y-4">
        <TieuDeKhoi nho={chu.laSoNho} lon={chu.tenLaSoTv ?? chu.muc.laSo} moTa={v.bamCung} phai={<NutGiaoDien gd={gd} doi={doiGd} chu={chu} />} />
        <div className="flex flex-wrap gap-2">{(["dai_han", "luu_nien"] as const).map((k) => (
          <button key={k} type="button" aria-pressed={lop[k]} onClick={() => setLop((l) => ({ ...l, [k]: !l[k] }))}
            className={cn("min-h-10 rounded-full border px-4 text-sm", lop[k] ? k === "dai_han" ? "border-moon bg-moon/15 text-fg" : "border-gold bg-gold/15 text-fg" : "border-line text-fg-muted hover:text-fg")}>{ct(`ls.${k}`)}{k === "luu_nien" ? ` ${nam}` : ""}</button>))}</div>
        <KhungLaSo chon={chon}>
          <NapPhongHan />
          <LaSoTuVi ls={ls} vanHan={vh} lop={lop} giaoDien={gd} qrDuong={duong} gioSinh={vao.gio_sinh} chon={chon} phaiDoSang="trung" onChon={(x) => {
            setChon(x);
            if (window.matchMedia("(max-width: 639px)").matches) requestAnimationFrame(() => chiTiet.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
          }} />
        </KhungLaSo>
        <DongHoaHan vh={vh} lop={lop} namXem={nam} />
        <DaiHanNhay ls={ls} vh={vh} namXem={nam} tieuDe={v.hanTieuDe} dangDi={dangDi} onNhay={(n) => { setNam(n); setLop((l) => ({ ...l, dai_han: true })); }} />
        <div ref={chiTiet} className="glass scroll-mt-28 rounded-3xl p-5 sm:p-6" aria-live="polite" data-testid="chi-tiet-cung">
          <p className="text-sm text-fg-muted">{v.daiHanCung.replace("{x}", `${c.han[0]}–${c.han[1]}`)}</p>
          {mucCung(c, kq, chu, goc).map((m, i) => <Muc key={`${chon}${i}`} m={m} chu={chu} />)}
          {!c.an && c.nhac && <p className="mt-4 text-sm text-fg-muted">{c.nhac}</p>}
        </div>
      </section>
      <section id="bai-doc" className="scroll-mt-28"><TieuDeKhoi nho={chu.baiDocNho} lon={chu.baiDocLon} /><BaiDocBan ds={chuongCua(kq, chu, goc)} chu={chu} /></section>
      <MocDocXong moDun="tuvi" them={{ nguon: goc.ma }} />
      <CachTinh ds={[...kq.ghi_chu, v.cauTinh]} chu={chu} />
    </div>
  );
}
