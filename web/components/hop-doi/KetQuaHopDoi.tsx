"use client";
import { motion, useReducedMotion } from "motion/react";
import { Ban, Handshake, HeartHandshake, MessagesSquare, Moon, Sparkles, Target, Zap } from "lucide-react";
import { EASE } from "@/lib/chuyen-dong";
import { cn } from "@/lib/utils";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import Link from "@/components/khung/Lien";

export interface VaiT {
  so: number; vai_cua_ban: string;
  vai?: string; can?: string; tranh?: string; cach_noi?: string;
}
export interface KetQuaHopDoiT {
  engine_version: string;
  a: { duong_doi: number; tu_khoa: string | null };
  b: { duong_doi: number; tu_khoa: string | null };
  cac_cap: {
    vi_tri: string; ten_vi_tri: string; so_a: number; so_b: number; cap: string;
    nghia: { hoa: string; va: string; cung_lam: string } | null;
  }[];
  /** TS-SAU — có từ khi engine luận theo loại quan hệ. */
  quan_he?: { ma: string; ten: string; tieu_de: string; trong_tam: string; cau_hoi_chung: string };
  trong_vai?: { a: VaiT; b: VaiT };
  nhip_nam?: {
    nam: number; cach_doc: string;
    a: { so: number; chu_de: string | null; y_nghia: string | null };
    b: { so: number; chu_de: string | null; y_nghia: string | null };
    cung_nhip?: boolean;
    /** KT-2: hai tháng cuối năm engine trả thêm nhịp của năm sắp tới. */
    nam_toi?: { nam: number; a: { so: number; chu_de: string | null }; b: { so: number; chu_de: string | null } };
  } | null;
  /** KT-2 — "Hai người theo tuổi": ba lớp năm sinh engine ghép từ phép so của Xem lá số 2 người (không điểm). Chỉ bản Việt. */
  theo_tuoi?: {
    lop: { ma: string; ten: string; muc: "thuan" | "binh" | "de_y"; y: string; nen: string; can_cu: string }[];
    dem: { thuan: number; de_y: number; tong: number }; tuoi: string[]; nguon: string;
  } | null;
  cach_doc: string;
  nguon: { nguon?: string | null; trang_thai?: string | null };
}

const TEN_VAI_VI: Record<string, string> = { nguoi_yeu: "người yêu", ban_be: "bạn", dong_nghiep: "người cùng làm việc", sep: "sếp", gia_dinh: "người thân" };
const TEN_VAI_EN: Record<string, string> = { nguoi_yeu: "partner", ban_be: "friend", dong_nghiep: "coworker", sep: "manager", gia_dinh: "family member" };

function Cau({ so, ten, tuKhoa, tre }: { so: number; ten: string; tuKhoa: string | null; tre: number }) {
  const giam = useReducedMotion();
  return (
    <motion.div className="flex w-28 flex-col items-center text-center sm:w-36"
      {...(giam ? {} : { initial: { opacity: 0, scale: 0.7 }, animate: { opacity: 1, scale: 1 }, transition: { delay: tre, duration: 0.7, ease: EASE } })}>
      <div className="ktt-san glass relative grid size-24 place-items-center rounded-full border-gold/50 shadow-glow sm:size-28">
        {!giam && <motion.span className="absolute inset-0 rounded-full border border-jade/40" animate={{ scale: [1, 1.18, 1], opacity: [0.6, 0, 0.6] }} transition={{ duration: 3.2, repeat: Infinity, delay: tre }} aria-hidden />}
        <span className="chu-sao font-serif text-5xl font-semibold">{so}</span>
      </div>
      <p className="mt-3 font-serif text-lg leading-tight">{ten}</p>
      {tuKhoa && <p className="mt-0.5 text-xs text-fg-muted">{tuKhoa}</p>}
    </motion.div>
  );
}

/** Hai thẻ vai giống hệt nhau (cùng số Đường đời → engine trả cùng một lời) thì gộp thành một thẻ "Hai người cùng số N". */
export const vaiTrung = (a: VaiT, b: VaiT) =>
  a.so === b.so && a.vai === b.vai && a.can === b.can && a.tranh === b.tranh && a.cach_noi === b.cach_noi;

