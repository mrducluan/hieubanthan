"use client";
import { caoDinhTren } from "@/lib/thanh-mang";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useChuChung } from "@/components/cms/ChuChung";
import { AnimatePresence, motion } from "motion/react";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ghi } from "@/lib/do-luong";
import type { ThuatNgu } from "@/components/hoi/ThuatNgu";
import type { KhoiTrucQuan } from "@/components/hoi/TrucQuan";
import type { Muc } from "@/components/luan-giai/kieu";
import { CongTacCheDoDoc } from "@/components/luan-giai/CheDoDoc";
import { CauTraLoi } from "@/components/hoi/CauTraLoi";
import { GoiYCoVan } from "@/components/hoi/GoiYCoVan";
import { useMaCuaToi } from "@/lib/sao";
import { useNguoiDung } from "@/lib/tai-khoan";
import { useChuHoiDap } from "@/components/luan-giai/chu-bao-cao";
import { LoiMoiChuyenGiaTuDong } from "@/components/chuyen-gia/LoiMoiChuyenGia";
import { nenMoiChuyenGia } from "@/lib/moi-chuyen-gia";
import { useCauHoiSatBan } from "@/lib/sat-ban";

export type LuanHoiChat =
  | {
      khoa?: false;
      ma: string;
      cau: string;
      tra_loi: string;
      giai_thich?: string;
      nhan: string;
      sac: Muc;
      ma_mau: string;
      phai: string;
      chuong: string;
      ten_chuong: string;
      ghi_chu?: string;
      /** HC-2d: một câu theo hoàn cảnh người dùng tự khai (chỉ khi chương đã mở). */
      voi_ban?: string;
    }
  | {
      khoa: true;
      ma: string;
      cau: string;
      sac: Muc;
      chuong: string;
      ten_chuong: string;
    };

export type DoiSongLienKetChat =
  | {
      khoa?: false;
      chuong: string;
      ten_chuong: string;
      tieu_de_hop?: string;
      muc?: Muc;
      nhan_muc?: string;
      ma_mau: string;
      phai: string;
    }
  | {
      khoa: true;
      chuong: string;
      ten_chuong: string;
    };

export interface GoNutDoiSongChat {
  ma: string;
  tieu_de: string;
  du_kien_la_so?: string;
  goc_nhin_hai_mat: string;
  viec_thuc_te: string[];
  /** Phần mượn từ chương báo cáo (trả phí theo SAO-2) — máy chủ cắt khi chương còn khoá. */
  viec_la_so?: string[];
  tu_chuong?: string;
  khoa?: boolean;
}

export interface KetQuaHoi {
  van?: string;
  /** Phần trực quan kèm câu trả lời (quẻ, cung, tứ trụ…) — hiện TRƯỚC lời trả lời. */
  phu?: ReactNode;
  /** Phần đi SAU lời trả lời (hỏi tiếp, góp ý "Đúng / Chưa đúng", bình chọn phái…): người dùng đọc xong mới được hỏi
   *  "có đúng không" (vòng thử v3 M1). */
  sau?: ReactNode;
  /** Căn cứ kỹ thuật (tên sao, cung, độ sáng…) — hiện thu gọn "Vì sao nói vậy" ngay dưới câu trả lời. */
  canCu?: string[];
  ghiChu?: string;
  /** SAO-2: lượt miễn phí còn lại / Sao vừa dùng (máy chủ báo). */
  ghiLuot?: string;
  canhBao?: string[];
  loi?: string;
  /** GN — thuật ngữ trong câu trả lời (engine tra từ điển) để gạch chân + giải nghĩa. */
  thuatNgu?: ThuatNgu[];
  /** HD-CS — khối hình engine dựng từ cùng gói bằng chứng (`truc_quan`); hiện ngay dưới lời trả lời. */
  trucQuan?: KhoiTrucQuan[];
  /** HD-CS đợt 2 — câu hỏi tiếp engine chọn (Tử vi: cung tam hợp / xung chiếu); bấm là hỏi luôn. */
  hoiTiep?: string[];
  /** EN-3 — câu không khớp tín hiệu nào: engine mời chọn câu cụ thể hơn (lời đáp mặc định vẫn hiện bên dưới). */
  hoiLai?: { cau: string; chon: string[] } | null;
  /** EN-ALL GĐ 3d — đoạn hỗ trợ mềm (engine `ho_tro`, chỉ bản Anh): hiện trong khung dịu TRÊN câu trả lời. */
  hoTro?: string;
  /** Câu khủng hoảng / từ chối / dẫn hướng (engine phan_loai.xu_ly không phải trả lời thường): không bao giờ mời mua. */
  dacBiet?: boolean;
  /** D2 (Chặng 0) — câu trả lời thẳng đồng bộ 100% từ lớp `luan_hoi` của báo cáo 99 Sao, kèm `ma_mau` nuôi DB 0017. */
  luanHoi?: LuanHoiChat;
  /** Chặng 0 — liên kết hộp đời sống & chương báo cáo cho các câu mảng đời sống ngoài 27 câu `luan_hoi`. */
  doiSongLienKet?: DoiSongLienKetChat;
  /** Chặng 1 — hộp gỡ nút đời sống hai mặt (Sau ly hôn, Vợ chồng, Góp vốn, Giải oan lời phán dọa). */
  goNutDoiSong?: GoNutDoiSongChat;
  /** VH-2 — câu "vận hạn": một dòng sao hạn tập quán + lối sang bảng sao hạn của năm. */
  saoHanNgan?: { loi: string; duong: string; ten: string };
}

