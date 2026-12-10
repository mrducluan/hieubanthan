"use client";
// Gate 1 — cuối mỗi bài đọc (mọi mảng): mốc "đọc xong" (reading_completed khi cuộn tới + đã cuộn + ở ≥ 10 giây, mỗi phiên
// một lần mỗi mảng). Nghĩa "đọc xong" từng mảng: Thần số/chiều sâu = tới hết 4 thẻ cốt lõi / phần chiều sâu; Tử vi, Bát tự
// = cuộn qua lá số + chi tiết + cách cục tới khối luận giải; Kinh Dịch = có lời quẻ và cuộn xuống dưới khung hỏi;
// Phong thuỷ = qua la bàn + công cụ hướng nhà; Hợp đôi = hết phần so hai người; Hôm nay = hết thẻ ngày/tháng/năm.
// + góp ý 1 chạm (feedback_submitted, huu_ich) + chỗ cho lời mời chia sẻ của mảng (Gate 2) + khối "Đọc tiếp về bạn" (CTA-1).
// Đặt SAU phần bài đọc.
import { useEffect, useRef, type ReactNode } from "react";
import { batDauDoc, docXong } from "@/lib/do-luong";
import { dangChanDocXong, ngheChanDocXong } from "@/lib/doc-xong-cho";
import { CuoiPhanXem } from "@/components/cta/CuoiPhanXem";
import { MANG_TU_MO_DUN } from "@/lib/goi-y-cheo";
import { GopY } from "./GopY";
import { CtaCuoiBai } from "./CtaCuoiBai";
import { GoiMoCheo, type GoiMo } from "./GoiMoCheo";
import { useChuGiaoDien } from "./chu-giao-dien";
import { useNgonNgu } from "./NgonNgu";

/** Ghi reading_started một lần khi `sanSang` (kết quả của mảng đã hiện). */
export function useBatDauDoc(moDun: string, sanSang: boolean): void {
  useEffect(() => { if (sanSang) batDauDoc(moDun); }, [moDun, sanSang]);
}

/** Mốc vô hình cuối bài: reading_completed khi (1) mốc lọt vào màn hình, (2) người dùng ĐÃ CUỘN trang từ lúc bài hiện,
 *  (3) đã ở với bài ít nhất `giayToiThieu` giây — tránh đếm "đọc xong" khi trang ngắn vừa mở đã thấy cuối bài,
 *  (4) Trục 1: báo cáo chương gập phía trên (Luận giải toàn bộ) không còn "chặn" — tức đã mở và cuộn hết chương cuối
 *  được đọc (lib/doc-xong-cho). Chặn được mở khi mốc đang trong màn hình → tính ngay (vẫn cần đã cuộn + đủ giây). */
export function MocDocXong({ moDun, them, giayToiThieu = 10 }: { moDun: string; them?: Record<string, unknown>; giayToiThieu?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const thamSo = useRef(them);
  thamSo.current = them;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const t0 = Date.now();
    let thay = false, daCuon = false, xong = false, hen: ReturnType<typeof setTimeout> | undefined;
    const thu = () => {
      if (xong || !thay || !daCuon || dangChanDocXong(moDun)) return;
      const conLai = giayToiThieu * 1000 - (Date.now() - t0);
      if (conLai > 0) { clearTimeout(hen); hen = setTimeout(thu, conLai); return; }
      xong = true; docXong(moDun, thamSo.current); io.disconnect(); window.removeEventListener("scroll", cuon);
    };
    const cuon = () => { daCuon = true; thu(); };
    const io = new IntersectionObserver(([e]) => { thay = Boolean(e?.isIntersecting); thu(); }, { threshold: 0.1 });
    io.observe(el);
    window.addEventListener("scroll", cuon, { passive: true });
    const boNghe = ngheChanDocXong(thu);
    return () => { io.disconnect(); window.removeEventListener("scroll", cuon); clearTimeout(hen); boNghe(); };
  }, [moDun, giayToiThieu]);
  return <div ref={ref} aria-hidden className="h-px w-full" data-testid={`doc-xong-${moDun}`} />;
}

export function CuoiBaiDoc({ moDun, cauHoi, chiaSe, maYDinh, goiMo, khongCta = false, khongGopY = false }: {
  moDun: string; cauHoi?: string; chiaSe?: ReactNode;
  /** Trang đã có ô góp ý riêng phía trên (vd /than-so góp ý sau Chân dung) → không hiện ô thứ hai. */
  khongGopY?: boolean;
  /** KC-3/KC-5: mã ý định (chung hoặc riêng của mảng) / gợi mở sẵn từ bài đọc → khối CTA cuối bài. */
  maYDinh?: string | null; goiMo?: GoiMo | null; khongCta?: boolean;
}) {
  const { c } = useChuGiaoDien();
  const en = useNgonNgu().ngonNgu === "en";
  return (
    <section aria-label={c("cuoi.gop_y")} className="mt-10 space-y-6">
      <MocDocXong moDun={moDun} />
      {!khongGopY && <GopY moDun={moDun} cauHoi={cauHoi} />}
      {chiaSe}
      {/* Hợp nhất CTA-1 + KC-5: (1) KC-3 gợi mở theo ĐÚNG nỗi băn khoăn người dùng vừa hỏi (chỉ khi bài đọc có ý định);
          (2) CTA-1 "Đọc tiếp về bạn" — luận giải nhỏ cá nhân sang mảng khác + Sao + Bản đồ 5 mảng + mời + ủng hộ.
          Mảng chưa có trong CTA-1 → khối KC-5 cũ (CtaCuoiBai). Không hiện hai lưới gợi ý chồng nhau. */}
      {!khongCta && !en && (goiMo || maYDinh) && MANG_TU_MO_DUN[moDun] && <GoiMoCheo goiMo={goiMo} moDun={moDun} ma={goiMo ? undefined : maYDinh} />}
      {/* CT-EN mục 2: "Đọc tiếp về bạn" có bản Anh (thẻ chỉ dẫn tới trang đã mở bản Anh); KC-5 cũ vẫn chỉ bản Việt. */}
      {!khongCta && (MANG_TU_MO_DUN[moDun]
        ? <CuoiPhanXem mang={MANG_TU_MO_DUN[moDun]} />
        : !en && <CtaCuoiBai moDun={moDun} maYDinh={maYDinh} goiMo={goiMo} />)}
    </section>
  );
}
