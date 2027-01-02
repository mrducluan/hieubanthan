"use client";
// CTA-LS — mời lập lá số Tử vi / Bát tự ngay trên trang (thay thẻ "Tạo hồ sơ" mở bảng trượt). Chọn trong 3 phương án:
// (A) nâng thẻ cũ vẫn bắt bấm mở bảng · (B) form ngay trên trang + xem trước thứ sẽ nhận · (C) lá số mẫu mờ làm mồi —
// chọn B: bớt một cú bấm, người đọc thấy đúng thứ mình sẽ nhận, không gọi engine thêm. Hình minh hoạ là hình tĩnh, có
// nhãn "Minh hoạ" — không phải lá số của ai. Chữ sửa được ở CMS (nhóm "Mời lập lá số" trong bảng chữ của trang).
import { useEffect, useRef, useState } from "react";
import { Check, Clock, MessageCircleQuestion } from "lucide-react";
import Link from "@/components/khung/Lien";
import { ChuNhan } from "@/components/cms/ChuNhan";
import { TraLoiNhanhDau, useChu } from "@/components/cms/DauCms";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { NhapTungBuoc } from "@/components/hoso/NhapTungBuoc";
import { ghi } from "@/lib/do-luong";
import { maBienThe, nhomNhap } from "@/lib/thu-nghiem-nhap";
import type { HoSo } from "@/lib/hoso";
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import { MinhHoaBaCach, MinhHoaBatTu, MinhHoaThanSo, MinhHoaTuVi } from "@/components/huyen-hoc/MinhHoaMoi";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { banAnh } from "@/lib/duong-en";
import { caoDinhTren } from "@/lib/thanh-mang";
import { cn } from "@/lib/utils";

type MoDun = "tuvi" | "battu" | "chan_dung" | "thanso";
/** Lối đọc trước cho người chưa muốn nhập (chữ link = khoá `moi.la_so_mau` của bảng chữ trang). */
const DOC_TRUOC: Partial<Record<MoDun, string>> = { tuvi: "/tu-vi/la-so-mau", thanso: "/than-so/y-nghia-so" };

/** Còn thiếu gì để lập lá số (hồ sơ thần số chỉ có tên + ngày sinh) — khoá chữ lib/chu/giao-dien.ts. */
function conThieu(h: HoSo | null): string[] {
  if (!h) return [];
  return [
    !h.gio && "moi.thieu_gio",
    !h.gioi_tinh && "moi.thieu_gioi_tinh",
    !h.noi_sinh && "moi.thieu_noi_sinh",
  ].filter(Boolean) as string[];
}

