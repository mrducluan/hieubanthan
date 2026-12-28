"use client";
// KD-ĐS — lời đọc quẻ hai tầng: tầng ĐỜI THƯỜNG (mức · kết luận · hộp nổi bật · ba nhóm việc · câu tự soi) hiện ngay;
// tầng HỌC THUẬT (vì sao nói vậy · ba cách đọc cùng một quẻ · lời kinh nguyên văn · bản đọc đầy đủ) gập lại, bấm mới mở.
// Component THUẦN: mọi chữ do engine dựng (`doc_que`), web không tự tính, không thêm ý.
import { useState } from "react";
import { BookOpen, ChevronDown, Layers, ScrollText } from "lucide-react";
import { ChipMuc } from "@/components/luan-giai/BaoCaoDoiSong";
import { HopNoiBat, KiemChungBai, ViSao } from "@/components/luan-giai/HopNoiBat";
import { useTyLe } from "@/lib/ty-le-kiem-chung";
import type { Hop, Muc } from "@/components/luan-giai/kieu";
import type { ThuatNgu } from "@/components/hoi/ThuatNgu";
import { doanCoThuatNgu } from "@/components/hoi/ThuatNgu";
import { cn } from "@/lib/utils";
import { ghi } from "@/lib/do-luong";
import { ghiMoPhai } from "@/lib/thoi-quen-doc";
import { SachXuaNoi, type CauSachXua } from "@/components/huyen-hoc/SachXuaNoi";
import { GoiMoCheo, type GoiMo } from "@/components/khung/GoiMoCheo";
import { NhacToi } from "@/components/khung/NhacToi";
import { useChuKD } from "@/components/kinh-dich/chu-kinh-dich";
import { VanTron } from "@/components/huyen-hoc/CauHan";
import { PHONG_HAN } from "@/lib/phong-han";
import { NapPhongHan } from "@/components/khung/NapPhongHan";
import Lien from "@/components/khung/Lien";
import { duongTheo } from "@/lib/duong-en";

