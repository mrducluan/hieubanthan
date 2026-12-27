"use client";
// UI-5 — kết quả Bát tự của bản dùng kho lời riêng: tổng quan → bài đọc theo chương → lá số đầy đủ (bảng tứ trụ, ngũ giác, vòng địa chi, đại vận)
// vẽ bằng đúng component của bản Việt / Anh. Chỉ vẽ dữ kiện engine trả.
import { useRef, useState } from "react";
import { BookOpen, CalendarRange, LayoutGrid, Sparkles } from "lucide-react";
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { BangTuTru, DaiVanLuuNien, NguGiacNguHanh, VongDiaChi } from "@/components/huyen-hoc/BatTuTrucQuan";
import { ThanhMucLucNhanh } from "@/components/huyen-hoc/ThanhMucLucNhanh";
import { MocDocXong } from "@/components/khung/MocDocXong";
import { TenHienProvider } from "@/components/khung/TenHien";
import { BaiDocBan, baHop, type ChuongBan } from "@/components/ban/BaiDoc";
import { CachTinh, NhacNguoi, NutGiaoDien, TieuDeKhoi } from "@/components/ban/khungKetQua";
import type { BanGoc, ChuKetQua } from "@/lib/ban/kieu";
import { goiBan, type VaoSinh } from "@/lib/ban/cho";
import type { LaSoBatTu, LuuNienBatTu } from "@/lib/battu-kieu";
import { useGiaoDien } from "@/lib/giao-dien-la-so";
import { cn } from "@/lib/utils";

export interface KqBatTu {
  tru: { vi_tri: string; can: string; chi: string; can_han?: string; chi_han?: string; hanh_can: string; thap_than: string }[];
  nhat_chu: { ten: string; slug: string; net?: string; manh?: string; luu_y?: string; viec?: string };
  suc: { ten: string; loi: string; rieng?: string | null; can_cu: string }; hanh: { ma: string; ten: string; pt: number }[];
  can_bu: { ten: string; loi: string }[]; can_bu_chung: string; viec: { hanh: string; loi: string; tu: string }[];
  noi_bat: { tieu_de: string; loi: string; slug: string; ten: string }[]; van: { cau?: string; loi?: string | null };
  nam: { nam: number; tieu_de: string; loi: string | null }[]; nguoi: { ma: string; loi: string | null }; ghi_chu: string[];
  la_so: LaSoBatTu; luu_nien: LuuNienBatTu;
}
const MAU: Record<string, string> = { Mộc: "var(--hanh-moc)", Hỏa: "var(--hanh-hoa)", Thổ: "var(--hanh-tho)", Kim: "var(--hanh-kim)", Thủy: "var(--hanh-thuy)" };
const THU_TU = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];

function chuongCua(kq: KqBatTu, chu: ChuKetQua, goc: BanGoc): ChuongBan[] {
  const b = chu.bt!, nc = kq.nhat_chu, trang = (c: string, s: string) => `${goc.cum[c]!.duong}/${s}`;
  const ds: ChuongBan[] = [
    { ma: "con_nguoi", ten: b.ch.con_nguoi, muc: [{ hop: baHop(nc.manh, nc.luu_y, nc.viec), lien: { href: trang("nhat_chu", nc.slug), ten: `${nc.ten} · ${chu.docThem}` } }] },
    { ma: "ngu_hanh", ten: b.ch.ngu_hanh, tom: kq.suc.loi, nhac: kq.can_bu_chung,
      muc: [{ ten: b.canBu, dan: [kq.suc.rieng], hop: [...kq.can_bu.map((x) => ({ loai: "cot_loi" as const, tieu_de: x.ten, loi: x.loi })),
        ...(kq.viec.length ? [{ loai: "loi_khuyen" as const, ds: kq.viec.map((v) => b.viecMau.replace("{hanh}", v.hanh).replace("{tu}", v.tu).replace("{loi}", v.loi)) }] : [])] }] },
    { ma: "thap_than", ten: b.ch.thap_than, muc: kq.noi_bat.map((x) => ({ ten: x.tieu_de, dan: [x.loi], lien: { href: trang("thap_than", x.slug), ten: `${x.ten} · ${chu.docThem}` } })) },
    { ma: "dai_van", ten: b.ch.dai_van, muc: kq.van.cau ? [{ hop: [{ loai: "thoi_diem", tieu_de: kq.van.cau, loi: kq.van.loi }] }] : [] },
    { ma: "nam", ten: b.ch.nam, muc: kq.nam.length ? [{ hop: kq.nam.map((n) => ({ loai: "thoi_diem" as const, tieu_de: n.tieu_de, loi: n.loi })) }] : [] },
  ];
  return ds.filter((c) => c.muc.length);
}