function TheVai({ v, tieuDe, tre, phu, en }: { v: VaiT; tieuDe: string; tre: number; phu?: string; en: boolean }) {
  const giam = useReducedMotion();
  const dong = [
    { Icon: Sparkles, nhan: en ? "Tends to show up as" : "Thường thể hiện", noi: v.vai, mau: "text-gold" },
    { Icon: Target, nhan: en ? "Needs" : "Cần", noi: v.can, mau: "text-[rgb(var(--tot-chu))]" },
    { Icon: Ban, nhan: en ? "Watch out for" : "Nên tránh", noi: v.tranh, mau: "text-[rgb(var(--chuy-chu))]" },
    { Icon: MessagesSquare, nhan: en ? "How to talk with them" : "Cách nói chuyện hợp", noi: v.cach_noi, mau: "text-moon" },
  ].filter((d) => d.noi);
  const vaiTen = en ? (TEN_VAI_EN[v.vai_cua_ban] ?? v.vai_cua_ban) : (TEN_VAI_VI[v.vai_cua_ban] ?? v.vai_cua_ban);
  return (
    <motion.article className="glass rounded-2xl p-5" data-testid="the-vai"
      {...(giam ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: tre, duration: 0.5, ease: EASE } })}>
      <header className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full border border-gold/50 font-serif text-xl text-gold">{v.so}</span>
        <div>
          <h3 className="text-lg leading-tight">{tieuDe}</h3>
          <p className="text-xs text-fg-faint">
            {phu ?? (en ? `as a ${vaiTen} · Life Path ${v.so}` : `trong vai ${vaiTen} · số Đường đời ${v.so}`)}
          </p>
        </div>
      </header>
      <dl className="mt-4 space-y-3 text-[0.95rem]">
        {dong.map(({ Icon, nhan, noi, mau }) => (
          <div key={nhan} className="flex gap-3">
            <dt><Icon className={cn("mt-1 size-4", mau)} aria-label={nhan} /></dt>
            <dd><b className={mau}>{nhan}.</b> {noi}</dd>
          </div>
        ))}
      </dl>
    </motion.article>
  );
}

function NhipNam({ nn, tenA, tenB, en }: { nn: NonNullable<KetQuaHopDoiT["nhip_nam"]>; tenA: string; tenB: string; en: boolean }) {
  const o = (ten: string, x: { so: number; chu_de: string | null; y_nghia: string | null }) => (
    <div className="flex flex-1 flex-col items-center text-center">
      <div className="grid size-16 place-items-center rounded-full border border-moon/50 bg-moon/10 font-serif text-3xl text-moon">{x.so}</div>
      <p className="mt-2 font-serif text-lg">{ten}</p>
      {x.chu_de && <p className="text-sm text-moon">{x.chu_de}</p>}
      {x.y_nghia && <p className="mt-1 max-w-xs text-xs text-fg-muted">{x.y_nghia}</p>}
    </div>
  );
  return (
    <section className="glass rounded-2xl p-5" aria-labelledby="nhip-nam" data-testid="nhip-nam">
      <p className="eyebrow flex items-center gap-1.5 text-moon"><Moon className="size-3.5" aria-hidden /> {en ? `${nn.nam} rhythm` : `Nhịp năm ${nn.nam}`}</p>
      <h3 id="nhip-nam" className="mt-1 text-xl">{en ? "Which Personal Year each of you is in" : "Hai người đang ở năm cá nhân nào"}</h3>
      <div className="mt-4 flex items-start gap-4">{o(tenA, nn.a)}<div className="mt-8 h-px w-10 shrink-0 bg-moon/40" aria-hidden />{o(tenB, nn.b)}</div>
      <p className="mt-4 text-center text-xs text-fg-faint">{nn.cach_doc}</p>
      {nn.nam_toi && (
        <p className="mt-3 rounded-xl border border-line/60 bg-surface/40 px-3 py-2 text-center text-sm text-fg-muted" data-testid="nhip-nam-toi">
          {en ? `Coming up in ${nn.nam_toi.nam}: ` : `Sang năm ${nn.nam_toi.nam}: `}
          <b className="text-fg">{tenA}</b> {en ? "moves to year" : "vào năm"} {nn.nam_toi.a.so}{nn.nam_toi.a.chu_de ? ` (${nn.nam_toi.a.chu_de.toLowerCase()})` : ""}
          {" · "}<b className="text-fg">{tenB}</b> {en ? "moves to year" : "vào năm"} {nn.nam_toi.b.so}{nn.nam_toi.b.chu_de ? ` (${nn.nam_toi.b.chu_de.toLowerCase()})` : ""}.
        </p>
      )}
    </section>
  );
}