export interface GocNhin { muc: Muc; nhan: string; tom_tat?: string; can_cu: string[] }
export interface ThucChienLucHaoMuc {
  ten?: string;
  dau_hieu?: string;
  nghia_doi_thuong?: string;
  mat_tich_cuc?: string;
  mat_tieu_cuc_can_chu_y?: string;
  ung_ky?: string;
  sach_ghi?: { nguon?: string; tom_y?: boolean };
}
export interface GocNhinLucHao extends GocNhin {
  dung_than: string | null; phuc: boolean | null; luc_thu: string[];
  hao: { vi_tri: number; dia_chi: string; ngu_hanh: string; luc_than: string; the_ung: string | null; luc_thu: string; dong: boolean; tong: string;
    tuan_khong?: boolean; nguyet_pha?: boolean; nhat_pha?: boolean; am_dong?: boolean; nhap_mo?: boolean; nhat_hop?: boolean;
    hoa?: { dia_chi: string; loai: string } | null; phuc?: { luc_than: string; dia_chi: string } }[];
  ung_ky: { chi: string; ly_do: string; ngay_gan_nhat: string; sau_bao_nhieu_ngay: number }[];
  thuc_chien_luu_y?: { dung_than_ten?: string; dung_than?: ThucChienLucHaoMuc; nguyen_tac?: ThucChienLucHaoMuc & { ma?: string } } | null;
}
export interface GocNhinMaiHoa extends GocNhin { the: string; dung: string; ho: { thuong: string; ha: string }; bien: string; luu_y?: string | null }
export interface DocQueKq {
  muc: Muc; nhan_muc: string; mo_ta_muc?: string; ket_luan: string;
  hop: Hop[]; doan: string[];
  hanh_dong: { muc: Muc; nhan: string; viec: string[] }[];
  can_cu: { tieu_de: string; noi_dung: string }[];
  cau_tu_soi?: string | null;
  loi_kinh: {
    tieu_de: string; han: string; dich: string; y?: string | null; nom_na?: string | null; thoan?: string | null; chu?: boolean;
    /** KT-TT: Tiểu tượng của hào + lời Trình Di, Chu Hy (engine trích từ bản dịch Ngô Tất Tố; web chỉ hiện). */
    tieu_tuong?: { han: string; dich: string } | null; trinh?: string | null; chu_hy?: string | null; nguoi_dich?: string | null;
    /** TK-2 việc 4: bản dịch James Legge (1882) — chỉ bản Anh, chỉ quẻ đã qua bộ kiểm cấu trúc (engine quyết). */
    legge?: { dich: string; nguoi_dich: string } | null;
  }[];
  goc_nhin: { chinh: string; nghia_ly: GocNhin; mai_hoa: GocNhinMaiHoa | null; luc_hao: GocNhinLucHao | null };
  ung_ky: { chi: string; ly_do: string; ngay_gan_nhat: string; sau_bao_nhieu_ngay: number }[];
  cau_lien_quan: string[];
  chu_de: { ma: string; ten: string; dung_than: string | null };
  mot_que_mot_viec?: string;
  /** MASTER-1: lời thường của từng trạng thái hào (KB) + đường dẫn trang kiến thức của quẻ bản. Engine cũ chưa có → tự ẩn. */
  trang_thai?: Record<string, string>; trang_que?: { so: number; duong: string } | null;
  /** KC-3: mã ý định chung + gợi mở sang mảng khác. */
  y_dinh_chung?: string | null; goi_mo?: GoiMo | null;
  /** WS-5: câu Tăng San Bốc Dịch của chương ứng với việc được hỏi (engine cũ chưa có → khối tự ẩn). */
  sach_xua?: CauSachXua[];
  /** TK-2: bài từ «Tiêu Thị Dịch Lâm» của quẻ bản → quẻ biến (nguyên văn; engine cũ / bài nặng → không có). */
  dich_lam?: { han: string; tu: string; den: string; co_bien: boolean } | null;
  /** KD-V3: gói trả lời theo việc (engine): kiểu câu, vai, nghiêng, xu hướng hào làm chủ, dụng thần theo việc. Chỉ hiển thị. */
  tra_loi?: { kieu?: string; vai?: string; nghieng?: string; nhan_nghieng?: string; nhan_tag?: string | null; nguon_tag?: string | null;
    khac_chieu?: string[]; dung_than?: { chinh?: string; phu?: string; ten?: string; ten_phu?: string }; van_ai?: string } | null;
  /** KD-V3 hướng C: "tra_loi" = phần trả lời có bản AI diễn đạt (`tra_loi.van_ai`, đã qua bộ kiểm engine); "mau" = bản mẫu. */
  dien_dat?: "tra_loi" | "mau";
}

/** "Tuất" → "tuat" (mã nhắc chỉ a-z). */
const maChi = (chi: string) => chi.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const PHAI3 = new Set(["nghia_ly", "mai_hoa", "luc_hao"]);

function Gap({ id, Icon, tieuDe, children, testId, onMo }: { id: string; Icon: typeof BookOpen; tieuDe: string; children: React.ReactNode; testId?: string; onMo?: () => void }) {
  const [mo, setMo] = useState(false);
  return (
    <div className="rounded-xl border border-line/70 bg-bg/30" data-testid={testId}>
      <button type="button" aria-expanded={mo} aria-controls={id} onClick={() => { if (!mo) onMo?.(); setMo((v) => !v); }}
        className="flex min-h-10 w-full items-center gap-2 px-3 py-2 text-left text-sm text-fg-muted hover:text-fg">
        <Icon className="size-4 text-gold" aria-hidden /><span className="flex-1">{tieuDe}</span>
        <ChevronDown className={cn("size-4 transition-transform", mo && "rotate-180")} aria-hidden />
      </button>
      {mo && <div id={id} className="border-t border-line/70 px-3 py-3 text-sm">{children}</div>}
    </div>
  );
}