interface Tin extends KetQuaHoi {
  id: number;
  ai: "ban" | "he";
}

interface Props {
  loiChao: string;
  goiY: { nhom: string; cau: string[] }[];
  gui: (cau: string) => Promise<KetQuaHoi>;
  /** Điều khiển phụ (chế độ, cách gieo…) hiện phía trên ô nhập. */
  dieuKhien?: ReactNode;
  nhanO?: string;
  goiYO?: string;
  /** Câu hỏi đẩy từ ngoài vào (vd bấm một cung trên lá số); đổi `lan` để hỏi lại. */
  cauNgoai?: { cau: string; lan: number } | null;
  /** TV-HOA-HAN: câu CHỈ điền sẵn vào ô (không tự gửi — người dùng tự đọc, sửa, bấm gửi); đổi `lan` để điền lại. */
  cauDienSan?: { cau: string; lan: number } | null;
  /** Tên mảng cho đo lường (không gửi nội dung câu hỏi). */
  moDun: string;
  /** SAT-BAN: false khi đang xem lá số người khác — không đưa câu hỏi theo hoàn cảnh của chủ máy. */
  theoHoanCanh?: boolean;
  className?: string;
  /** KD-V3 (UI Kinh Dịch): bấm câu gợi ý chỉ ĐIỀN vào ô (không gửi) — người dùng đọc lại, chọn chủ đề / cách gieo rồi tự bấm gửi. */
  chipDienSan?: boolean;
  /** KD-V3: điều khiển đặt DƯỚI ô nhập (chủ đề tự nhận, cách gieo…) — ô nhập đứng ngay sau lời chào / câu gợi ý. */
  dieuKhienDuoi?: ReactNode;
  /** KD-V3: báo chữ đang gõ cho trang (đã bỏ ngắt; trang tự debounce) — chỉ dùng để engine gợi chủ đề, không lưu. */
  onCauDoi?: (cau: string) => void;
}

// Mỗi mảng một khung chat (chủ dự án chốt): lịch sử trong phiên, gợi ý câu hỏi, không lưu phía server
// ngoài nhật ký ẩn danh đã lọc (0004/0005).
/** Câu ngắn nhất được gửi: chữ Hán, chữ Hàn hai ký tự đã đủ ý ("想死" phải tới được bộ hỗ trợ), chữ Latin ba. */
const toiThieu = (c: string) => (/[\u3400-\u9fff\uac00-\ud7a3]/.test(c) ? 2 : 3);