const NHAN_LOP: Record<string, string> = { thuan: "Thuận", binh: "Bình thường", de_y: "Nên để ý" };
const LOP_MAU: Record<string, string> = {
  thuan: "the-tot text-[rgb(var(--tot-chu))]", binh: "border-line/70 text-fg-muted", de_y: "the-chuy text-[rgb(var(--chuy-chu))]",
};

/** KT-2 — ba lớp theo tuổi (con giáp · bản mệnh · can năm). Web chỉ vẽ: mức, lời, căn cứ đều do engine trả; không có điểm số. */
function TheoTuoi({ tt, tenA, tenB }: { tt: NonNullable<KetQuaHopDoiT["theo_tuoi"]>; tenA: string; tenB: string }) {
  return (
    <section className="glass rounded-2xl p-5" aria-labelledby="theo-tuoi" data-testid="theo-tuoi">
      <p className="eyebrow">Thêm một cách nhìn · theo tuổi</p>
      <h3 id="theo-tuoi" className="mt-1 text-xl">{tenA} tuổi {tt.tuoi[0]}, {tenB} tuổi {tt.tuoi[1]}</h3>
      <p className="mt-1 text-sm text-fg-muted">
        Ba lớp theo năm sinh âm lịch, đọc riêng từng lớp: {tt.dem.thuan} lớp thuận, {tt.dem.de_y} lớp nên để ý, {tt.dem.tong - tt.dem.thuan - tt.dem.de_y} lớp bình thường.
        Không cộng thành điểm.
      </p>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {tt.lop.map((l) => (
          <li key={l.ma} className="rounded-xl border border-line/60 bg-surface/40 p-3.5" data-testid={`lop-tuoi-${l.ma}`} data-muc={l.muc}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif text-base text-fg">{l.ten}</span>
              <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${LOP_MAU[l.muc] ?? LOP_MAU.binh}`}>{NHAN_LOP[l.muc] ?? l.muc}</span>
            </div>
            <p className="mt-2 text-sm text-fg">{l.y}</p>
            <p className="mt-1.5 text-sm text-fg-muted"><b className="font-semibold text-fg">Nên: </b>{l.nen}</p>
            <details className="mt-2 text-xs text-fg-faint">
              <summary className="vung-cham cursor-pointer select-none">Vì sao nói vậy</summary>
              <p className="mt-1">{l.can_cu}</p>
            </details>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-fg-faint">{tt.nguon}. Muốn xem kỹ hơn theo lá số của bạn (có điểm tham khảo, kèm lý do):{" "}
        <Link href="/tu-vi#hop-tham" className="text-gold underline underline-offset-4" data-testid="theo-tuoi-sang-tu-vi">Xem lá số 2 người</Link>.
      </p>
    </section>
  );
}

// Hai "vì sao" nối bằng một sợi sáng; đọc theo loại quan hệ: mỗi người trong vai của mình, nhịp năm, rồi từng cặp số.
// Không có điểm số hợp/khắc.
export function KetQuaHopDoi({ kq, tenA, tenB }: { kq: KetQuaHopDoiT; tenA: string; tenB: string }) {
  const giam = useReducedMotion();
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  return (
    <div className="space-y-8" data-testid="ket-qua-hop-doi">
      {kq.quan_he && (
        <header className="text-center">
          <p className="eyebrow" data-testid="ten-quan-he">{kq.quan_he.ten}</p>
          <h2 className="mt-1 text-3xl sm:text-4xl">{kq.quan_he.tieu_de}</h2>
          <p className="mx-auto mt-2 max-w-2xl text-fg-muted">{kq.quan_he.trong_tam}</p>
        </header>
      )}
      <div className="flex items-center justify-center gap-2 sm:gap-6">
        <Cau so={kq.a.duong_doi} ten={tenA} tuKhoa={kq.a.tu_khoa} tre={0} />
        <motion.div className="relative h-px w-12 origin-left bg-gradient-to-r from-gold/0 via-gold to-gold/0 sm:w-28" aria-hidden
          {...(giam ? {} : { initial: { scaleX: 0 }, animate: { scaleX: 1 }, transition: { delay: 0.35, duration: 0.6, ease: EASE } })}>
          <HeartHandshake className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 text-gold" />
        </motion.div>
        <Cau so={kq.b.duong_doi} ten={tenB} tuKhoa={kq.b.tu_khoa} tre={0.2} />
      </div>
      <p className="mx-auto max-w-xl text-center text-sm text-fg-muted">{kq.cach_doc}</p>

      {kq.trong_vai && vaiTrung(kq.trong_vai.a, kq.trong_vai.b) && (
        <section aria-label={en ? "Both share the same number" : "Hai người cùng số"} className="mx-auto max-w-2xl">
          <TheVai v={kq.trong_vai.a} en={en} tieuDe={en ? `Both share Life Path ${kq.trong_vai.a.so}` : `Hai người cùng số ${kq.trong_vai.a.so}`} tre={0.1}
            phu={en
              ? `Both ${tenA} and ${tenB} share Life Path ${kq.trong_vai.a.so} — these notes apply to both of you.`
              : `Cả ${tenA} và ${tenB} cùng số Đường đời ${kq.trong_vai.a.so} — điều dưới đây đúng với cả hai.`} />
        </section>
      )}
      {kq.trong_vai && !vaiTrung(kq.trong_vai.a, kq.trong_vai.b) && (
        <section aria-label={en ? "Each person in this role" : "Mỗi người trong vai của mình"} className="grid gap-4 md:grid-cols-2">
          <TheVai v={kq.trong_vai.b} en={en} tieuDe={en ? `What helps to know about ${tenB}` : `Điều nên biết về ${tenB}`} tre={0.1} />
          <TheVai v={kq.trong_vai.a} en={en} tieuDe={en ? `What helps ${tenB} know about ${tenA}` : `Điều ${tenB} nên biết về ${tenA}`} tre={0.2} />
        </section>
      )}

      {kq.nhip_nam && <NhipNam nn={kq.nhip_nam} tenA={tenA} tenB={tenB} en={en} />}
      {kq.theo_tuoi && !en && <TheoTuoi tt={kq.theo_tuoi} tenA={tenA} tenB={tenB} />}

      <div className="grid gap-4 md:grid-cols-2">
        {kq.cac_cap.map((c) => (
          <article key={c.vi_tri} className="glass rounded-2xl p-5" data-testid={`cap-${c.vi_tri}`}>
            <header className="flex items-baseline justify-between gap-3">
              <h3 className="text-xl">{c.ten_vi_tri}</h3>
              <span className="font-serif text-lg text-gold">{c.so_a} × {c.so_b}</span>
            </header>
            {c.nghia ? (
              <dl className="mt-4 space-y-2.5 text-[0.95rem]">
                <div className="the-tot flex gap-3 rounded-xl border p-3"><dt><Sparkles className="mt-1 size-4 text-[rgb(var(--tot-chu))]" aria-label={en ? "Where you flow" : "Điểm hoà"} /></dt><dd><b className="text-[rgb(var(--tot-chu))]">{en ? "Where you flow." : "Điểm hoà."}</b> {c.nghia.hoa}</dd></div>
                <div className="the-chuy flex gap-3 rounded-xl border p-3"><dt><Zap className="mt-1 size-4 text-[rgb(var(--chuy-chu))]" aria-label={en ? "Where you rub" : "Điểm va"} /></dt><dd><b className="text-[rgb(var(--chuy-chu))]">{en ? "Where you rub." : "Điểm va."}</b> {c.nghia.va}</dd></div>
                <div className="glass-read flex gap-3 rounded-xl p-3"><dt><Handshake className="mt-1 size-4 text-gold" aria-label={en ? "Try together" : "Cùng làm"} /></dt><dd><b className="text-gold">{en ? "Try together." : "Cùng làm."}</b> {c.nghia.cung_lam}</dd></div>
              </dl>
            ) : <p className="mt-3 text-sm text-fg-faint">{en ? `No knowledge-base entry yet for pair ${c.cap}.` : `Kho tri thức chưa có nghĩa cho cặp ${c.cap}.`}</p>}
          </article>
        ))}
      </div>

      {kq.quan_he && (
        <p className="mx-auto max-w-2xl rounded-2xl border border-moon/30 bg-moon/[0.06] px-5 py-4 text-center font-serif text-lg italic text-moon">
          “{kq.quan_he.cau_hoi_chung}”
        </p>
      )}
      {kq.nguon.nguon && (
        <p className="text-center text-xs text-fg-faint">
          {en ? "Source: " : "Nguồn: "}{kq.nguon.nguon}
        </p>
      )}
    </div>
  );
}
