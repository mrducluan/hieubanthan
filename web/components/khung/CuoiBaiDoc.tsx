"use client";
// Gate 1 — cuối mỗi bài đọc (mọi mảng): mốc "đọc xong" (reading_completed khi cuộn tới + đã cuộn + ở ≥ 10 giây, mỗi phiên
// một lần mỗi mảng). Nghĩa "đọc xong" từng mảng: Thần số/chiều sâu = tới hết 4 thẻ cốt lõi / phần chiều sâu; Tử vi, Bát tự
// = cuộn qua lá số + chi tiết + cách cục tới khối luận giải; Kinh Dịch = có lời quẻ và cuộn xuống dưới khung hỏi;
// Phong thuỷ = qua la bàn + công cụ hướng nhà; Hợp đôi = hết phần so hai người; Hôm nay = hết thẻ ngày/tháng/năm.
// + góp ý 1 chạm (feedback_submitted, huu_ich) + chỗ cho lời mời chia sẻ của mảng (Gate 2) + khối "Đọc tiếp về bạn" (CTA-1).
// Đặt SAU phần bài đọc.
import { useEffect, type ReactNode } from "react";
import { batDauDoc } from "@/lib/do-luong";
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

import { MocDocXong } from "./MocDocXong";
export { MocDocXong };

export function CuoiBaiDoc({ moDun, cauHoi, chiaSe, maYDinh, goiMo, khongCta = false, khongGopY = false, khongMoc = false }: {
  moDun: string; cauHoi?: string; chiaSe?: ReactNode;
  /** Trang đã có ô góp ý riêng phía trên (vd /than-so góp ý sau Chân dung) → không hiện ô thứ hai. */
  khongGopY?: boolean;
  /** Mốc "đọc xong" đã đặt riêng ở chỗ khác (vd /bat-tu: ngay sau bài luận, còn góp ý + CTA ở cuối trang). */
  khongMoc?: boolean;
  /** KC-3/KC-5: mã ý định (chung hoặc riêng của mảng) / gợi mở sẵn từ bài đọc → khối CTA cuối bài. */
  maYDinh?: string | null; goiMo?: GoiMo | null; khongCta?: boolean;
}) {
  const { c } = useChuGiaoDien();
  const { ngonNgu, ban } = useNgonNgu(), en = ngonNgu === "en";
  return (
    <section aria-label={c("cuoi.gop_y")} className="mt-10 space-y-6">
      {!khongMoc && <MocDocXong moDun={moDun} />}
      {!khongGopY && <GopY moDun={moDun} cauHoi={cauHoi} />}
      {chiaSe}
      {/* Hợp nhất CTA-1 + KC-5: (1) KC-3 gợi mở theo ĐÚNG nỗi băn khoăn người dùng vừa hỏi (chỉ khi bài đọc có ý định);
          (2) CTA-1 "Đọc tiếp về bạn" — luận giải nhỏ cá nhân sang mảng khác + Sao + Bản đồ 5 mảng + mời + ủng hộ.
          Mảng chưa có trong CTA-1 → khối KC-5 cũ (CtaCuoiBai). Không hiện hai lưới gợi ý chồng nhau. */}
      {!khongCta && !en && (goiMo || maYDinh) && MANG_TU_MO_DUN[moDun] && <GoiMoCheo goiMo={goiMo} moDun={moDun} ma={goiMo ? undefined : maYDinh} />}
      {/* CT-EN mục 2: "Đọc tiếp về bạn" có bản Anh (thẻ chỉ dẫn tới trang đã mở bản Anh); KC-5 cũ vẫn chỉ bản Việt. */}
      {/* UI-6: ba bản Hán / Hàn có hàng thẻ riêng của bản ở cuối trang — thẻ ở đây dẫn sang trang chỉ có tiếng Việt / Anh. */}
      {!khongCta && !ban && (MANG_TU_MO_DUN[moDun]
        ? <CuoiPhanXem mang={MANG_TU_MO_DUN[moDun]} />
        : !en && <CtaCuoiBai moDun={moDun} maYDinh={maYDinh} goiMo={goiMo} />)}
    </section>
  );
}