export function KhungChat({ loiChao, goiY, gui, dieuKhien, nhanO: nhanOVao, goiYO, cauNgoai, cauDienSan, moDun, theoHoanCanh = true, className,
                            chipDienSan = false, dieuKhienDuoi, onCauDoi }: Props) {
  const cc = useChuChung();
  const hd = useChuHoiDap();
  const cauSat = useCauHoiSatBan(moDun, theoHoanCanh);
  const nhanO = nhanOVao ?? hd.c("nhan_o");
  const [tin, setTin] = useState<Tin[]>([]);
  const [cau, setCau] = useState("");
  const [dang, setDang] = useState(false);
  const cuoi = useRef<HTMLDivElement>(null);
  const soId = useRef(0);
  const daHoi = tin.filter((t) => t.ai === "ban");
  // Bản Anh: dải câu gợi ý không lặp câu đã hỏi hoặc câu "Hỏi tiếp" của câu trả lời mới nhất (chữ bản Việt giữ như cũ).
  const daGoiY = new Set([...daHoi.map((t) => t.van ?? ""), ...([...tin].reverse().find((t) => t.ai !== "ban")?.hoiTiep ?? [])]);
  // Mã mời cho thẻ chia sẻ câu trả lời — một lượt gọi cho cả khung, chỉ khi đã đăng nhập (không mỗi câu trả lời một lượt).
  const nguoi = useNguoiDung();
  const maMoi = useMaCuaToi(Boolean(nguoi) && tin.length > 0);
  /** Câu hỏi đứng ngay trước câu trả lời `id`. */
  /** Câu trả lời MỚI NHẤT (chỉ đó mới có gợi ý sang Cố vấn). */
  const idTraLoiCuoi = [...tin].reverse().find((x) => x.ai !== "ban")?.id;
  const cauTruoc = (id: number) => [...tin].reverse().find((x) => x.ai === "ban" && x.id < id)?.van;
  const vung = useRef<HTMLDivElement>(null);
  const oNhap = useRef<HTMLTextAreaElement>(null);

  // HD-CS đợt 3 (ý 2): người nhận thẻ mở trang với ?cau=… → CHỈ khi câu thuộc danh mục câu chuẩn engine công bố cho mảng
  // này thì điền sẵn vào ô (không tự gửi — hồ sơ là của người nhận, họ tự bấm).
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("cau");
    if (!c || c.length > 120) return;
    let huy = false;
    fetch(`/api/hoi/cau-chuan?mang=${encodeURIComponent(moDun)}&cau=${encodeURIComponent(c)}`)
      .then((r) => r.json()).then((d: { co?: boolean }) => {
        if (huy || !d?.co) return;
        setCau(c);
        ghi("chart_interacted", { mo_dun: moDun, kind: "the_hoi_dien_san" });
        requestAnimationFrame(() => { vung.current?.scrollIntoView({ block: "center" }); oNhap.current?.focus({ preventScroll: true }); });
      }).catch(() => { /* không điền */ });
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- một lần khi mở trang
  }, []);

  // TV-HOA-HAN: điền sẵn từ ngoài (vd "Hỏi về sao này" ở thẻ chi tiết cung) — chỉ điền + đưa ô nhập vào màn hình.
  useEffect(() => {
    if (!cauDienSan) return;
    setCau(cauDienSan.cau);
    requestAnimationFrame(() => {
      const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      vung.current?.scrollIntoView({ block: "center", behavior: giam ? "auto" : "smooth" });
      oNhap.current?.focus({ preventScroll: true });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ khi có câu điền sẵn mới
  }, [cauDienSan?.lan]);

  // Một lần cuộn duy nhất tới khung (khung chờ / câu trả lời mới). Trang ngoài KHÔNG tự cuộn thêm khi đẩy câu vào
  // (hai lệnh cuộn mượt chồng nhau làm màn hình giật). Giảm chuyển động → nhảy thẳng.
  useEffect(() => {
    if (!tin.length) return;
    // Tự tính thay scrollIntoView({block:"nearest"}) — Chromium bỏ qua lệnh đó với mốc cao 0px ở xa màn hình.
    // Chiều cao thanh đầu trang (dính) và thanh tab dưới (điện thoại) ĐO THẬT mỗi lần, không ghi cứng.
    //  · đang chờ: đáy khung chờ "Đang soi câu hỏi…" ngay trên thanh tab dưới;
    //  · vừa có câu trả lời: mốc là BONG BÓNG CÂU HỎI, đặt ngay dưới thanh đầu trang → câu hỏi rồi câu trả lời
    //    nằm trong màn hình đầu (v3 M1). Chỉ cuộn khi câu hỏi bị che hoặc đầu câu trả lời chưa lộ đủ.
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const cuon = (top: number) => window.scrollTo({ top: Math.max(0, top), behavior: giam ? "auto" : "smooth" });
    const cao = window.innerHeight;
    const dau = caoDinhTren();
    const duoiEl = document.querySelector<HTMLElement>("[data-thanh-duoi]");
    const duoi = duoiEl && duoiEl.offsetParent !== null ? duoiEl.getBoundingClientRect().height : 0;
    const dayNhin = cao - duoi;
    if (dang) {
      const r = cuoi.current?.getBoundingClientRect();
      if (r && (r.top > dayNhin - 16 || r.top < dau + 16)) cuon(window.scrollY + r.top - (dayNhin - 16));
      return;
    }
    const khung = cuoi.current?.parentElement;
    const dsHoi = khung?.querySelectorAll<HTMLElement>("[data-testid='cau-hoi-ban']");
    const dsTra = khung?.querySelectorAll<HTMLElement>("[data-testid='cau-tra-loi']");
    // Vị trí khi đã đứng yên: trừ phần trượt lên của hiệu ứng hiện (y: 8 → 0) nếu bong bóng còn đang chạy.
    const dinh = (el?: HTMLElement) => {
      if (!el) return null;
      const t = getComputedStyle(el).transform;
      return el.getBoundingClientRect().top - (t && t !== "none" ? new DOMMatrix(t).m42 : 0);
    };
    const q = dinh(dsHoi?.[dsHoi.length - 1]);
    const a = dinh(dsTra?.[dsTra.length - 1]);
    if (q === null || a === null) return;
    const moc = dau + 12;
    // Đầu câu trả lời cần lộ ít nhất ~160px (vài dòng) trên thanh tab dưới; câu hỏi không bị thanh đầu che.
    if (q < moc || a + 160 > dayNhin) cuon(window.scrollY + q - moc);
  }, [tin.length, dang]);

  // Câu từ ngoài tới lúc đang chờ trả lời → giữ lại, hỏi ngay khi xong (không bỏ mất cú bấm).
  const cho = useRef<string | null>(null);
  useEffect(() => {
    if (!cauNgoai) return;
    if (dang) cho.current = cauNgoai.cau;
    else void hoi(cauNgoai.cau);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy khi có câu mới từ ngoài
  }, [cauNgoai?.lan]);
  useEffect(() => {
    if (dang || !cho.current) return;
    const c = cho.current;
    cho.current = null;
    void hoi(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chạy khi vừa trả lời xong
  }, [dang]);

  /** Bấm câu gợi ý: điền vào ô + đưa con trỏ vào (chipDienSan) hoặc hỏi luôn. */
  function chonGoiY(c: string) {
    if (!chipDienSan) { void hoi(c); return; }
    setCau(c);
    onCauDoi?.(c);
    ghi("chart_interacted", { mo_dun: moDun, kind: "goi_y_dien_san" });
    requestAnimationFrame(() => oNhap.current?.focus({ preventScroll: true }));
  }

  async function hoi(q: string) {
    const c = q.trim();
    if (c.length < toiThieu(c) || dang) return;
    setCau("");
    setTin((t) => [...t, { id: ++soId.current, ai: "ban", van: c }]);
    setDang(true);
    ghi("advisor_question_started", { mo_dun: moDun });
    try {
      const kq = await gui(c);
      setTin((t) => [...t, { id: ++soId.current, ai: "he", ...kq }]);
      ghi("advisor_question_completed", { mo_dun: moDun, ket_qua: kq.loi ? "loi" : "ok", ...(hd.en ? { ngon_ngu: "en" } : {}) });
    } catch {
      setTin((t) => [...t, { id: ++soId.current, ai: "he", loi: cc("hoi.loi_ket_noi") }]);
    } finally {
      setDang(false);
      onCauDoi?.("");          // sau khi gửi xong (trang đã đọc chủ đề tự nhận lúc gửi) mới xoá dòng gợi ý
    }
  }

  // HD-CS (hướng A + B): điện thoại không còn "khung trong khung" — không viền ngoài, không avatar, không bong bóng;
  // câu hỏi làm đầu đề, lời trả lời chữ to trọn chiều ngang, hình (truc_quan) ngay dưới. Máy tính giữ một khung kính.
  return (
    <div className={cn("flex flex-col sm:glass sm:rounded-2xl", className)}>
      <div className="space-y-6 py-1 sm:p-6" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-start gap-2 text-[0.95rem] text-fg-muted">
            <Sparkles className="mt-1 size-4 shrink-0 text-gold" aria-hidden />{loiChao}
          </p>
          {tin.length > 0 && <CongTacCheDoDoc moDun={moDun} nho />}
        </div>

        <AnimatePresence initial={false}>
          {tin.map((t) =>
            t.ai === "ban" ? (
              <motion.div key={t.id} id={`cau-${moDun}-${t.id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="scroll-mt-24 border-t border-line/70 pt-5" data-testid="cau-hoi-ban">
                <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-gold/90">{hd.c("ban_hoi")}</p>
                <p className="mt-1 font-serif text-xl leading-snug text-fg [text-wrap:balance]">{t.van}</p>
              </motion.div>
            ) : (
              <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="-mt-2" data-testid="cau-tra-loi">
                <CauTraLoi t={t} cauHoi={cauTruoc(t.id)} moDun={moDun} dang={dang} daHoi={daHoi.map((h) => h.van ?? "")} hoi={(c) => void hoi(c)} maMoi={maMoi} />
                {t.id === idTraLoiCuoi && !t.loi && cauTruoc(t.id) && <GoiYCoVan cau={cauTruoc(t.id)!} moDun={moDun} />}
              </motion.div>
            ),
          )}
        </AnimatePresence>

        {/* Trục 2 UX: khung chờ nằm ĐÚNG chỗ câu trả lời sẽ hiện (bóng một ô trả lời + chữ "Đang soi câu hỏi…"), để
            người vừa bấm thấy ngay hệ thống đang làm — không phải đoán. */}
        {dang && (
          <div className="-mt-2" role="status" data-testid="dang-soi">
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-sm text-fg-muted">
                <Sparkles className="size-4 animate-pulse text-gold" aria-hidden />
                {hd.c("dang_soi")}
                <span className="flex gap-1" aria-hidden>
                  {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-bounce rounded-full bg-gold/70" style={{ animationDelay: `${i * 120}ms` }} />)}
                </span>
              </p>
              <span className="block h-2.5 w-11/12 animate-pulse rounded-full bg-surface-2" aria-hidden />
              <span className="block h-2.5 w-3/4 animate-pulse rounded-full bg-surface-2" aria-hidden />
            </div>
          </div>
        )}
        <div ref={cuoi} />
      </div>

      <div ref={vung} className="mt-4 border-t border-line/70 pt-4 sm:mt-0 sm:p-5">
        {/* HD-CS đợt 2 (hướng C): đã hỏi từ 2 câu → dải câu đã hỏi, bấm để quay lại đúng câu (không phải cuộn dò). */}
        {daHoi.length > 1 && (
          <nav aria-label={hd.c("cau_da_hoi")} className="mb-3" data-testid="cau-da-hoi">
            <p className="mb-1.5 text-xs text-fg-faint">{hd.c("cau_da_hoi")}</p>
            <ol className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
              {daHoi.map((t, i) => (
                <li key={t.id} className="shrink-0">
                  <a href={`#cau-${moDun}-${t.id}`} className="flex max-w-[16rem] items-center gap-1.5 rounded-full border border-line/70 px-3 py-1.5 text-xs text-fg-muted hover:text-fg"
                    onClick={(e) => { e.preventDefault(); document.getElementById(`cau-${moDun}-${t.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
                    <span className="tabular-nums text-gold">{i + 1}</span><span className="truncate">{t.van}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 [mask-image:linear-gradient(to_right,black_88%,transparent)] [scrollbar-width:none]" aria-label={hd.c("goi_y")}>
          {cauSat.filter((c) => !daGoiY.has(c)).map((c) => (
            <button key={c} type="button" disabled={dang} onClick={() => chonGoiY(c)} title="Hợp hoàn cảnh bạn đã khai" data-testid="goi-y-sat-ban"
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-gold/60 bg-gold/10 px-3.5 py-2 text-sm text-fg transition-colors hover:border-gold active:scale-[0.97] disabled:opacity-50">
              <Sparkles className="size-3.5 text-gold" aria-hidden />{c}
            </button>
          ))}
          {goiY.flatMap((g) => g.cau.filter((c) => (!hd.en || !daGoiY.has(c)) && !cauSat.includes(c)).map((c) => (
            <button key={c} type="button" disabled={dang} onClick={() => chonGoiY(c)} title={g.nhom}
              className="min-h-10 shrink-0 rounded-full border border-line bg-surface-2/60 px-3.5 py-2 text-sm text-fg-muted transition-colors hover:border-gold/50 hover:text-fg active:scale-[0.97] disabled:opacity-50">
              {c}
            </button>
          )))}
        </div>
        {dieuKhien && <div className="mb-3">{dieuKhien}</div>}
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); void hoi(cau); }}>
          <Textarea ref={oNhap} rows={1} value={cau} maxLength={400} aria-label={nhanO} placeholder={goiYO ?? cc("hoi.o_nhap")}
            onChange={(e) => { setCau(e.target.value); onCauDoi?.(e.target.value); }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void hoi(cau); } }}
            className="max-h-40 min-h-[4.5rem] [field-sizing:content] sm:min-h-12" />
          <Button type="submit" size="icon" className="shrink-0" disabled={dang || cau.trim().length < toiThieu(cau.trim())} aria-label={hd.c("gui")}>
            <Send aria-hidden />
          </Button>
        </form>
        {dieuKhienDuoi && <div className="mt-3">{dieuKhienDuoi}</div>}
        {!hd.en && (
          <div className="mt-3 empty:hidden">
            <LoiMoiChuyenGiaTuDong
              moDun={moDun}
              kichHoat={nenMoiChuyenGia(tin, dang)}
              goiYCau={daHoi[daHoi.length - 1]?.van}
              nguon={`chat_${moDun}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