export function DocQue({ dq, thuatNgu, vanDayDu, onHoi, id, anKetLuan = false, tenQue }: {
  dq: DocQueKq; thuatNgu?: ThuatNgu[]; /** lời đọc đầy đủ theo sách (cau_tra_loi) — gập */ vanDayDu?: string;
  onHoi?: (cau: string) => void; id: string; /** nơi gọi đã hiện kết luận làm lời chính */ anKetLuan?: boolean;
  /** tên quẻ bản (nhãn mốc nhắc). */ tenQue?: string;
}) {
  const [nhom, setNhom] = useState(0);
  // EN-ALL GĐ 6: chữ cố định theo ngôn ngữ trang; mã (lục thân, chi, hành, lục thú, quái…) qua `ten_hien` (TenHienProvider ở nơi gọi).
  const { c, en, ban, ten, ngayNgan } = useChuKD();
  const tenPhai = (k: string) => (PHAI3.has(k) ? c(`dq.phai_${k}`) : k);
  const [moPhai, setMoPhai] = useState<Record<string, boolean>>({});
  const gn = dq.goc_nhin;
  const cac = (["nghia_ly", "mai_hoa", "luc_hao"] as const).filter((k) => gn[k]);
  // KC-5: tín hiệu ngầm — mở cách đọc nào thì đếm trên máy (không chữ); đo bằng mã.
  const moCachDoc = (k: string) => {
    const dangMo = moPhai[k] ?? k === gn.chinh;
    setMoPhai((m) => ({ ...m, [k]: !dangMo }));
    if (!dangMo) { ghiMoPhai(k); ghi("chart_interacted", { mo_dun: "kinhdich", kind: `mo_phai:${k}` }); }
  };
  const ungKy = (gn.luc_hao?.ung_ky ?? dq.ung_ky ?? []).slice(0, 3);
  // HỌC-ĐS: hộp đọc quẻ có mã ds.kinhdich.* → kiểm chứng; phái ghi kèm phiếu = cách đọc chính.
  const tyLe = useTyLe(dq.hop.map((h) => h.ma_mau).filter((x): x is string => Boolean(x)));
  return (
    <KiemChungBai.Provider value={{ tyLe, phai: gn.chinh }}>
    <div className="space-y-4" data-testid="doc-que">
      <div className="flex flex-wrap items-center gap-2">
        <ChipMuc muc={dq.muc} nhan={dq.nhan_muc} />
        <span className="text-xs text-fg-faint">{c(dq.chu_de.ma === "khac" ? "dq.chu_de_khac" : "dq.chu_de", { ten: dq.chu_de.ten, phai: tenPhai(gn.chinh) })}</span>
        {dq.tra_loi?.nhan_tag && (
          <span className="rounded-full border border-line/70 px-2 py-0.5 text-xs text-fg-muted" data-testid="xu-huong-hao" title={dq.tra_loi.nguon_tag ? c("dq.lam_chu_title", { x: dq.tra_loi.nguon_tag }) : undefined}>
            {c("dq.lam_chu", { x: dq.tra_loi.nhan_tag })}
          </span>
        )}
      </div>
      {!anKetLuan && <p className="text-lg leading-relaxed text-fg" data-testid="ket-luan">{dq.ket_luan}</p>}
      {cac.length >= 2 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-fg-muted" data-testid="ba-cach-dai">
          <span>{c("dq.dai_td")}</span>
          {cac.map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5" data-phai-dai={k}>
              <span className={cn(k === gn.chinh && "font-semibold text-fg")}>{tenPhai(k)}</span><ChipMuc muc={gn[k]!.muc} nhan={gn[k]!.nhan} />
            </span>
          ))}
          {dq.tra_loi?.khac_chieu && dq.tra_loi.khac_chieu.length > 0 && <span className="basis-full text-[rgb(var(--chuy-chu))]" data-testid="ba-cach-khac">{c("dq.dai_khac")}</span>}
        </div>
      )}
      {dq.hop.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {dq.hop.map((h, i) => <HopNoiBat key={`${h.loai}-${i}`} hop={h} thuatNgu={thuatNgu} />)}
        </div>
      )}
      <div className="prose-vn space-y-2 text-[0.95rem] leading-relaxed text-fg-muted">{doanCoThuatNgu(dq.doan.join("\n\n"), thuatNgu)}</div>

      {gn.luc_hao?.thuc_chien_luu_y && (
        <section className="rounded-2xl border border-gold/30 bg-surface/50 p-4 text-sm" data-testid="luc-hao-thuc-chien">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow text-gold">{c("dq.lh_thuc_chien")}</span>
            {gn.luc_hao.dung_than && (
              <span className="rounded-full border border-gold/35 bg-gold/10 px-2.5 py-0.5 text-xs font-medium text-gold">
                {c("dq.lh_dung_than", { ten: gn.luc_hao.thuc_chien_luu_y.dung_than_ten ?? gn.luc_hao.dung_than })}
              </span>
            )}
            {gn.luc_hao.thuc_chien_luu_y.nguyen_tac?.ten && (
              <span className="rounded-full border border-[rgb(var(--chuy)/0.55)] bg-[rgb(var(--chuy)/0.1)] px-2.5 py-0.5 text-xs font-medium text-[rgb(var(--chuy-chu))]">
                {gn.luc_hao.thuc_chien_luu_y.nguyen_tac.ten}
              </span>
            )}
          </div>
          {gn.luc_hao.thuc_chien_luu_y.nguyen_tac?.dau_hieu && (
            <p className="mt-2 text-xs font-medium text-gold" data-testid="luc-hao-dau-hieu">
              ▸ {gn.luc_hao.thuc_chien_luu_y.nguyen_tac.dau_hieu}
            </p>
          )}
          {(gn.luc_hao.thuc_chien_luu_y.nguyen_tac?.nghia_doi_thuong || gn.luc_hao.thuc_chien_luu_y.dung_than?.nghia_doi_thuong) && (
            <p className="mt-2 text-sm leading-relaxed text-fg">
              {gn.luc_hao.thuc_chien_luu_y.nguyen_tac?.nghia_doi_thuong ?? gn.luc_hao.thuc_chien_luu_y.dung_than?.nghia_doi_thuong}
            </p>
          )}
          {(() => {
            // MASTER-1: hào đại diện cho việc được hỏi — sức theo tháng / ngày và trạng thái (trống, bị xung, bị giam…)
            // engine đã tính; lời thường của từng trạng thái lấy từ KB (`dq.trang_thai`). Web chỉ vẽ.
            const lh = gn.luc_hao;
            const dt = lh.dung_than;
            const haoDt = dt ? lh.hao.filter((h) => (dt === "Thế" || dt === "Ứng" ? h.the_ung === dt : h.luc_than === dt)) : [];
            if (!haoDt.length) return null;
            const CO = ["tuan_khong", "nguyet_pha", "nhat_pha", "nhap_mo", "am_dong", "nhat_hop"] as const;
            return (
              <div className="mt-3 rounded-xl border border-line/70 bg-bg/40 p-3" data-testid="hao-dai-dien">
                <p className="eyebrow">{(() => {
                  // Tên engine trả thường đã là "hào đại diện cho …" → không ghép thêm tiêu đề (trước lặp hai lần).
                  const tenDt = dq.tra_loi?.dung_than?.ten;
                  if (!tenDt) return c("dq.hd_td");
                  return ban || /^(hào đại diện|the line)/i.test(tenDt) ? tenDt : `${c("dq.hd_td")} — ${tenDt}`;
                })()}</p>
                <ul className="mt-1.5 space-y-2">
                  {haoDt.map((h) => {
                    const co = CO.filter((k) => h[k] && dq.trang_thai?.[k]);
                    return (
                      <li key={h.vi_tri} className="text-xs leading-relaxed">
                        <p className="text-fg">
                          <b>{c("dq.hd_hao", { vt: String(h.vi_tri), chi: ten("chi", h.dia_chi), hanh: ten("hanh", h.ngu_hanh) })}</b>
                          {" — "}{c("dq.hd_suc", { tong: ten("vuong_suy", h.tong) })}
                          {h.dong ? `${c("dq.dau_cham_phay")}${h.hoa ? c("dq.hd_dong_hoa", { chi: ten("chi", h.hoa.dia_chi), loai: ten("hoa_hao", h.hoa.loai) }) : c("dq.hd_dong")}` : ""}{c("dq.dau_cham")}
                        </p>
                        {co.map((k) => <p key={k} className="mt-0.5 text-[rgb(var(--chuy-chu))]" data-testid="hao-trang-thai">▸ {dq.trang_thai![k]}</p>)}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })()}
          {(() => {
            // Engine bỏ vế nói ngược mức của cách đọc (BD-1b) → chỉ vẽ ô có chữ.
            const tc = gn.luc_hao.thuc_chien_luu_y;
            const tot = [tc.dung_than?.mat_tich_cuc, tc.nguyen_tac?.mat_tich_cuc].filter((x): x is string => !!x);
            const luuY = [tc.dung_than?.mat_tieu_cuc_can_chu_y, tc.nguyen_tac?.mat_tieu_cuc_can_chu_y].filter((x): x is string => !!x);
            if (!tot.length && !luuY.length) return null;
            return (
              <div className={cn("mt-3 grid gap-3", tot.length && luuY.length && "sm:grid-cols-2")}>
                {tot.length > 0 && (
                  <div className="the-tot rounded-xl border p-3 text-xs leading-relaxed text-fg">
                    <p className="font-semibold text-[rgb(var(--tot-chu))]">{c("dq.lh_thuan_loi")}</p>
                    {tot.map((x, i) => <p key={i} className={cn("text-fg-muted", i ? "mt-1.5 border-t border-line/50 pt-1.5" : "mt-1")}>{x}</p>)}
                  </div>
                )}
                {luuY.length > 0 && (
                  <div className="the-chuy rounded-xl border p-3 text-xs leading-relaxed text-fg">
                    <p className="font-semibold text-[rgb(var(--chuy-chu))]">{c("dq.lh_nen_chu_y")}</p>
                    {luuY.map((x, i) => <p key={i} className={cn("text-fg-muted", i ? "mt-1.5 border-t border-line/50 pt-1.5" : "mt-1")}>{x}</p>)}
                  </div>
                )}
              </div>
            );
          })()}
          {gn.luc_hao.thuc_chien_luu_y.nguyen_tac?.ung_ky && (
            <p className="mt-2.5 rounded-xl border border-moon/30 bg-moon/10 px-3 py-2 text-xs leading-relaxed text-fg" data-testid="luc-hao-ung-ky">
              <span className="font-semibold text-moon">{c("dq.lh_ung_ky")}{c("dq.dau_hai_cham")}</span>{gn.luc_hao.thuc_chien_luu_y.nguyen_tac.ung_ky}
            </p>
          )}
          {(gn.luc_hao.thuc_chien_luu_y.dung_than?.sach_ghi?.nguon || gn.luc_hao.thuc_chien_luu_y.nguyen_tac?.sach_ghi?.nguon) && (
            <p className="mt-3 text-[11px] text-fg-faint">
              {c("dq.lh_nguyen_van")}{c("dq.dau_hai_cham")}
              {[gn.luc_hao.thuc_chien_luu_y.dung_than?.sach_ghi?.nguon, gn.luc_hao.thuc_chien_luu_y.nguyen_tac?.sach_ghi?.nguon]
                .filter((x, i, a): x is string => !!x && a.indexOf(x) === i).join(" · ")}
            </p>
          )}
        </section>
      )}

      {dq.hanh_dong.length > 0 && (
        <section aria-label={c("dq.viec_aria")} className="rounded-xl border border-line/70 bg-surface/40 p-3" data-testid="hanh-dong">
          <div role="tablist" className="flex flex-wrap gap-1.5">
            {dq.hanh_dong.map((n, i) => (
              <button key={n.muc} role="tab" type="button" aria-selected={i === nhom} onClick={() => setNhom(i)}
                data-muc={n.muc}
                className={cn("chip-muc rounded-full px-3 py-1 text-xs", i === nhom ? "font-semibold ring-1 ring-current" : "opacity-70 hover:opacity-100")}>
                {n.nhan}
              </button>
            ))}
          </div>
          <ul role="tabpanel" className="mt-3 list-disc space-y-1.5 pl-5 text-[0.95rem] text-fg">
            {(dq.hanh_dong[nhom] ?? dq.hanh_dong[0])?.viec.map((v) => <li key={v}>{v}</li>)}
          </ul>
        </section>
      )}

      {dq.trang_que?.duong && tenQue && !ban && (
        <p className="text-sm" data-testid="link-trang-que">
          <Lien href={duongTheo(en ? "en" : "vi", dq.trang_que.duong)} className="text-gold underline underline-offset-4 hover:text-fg">
            {c("dq.trang_que", { ten: ten("que_ten", tenQue) })} →
          </Lien>
        </p>
      )}
      {dq.cau_tu_soi && (
        <p className="rounded-xl bg-moon/10 px-4 py-2.5 text-moon" data-testid="cau-tu-soi">
          <span className="text-xs font-semibold uppercase tracking-wider">{c("dq.tu_hoi")}</span>
          <span className="mt-0.5 block italic">{dq.cau_tu_soi}</span>
        </p>
      )}

      {dq.cau_lien_quan.length > 0 && onHoi && (
        <div className="flex flex-wrap gap-2" data-testid="cau-lien-quan">
          <span className="self-center text-xs text-fg-faint">{c("dq.hoi_tiep")}</span>
          {dq.cau_lien_quan.map((c) => (
            <button key={c} type="button" onClick={() => onHoi(c)}
              className="rounded-full border border-line px-3 py-1 text-xs text-fg-muted hover:border-gold/60 hover:text-fg">{c}</button>
          ))}
        </div>
      )}

      {ungKy.length > 0 && (
        <div className="rounded-xl border border-line/70 bg-bg/30 p-3 text-sm" data-testid="ung-ky">
          <p className="text-xs font-semibold uppercase tracking-wider text-fg-faint">{c("dq.ung_ky")}</p>
          <ul className="mt-2 space-y-2">
            {ungKy.map((u) => (
              <li key={u.chi + u.ngay_gan_nhat} className="flex flex-wrap items-center gap-2">
                <span>{c("dq.ung_ky_dong", { chi: ten("chi", u.chi), ngay: ngayNgan(u.ngay_gan_nhat), ly_do: u.ly_do })}</span>
                {!en && <NhacToi ngay={u.ngay_gan_nhat} ma={`kd.ungky.${maChi(u.chi)}`} moDun="kinhdich"
                  nhan={`Ngày ${u.chi} — mốc ứng kỳ${tenQue ? ` quẻ ${tenQue}` : ""} (${dq.chu_de.ten})`} duong="/kinh-dich" />}
              </li>
            ))}
          </ul>
        </div>
      )}
      <SachXuaNoi ds={dq.sach_xua} moDun="kinhdich" tieuDe={c("dq.sach_xua_tieu_de")}
        moTa={c("dq.sach_xua_mo_ta", { viec: dq.chu_de.ten.toLowerCase() })} />
      {dq.goi_mo && !en && <GoiMoCheo goiMo={dq.goi_mo} moDun="kinhdich" gon />}

      {/* ---- tầng học thuật: gập ---- */}
      <ViSao canCu={dq.can_cu.map((c) => `${c.tieu_de}: ${c.noi_dung}`)} thuatNgu={thuatNgu} />
      <div className="space-y-2">
        {dq.dich_lam && (
          <Gap id={`${id}-dich-lam`} Icon={BookOpen} tieuDe={c("dq.dich_lam_tieu_de")} testId="dich-lam"
            onMo={() => ghi("chart_interacted", { mo_dun: "kinhdich", kind: "mo_dich_lam" })}>
            <p className="text-fg-muted"><VanTron text={c(dq.dich_lam.co_bien ? "dq.dich_lam_bien" : "dq.dich_lam_tinh", { tu: dq.dich_lam.tu, den: dq.dich_lam.den })} /></p>
            <p className="mt-2 font-serif text-base leading-relaxed text-fg" lang="zh-Hant">{dq.dich_lam.han}</p>
            <p className="mt-2 text-xs text-fg-faint">{c("dq.dich_lam_chan")}</p>
          </Gap>
        )}
        <Gap id={`${id}-goc-nhin`} Icon={Layers} tieuDe={c("dq.ba_cach", { n: String(cac.length) })} testId="goc-nhin"
          onMo={() => ghi("chart_interacted", { mo_dun: "kinhdich", kind: "mo_goc_nhin" })}>
          <div className="space-y-3">
            {cac.map((k) => {
              const g = gn[k]!;
              const mo = moPhai[k] ?? k === gn.chinh;
              return (
                <div key={k} className={cn("rounded-lg border p-3", k === gn.chinh ? "border-gold/50" : "border-line/60")} data-phai={k}>
                  <button type="button" aria-expanded={mo} onClick={() => moCachDoc(k)} className="flex w-full flex-wrap items-center gap-2 text-left text-sm font-semibold text-fg">
                    {tenPhai(k)} <ChipMuc muc={g.muc} nhan={g.nhan} />{k === gn.chinh && <span className="text-xs font-normal text-gold">{c("dq.dang_dung")}</span>}
                    <ChevronDown className={cn("ml-auto size-4 text-fg-muted transition-transform", mo && "rotate-180")} aria-hidden />
                  </button>
                  {mo && <>
                  {g.tom_tat && <p className="mt-1 text-fg-muted">{g.tom_tat}</p>}
                  {k === "luc_hao" && gn.luc_hao && (
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead><tr className="text-fg-faint"><th className="text-left">{c("dq.cot_hao")}</th><th className="text-left">{c("dq.cot_luc_than")}</th><th className="text-left">{c("dq.cot_chi")}</th><th className="text-left">{c("dq.cot_luc_thu")}</th><th className="text-left">{c("dq.cot_ngay_thang")}</th><th className="text-left">{c("dq.cot_dong")}</th></tr></thead>
                        <tbody>
                          {[...gn.luc_hao.hao].reverse().map((h) => (
                            <tr key={h.vi_tri} className={cn(h.dong && "text-gold")}>
                              <td>{h.vi_tri}{h.the_ung ? ` (${ten("the_ung_kd", h.the_ung)})` : ""}</td><td>{ten("luc_than_kd", h.luc_than)}{h.phuc ? c("dq.phuc", { x: ten("luc_than_kd", h.phuc.luc_than) }) : ""}</td>
                              <td>{ten("chi", h.dia_chi)} {ten("hanh", h.ngu_hanh)}</td><td>{ten("luc_thu", h.luc_thu)}</td><td>{ten("vuong_suy", h.tong)}</td>
                              <td>{h.dong ? (h.hoa ? `→ ${ten("chi", h.hoa.dia_chi)} (${ten("hoa_hao", h.hoa.loai)})` : c("dq.dong")) : ""}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {gn.luc_hao.ung_ky.length > 0 && (
                        <p className="mt-2 text-xs text-fg-faint">{c("dq.ung_ky_lh", { ds: gn.luc_hao.ung_ky.map((u) => c("dq.ung_ky_lh_muc", { chi: ten("chi", u.chi), ngay: ngayNgan(u.ngay_gan_nhat), ly_do: u.ly_do })).join("; ") })}</p>
                      )}
                    </div>
                  )}
                  {k === "mai_hoa" && gn.mai_hoa && (
                    <p className="mt-1 text-xs text-fg-faint">{c("dq.mai_hoa", { the: ten("quai", gn.mai_hoa.the), dung: ten("quai", gn.mai_hoa.dung), ha: ten("quai", gn.mai_hoa.ho.ha), thuong: ten("quai", gn.mai_hoa.ho.thuong), bien: ten("quai", gn.mai_hoa.bien) })}{gn.mai_hoa.luu_y ? ` ${gn.mai_hoa.luu_y}` : ""}</p>
                  )}
                  <ul className="mt-2 space-y-1 border-l-2 border-line pl-3 text-xs text-fg-faint">{g.can_cu.map((c, i) => <li key={i}>{c}</li>)}</ul>
                  </>}
                </div>
              );
            })}
          </div>
        </Gap>
        {dq.loi_kinh.length > 0 && (
          <Gap id={`${id}-loi-kinh`} Icon={ScrollText} tieuDe={c("dq.loi_kinh")} testId="loi-kinh" onMo={() => ghi("chart_interacted", { mo_dun: "kinhdich", kind: "mo_loi_kinh" })}>
            <div className="space-y-3">
              {dq.loi_kinh.map((l, i) => (
                <div key={i}>
                  <p className="font-semibold text-fg">{l.chu ? c("dq.loi_chu") : ""}{l.tieu_de}</p>
                  <NapPhongHan /><p className="text-fg-muted" lang="zh-Hant" style={{ fontFamily: PHONG_HAN }}>「{l.han}」</p>
                  <p className="text-fg-muted">{l.dich}{l.y ? ` — ${l.y}` : ""}</p>
                  {l.legge?.dich && (
                    <p className="text-fg-faint" data-testid="loi-legge">{c("dq.legge", { x: l.legge.nguoi_dich })}{l.legge.dich}</p>
                  )}
                  {l.thoan && <p className="text-fg-faint">{c("dq.thoan")}{l.thoan}</p>}
                  {l.nom_na && <p className="text-fg-faint">{c("dq.nom_na")}{l.nom_na}</p>}
                  {l.tieu_tuong && (
                    <p className="text-fg-faint" data-testid="tieu-tuong">
                      {c("dq.tieu_tuong")}<NapPhongHan /><span lang="zh-Hant" style={{ fontFamily: PHONG_HAN }}>「{l.tieu_tuong.han}」</span> — {l.tieu_tuong.dich}
                    </p>
                  )}
                  {l.trinh && <p className="text-fg-faint" data-testid="loi-trinh-di">{c("dq.trinh")}{l.trinh}</p>}
                  {l.chu_hy && <p className="text-fg-faint" data-testid="loi-chu-hy">{c("dq.chu_hy")}{l.chu_hy}</p>}
                  {(l.trinh || l.chu_hy || l.tieu_tuong) && l.nguoi_dich && (
                    <p className="text-xs text-fg-faint">{c("dq.nguoi_dich", { x: l.nguoi_dich })}</p>
                  )}
                </div>
              ))}
            </div>
          </Gap>
        )}
        {vanDayDu && (
          <Gap id={`${id}-day-du`} Icon={BookOpen} tieuDe={c("dq.day_du")} testId="ban-day-du" onMo={() => ghi("chart_interacted", { mo_dun: "kinhdich", kind: "mo_ban_day_du" })}>
            <div className="space-y-2 text-fg-muted">{doanCoThuatNgu(vanDayDu, thuatNgu)}</div>
          </Gap>
        )}
      </div>
      {dq.mot_que_mot_viec && <p className="text-xs text-fg-faint">{dq.mot_que_mot_viec}</p>}
    </div>
    </KiemChungBai.Provider>
  );
}