export function MoiLapLaSo({ moDun, hoSo, onXong }: { moDun: MoDun; hoSo: HoSo | null; /** Sau khi lưu hồ sơ (thần số: chạy nghi thức). */ onXong?: () => void }) {
  const c = useChu();
  const { c: cg, en } = useChuGiaoDien();
  const d = useDuong();
  const { ban } = useNgonNgu();
  // NHAP-CHUNG: mọi mảng, bản Việt và Anh, trên điện thoại nhập từng câu. Khối này chỉ vẽ ở trình duyệt (chờ đọc hồ sơ trên
  // máy), nên đọc nhóm ngay lần vẽ đầu được. Người trong nhóm "buoc" tự sang form đầy đủ vẫn tính cho nhóm "buoc".
  const [nhom] = useState(() => (!ban ? nhomNhap() : null));
  const [bienThe] = useState(() => maBienThe(nhom));
  const [dien, setDien] = useState<Partial<HoSo> | null>(null);
  const tungBuoc = nhom === "buoc" && !dien;
  const daBatDau = useRef(false);
  const batDau = () => {
    if (!bienThe || daBatDau.current) return;
    daBatDau.current = true;
    ghi("chart_interacted", { mo_dun: moDun, kind: "nhap_bat_dau", bien_the: bienThe });
  };
  // Mẫu số của phép so là MỞ TRANG (không phải "thấy khối"): khối nằm ở màn đầu với nhóm này, dưới màn đầu với nhóm kia.
  const daMo = useRef(false);
  useEffect(() => {
    if (!bienThe || daMo.current) return;
    daMo.current = true;
    ghi("chart_interacted", { mo_dun: moDun, kind: "nhap_mo", bien_the: bienThe });
    // Bản từng câu không có tiêu đề khối để theo dõi: câu đầu nằm sẵn trong màn đầu → tính là đã thấy.
    if (tungBuoc && !daGhi.current) { daGhi.current = true; ghi("chart_interacted", { mo_dun: moDun, kind: "moi_lap_thay", co_ho_so: Boolean(hoSo), bien_the: bienThe }); }
  }, [bienThe, moDun, tungBuoc, hoSo]);
  // Theo dõi tiêu đề (không phải cả khối): trên điện thoại khối cao hơn màn hình, tỉ lệ diện tích không bao giờ đủ ngưỡng.
  const ref = useRef<HTMLHeadingElement>(null);
  const khoi = useRef<HTMLElement>(null);
  const daGhi = useRef(false);
  const thieu = conThieu(hoSo);
  // Đo: thấy khối → bấm gửi (profile_created do NhapHoSo ghi). Một lần mỗi lượt vào trang.
  useEffect(() => {
    const el = ref.current;
    if (!el || daGhi.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((ds) => {
      if (ds.some((d) => d.isIntersecting) && !daGhi.current) { daGhi.current = true; ghi("chart_interacted", { mo_dun: moDun, kind: "moi_lap_thay", co_ho_so: Boolean(hoSo), bien_the: bienThe }); io.disconnect(); }
    }, { threshold: 1 });
    io.observe(el);
    return () => io.disconnect();
  }, [moDun, hoSo, bienThe]);

  const tieuDe = hoSo && thieu.length
    ? c("moi.tieu_de_thieu", { so: String(thieu.length), thieu: thieu.map((k) => cg(k)).join(", ") })
    : c("moi.tieu_de");
  const nhan = [1, 2, 3, 4].map((i) => c(`moi.nhan_${i}`)).filter(Boolean);

  const xong = () => {
    ghi("chart_interacted", { mo_dun: moDun, kind: "moi_lap_gui", co_ho_so: Boolean(hoSo), bien_the: bienThe });
    // Thần số: trang chuyển sang nghi thức "đang tính" rồi số lớn — trang tự cuộn về đầu, không cuộn ở đây.
    if (onXong) { onXong(); return; }
    // UX (EN-ALL GĐ 4, áp cả bản Việt): khối mời biến mất ngay khi có hồ sơ, trang co lại và trình duyệt đứng ở gần
    // cuối trang (điện thoại thấy khối "Kiến thức…", không thấy lá số). Nhớ vị trí đầu khối TRƯỚC khi gỡ, rồi đưa
    // đúng chỗ đó (nơi lá số hiện ra) lên dưới thanh đầu trang.
    const el = khoi.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY;
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => window.scrollTo({ top: Math.max(0, y - caoDinhTren() - 12), behavior: giam ? "auto" : "smooth" }), 120);
  };

  // Tên khối cố định (không trỏ vào h2): tiêu đề động "…còn thiếu: nơi sinh" sẽ trùng nhãn ô "Nơi sinh" của form.
  return (
    <>
    <section ref={khoi} aria-label={cg(`moi.aria_${moDun}`)} data-testid="moi-lap-la-so"
      onPointerDownCapture={batDau} onKeyDownCapture={batDau}
      className={cn("relative overflow-hidden rounded-3xl border border-gold/45 bg-gradient-to-br from-gold/[0.09] via-surface/70 to-bg/40 p-5 shadow-[0_0_60px_-24px_rgb(var(--gold)/0.55)] sm:p-8", tungBuoc && "p-3.5")}>
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold/10 blur-3xl" aria-hidden />
      <div className="relative grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-6">
        <div className={cn("lg:col-start-1", tungBuoc && "hidden")}>
          <p className="eyebrow text-gold">{c("moi.nhan_tren")}</p>
          <h2 ref={ref} className="mt-2 font-serif text-2xl leading-tight sm:text-3xl"><ChuNhan chu={tieuDe} /></h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-fg-muted sm:text-base">{c("moi.cau_phu")}</p>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className={cn(!tungBuoc && "rounded-2xl border border-line/70 bg-bg/70 p-4 shadow-card sm:p-5")}>
            {tungBuoc
              ? <NhapTungBuoc macDinh={hoSo} can={moDun === "thanso" ? undefined : "day_du"} moDun={moDun} bienThe={bienThe} nutGui={c("moi.nut")} onXong={xong} onFormDayDu={setDien} />
              : <NhapHoSo macDinh={hoSo} dien={dien ?? undefined} can={moDun === "thanso" ? undefined : "day_du"} nutGui={c("moi.nut")} onXong={xong} />}
            {!tungBuoc && <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-fg-faint">
              <Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden />{c("moi.tran_an")}
            </p>}
          </div>
        </div>

        <div className="nb-kem space-y-5 lg:col-start-1 lg:row-start-2">
          {nhan.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-fg">{c("moi.nhan_tieu_de")}</p>
              <ul className="mt-2 space-y-2">
                {nhan.map((t, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-fg-muted sm:text-[0.95rem]">
                    <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden /><span><ChuNhan chu={t} lopNhan="text-fg" /></span>
                  </li>
                ))}
              </ul>
              {c("moi.ghi_chu_nhan") && <p className="mt-2 text-xs text-fg-faint">{c("moi.ghi_chu_nhan")}</p>}
            </div>
          )}
          <figure className="hidden sm:block">
            {moDun === "tuvi" ? <MinhHoaTuVi /> : moDun === "battu" ? <MinhHoaBatTu /> : moDun === "thanso" ? <MinhHoaThanSo /> : <MinhHoaBaCach />}
            <figcaption className="mt-1.5 text-xs text-fg-faint">{c("moi.minh_hoa")}</figcaption>
          </figure>
          {/* Ba bản Hán / Hàn chưa có trang đọc trước: không hỏi "chưa muốn nhập?" rồi để trống */}
          {!(ban && moDun === "thanso") && <p className="flex items-start gap-1.5 text-xs text-fg-faint">
            <MessageCircleQuestion className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>{c("moi.chua_san_sang")}{DOC_TRUOC[moDun] && c("moi.la_so_mau") && (!en || (banAnh(DOC_TRUOC[moDun]!) && !ban)) && <> <Link href={d(DOC_TRUOC[moDun]!)} className="text-gold underline underline-offset-2">{c("moi.la_so_mau")}</Link></>}</span>
          </p>}
        </div>
      </div>
    </section>
    {/* Điện thoại: đầu trang cất "Trả lời nhanh" để câu hỏi đầu nằm trong màn đầu → đặt lại ngay dưới form (trang trụ, người tìm Google vẫn cần đọc). */}
    {tungBuoc && <TraLoiNhanhDau className="mt-5" />}
    </>
  );
}