export function KetQuaBatTu({ kq, vao, chu, goc }: { kq: KqBatTu; vao: VaoSinh; chu: ChuKetQua; goc: BanGoc }) {
  const b = chu.bt!, ls = kq.la_so, nc = kq.nhat_chu, dao = goc.ma === "ko";   // sách Hàn xếp giờ, ngày, tháng, năm từ trái sang
  const [gd, doiGd] = useGiaoDien("battu");
  const [ln, setLn] = useState(kq.luu_nien);
  const [nam, setNam] = useState(kq.luu_nien.nam);
  const luot = useRef(0);
  async function xemNam(n: number) {
    const l = ++luot.current;
    setNam(n);
    const r = await goiBan<LuuNienBatTu>(goc.ma, `bat-tu/nam/${n}`, vao, "");
    if (l === luot.current && "kq" in r) setLn(r.kq);
  }
  const han = Object.fromEntries(kq.tru.flatMap((t, i) => t.can_han ? [[ls.tru[i]!.can, t.can_han], [ls.tru[i]!.chi, t.chi_han!]] : []));
  const tru = dao ? [...kq.tru].reverse() : kq.tru, trNgay = dao ? 1 : 2;
  return (
    <TenHienProvider ten={[ls.ten_hien]}>
      <div className="space-y-10" data-testid="kq-battu">
        <ThanhMucLucNhanh moDun="battu" ariaLabel={chu.mucLuc} muc={[{ id: "tong-quan", nhan: chu.muc.tongQuan, Icon: Sparkles }, { id: "bai-doc", nhan: chu.muc.baiDoc, Icon: BookOpen, noiBat: true }, { id: "la-so", nhan: chu.muc.laSo, Icon: LayoutGrid }, { id: "van", nhan: chu.muc.van, Icon: CalendarRange }]} />
        <section id="tong-quan" className="scroll-mt-28 space-y-4">
          <NhacNguoi loi={kq.nguoi.loi} />
          <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
            <article className="glass rounded-3xl p-5 sm:p-6">
              <p className="eyebrow">{chu.muc.tongQuan}</p>
              <h2 className="mt-1 text-3xl">{(kq.nguoi.ma === "cha_me" ? b.nhatChuTre : b.nhatChu).replace("{x}", nc.ten)}</h2>
              {nc.net && <p className="mt-3 text-lg leading-relaxed">{nc.net}</p>}
              <p className="mt-4 flex flex-wrap gap-2 text-sm"><span className="rounded-full border border-gold/50 bg-gold/10 px-3 py-1 font-semibold">{kq.suc.ten}</span>{kq.noi_bat[0] && <span className="rounded-full border border-line px-3 py-1">{kq.noi_bat[0].tieu_de}</span>}</p>
              {kq.van.cau && <p className="mt-4 flex items-start gap-2 border-t border-line/60 pt-4 text-fg-muted"><CalendarRange className="mt-1 size-4 shrink-0 text-gold" aria-hidden />{kq.van.cau}</p>}
            </article>
            <div className="glass rounded-3xl p-5 sm:p-6">
              <div className="grid grid-cols-4 gap-2 text-center" data-testid="tru-ban">{tru.map((t, i) => (
                <div key={t.vi_tri} className={cn("rounded-xl border p-2", i === trNgay ? "border-gold bg-gold/10" : "border-line bg-surface")}>
                  <p className="text-xs text-fg-muted">{t.vi_tri}</p>
                  <p className="font-serif text-3xl leading-snug" style={{ color: MAU[t.hanh_can] }}>{t.can_han ? <ChuHan>{t.can_han}</ChuHan> : t.can}</p>
                  <p className="font-serif text-3xl leading-snug">{t.chi_han ? <ChuHan>{t.chi_han}</ChuHan> : t.chi}</p>
                  {t.can_han && <p className="text-sm">{t.can}{t.chi}</p>}
                </div>))}</div>
              <p className="mt-4 text-sm font-medium">{b.hanhNhieu}</p>
              <ul className="mt-2 space-y-1.5">{THU_TU.map((m) => kq.hanh.find((h) => h.ma === m)!).map((h) => (
                <li key={h.ma} className="grid grid-cols-[1.5rem_1fr_3rem] items-center gap-2 text-sm"><span>{h.ten}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full" style={{ width: `${h.pt}%`, background: MAU[h.ma] }} /></span><span className="text-right tabular-nums">{h.pt}%</span></li>))}</ul>
            </div>
          </div>
        </section>
        <section id="bai-doc" className="scroll-mt-28"><TieuDeKhoi nho={chu.baiDocNho} lon={chu.baiDocLon} /><BaiDocBan ds={chuongCua(kq, chu, goc)} chu={chu} /></section>
        <MocDocXong moDun="battu" them={{ nguon: goc.ma }} />
        <section id="la-so" className="scroll-mt-28">
          <TieuDeKhoi nho={chu.laSoNho} lon={chu.laSoLon} moTa={chu.laSoMoTa} phai={<NutGiaoDien gd={gd} doi={doiGd} chu={chu} />} />
          <div className={cn(`la-so-${gd}`, "space-y-6 rounded-[1.25rem] p-4 shadow-card sm:p-6")} style={{ background: "var(--ls-nen)", color: "var(--ls-chu)" }} data-testid="tu-tru">
            <div className="overflow-x-auto" tabIndex={0} aria-label={b.tru}><div className="min-w-[20rem]"><BangTuTru ls={ls} phuChu={han} dao={dao} /></div></div>
            <div className="grid gap-6 border-t border-[var(--ls-vien)] pt-6 md:grid-cols-2">
              <div><h3 className="mb-2 text-center font-serif text-xl">{b.nguGiac}</h3><NguGiacNguHanh ls={ls} /></div>
              <div><h3 className="mb-2 text-center font-serif text-xl">{b.vong}</h3><VongDiaChi ls={ls} /></div>
            </div>
            <div id="van" className="scroll-mt-28 border-t border-[var(--ls-vien)] pt-6"><DaiVanLuuNien ls={ls} ln={ln} namXem={nam} setNamXem={xemNam} /></div>
          </div>
        </section>
        <CachTinh ds={[kq.suc.can_cu, ...kq.ghi_chu, b.cauTinh]} chu={chu} />
      </div>
    </TenHienProvider>
  );
}
