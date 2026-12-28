"use client";
// CD-3 — phần riêng của /chan-dung: hồ sơ trên máy (cần giờ + giới tính + nơi sinh; họ tên cho hai con số theo tên) + câu trả lời
// khảo sát Nhân tướng (tuỳ chọn) → bài "bạn là người thế nào" do engine ghép từ năm cách xem (ba chương đầu miễn phí; chương sau
// mở bằng Sao khi công tắc bật — cùng luồng `luanGiaiCoSao`, mô-đun "chan_dung"). Đầu bài: câu chân dung + bản đồ nét; mức sáu
// mảng đời là phần phụ, gập sẵn. Web không tính gì.
import { useMemo } from "react";
import { ScanFace } from "lucide-react";
import Link from "@/components/khung/Lien";
import { KhungTai } from "@/components/khung/TieuDe";
import { MoiLapLaSo } from "@/components/huyen-hoc/MoiLapLaSo";
import { LuanGiaiToanBo } from "@/components/huyen-hoc/LuanGiaiToanBo";
import { CuoiBaiDoc, useBatDauDoc } from "@/components/khung/CuoiBaiDoc";
import { MaTranBaCach, type MaTran } from "@/components/chan-dung/MaTranBaCach";
import { ChanDungNet, type ChanDungNetDL } from "@/components/chan-dung/ChanDungNet";
import { MucGap } from "@/components/khung/MucGap";
import { kemTinhTrang, laSoTuHoSo, tenGoi, useHoSo } from "@/lib/hoso";
import { useQuyUocDD } from "@/lib/quy-uoc-dd";
import { demTraLoi, useTraLoi } from "@/lib/nhan-tuong";
import { useChuChanDung } from "@/components/chan-dung/chu-chan-dung";
import { Dam } from "@/components/nhan-tuong/chu-nhan-tuong";
import { useDuong } from "@/components/khung/NgonNgu";

// EN-ALL GĐ 8: /en/portrait là rewrite của trang này — chữ ở lib/chu/chan-dung.ts, ma trận + chương do engine trả theo ngôn ngữ.

type BcChanDung = { chan_dung_net?: ChanDungNetDL; ma_tran?: MaTran; thieu?: string[] };

export function ChanDung() {
  const { t, en } = useChuChanDung();
  const d = useDuong();
  const hs = useHoSo();
  const traLoi = useTraLoi();
  const quyUoc = useQuyUocDD();
  const hoTen = hs?.ho_ten;
  // HC-2e: điều người dùng tự khai (chỉ trên máy) đi kèm lá số — engine đổi lời / gập phần không hợp hoàn cảnh, không lưu;
  // route bỏ ba trường này khỏi khoá trừ Sao.
  const laSo = kemTinhTrang(laSoTuHoSo(hs), hs);
  const soCau = demTraLoi(traLoi);
  // Chỉ gửi câu trả lời đã có (mã); không có thì engine đọc hai lá số.
  const than = useMemo(() => (laSo ? { la_so: laSo, ...(hoTen ? { ho_ten: hoTen } : {}), quy_uoc_duong_doi: quyUoc, ...(soCau ? { tra_loi: traLoi } : {}) } : null), [laSo, hoTen, quyUoc, traLoi, soCau]);
  useBatDauDoc("chan_dung", Boolean(than));
  if (hs === undefined || traLoi === undefined) return <KhungTai dong={3} />;
  if (!than) return <MoiLapLaSo moDun="chan_dung" hoSo={hs} />;
  return (
    <div className="space-y-5" data-testid="chan-dung">
      <p className="flex items-start gap-2 text-sm text-fg-muted" data-testid="cd-trang-thai">
        <ScanFace className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
        {soCau
          ? <span><Dam s={t("cd.co_khao_sat", { so: String(soCau) })} /></span>
          : <span>{t("cd.khao_sat_dan")} <Link href={`${d("/nhan-tuong")}#khao-sat`} className="text-gold underline underline-offset-4">{t("cd.lam_khao_sat")}</Link> {t("cd.lam_khao_sat_sau")}</span>}
      </p>
      <LuanGiaiToanBo key={JSON.stringify(than)} duongDan="/api/chan-dung" laSo={than} than={than} ten={t("cd.ten")}
        moDun="chan_dung" tuMo
        dau={(bc) => {
          const b = bc as BcChanDung;
          return (
            <>
              {b.chan_dung_net && <ChanDungNet d={b.chan_dung_net} ten={hs ? tenGoi(hs) : null} className="mb-6" />}
              {b.ma_tran && (
                <MucGap ma="cd_mang_doi" testId="cd-mang-doi" className="mb-6" tieuDe={t("mt.tieu_de")} tomTat={t("mt.mo_ta")}>
                  <MaTranBaCach mt={b.ma_tran} thieu={b.thieu ?? []} />
                </MucGap>
              )}
            </>
          );
        }} />
      <CuoiBaiDoc moDun="chan_dung" cauHoi={t("cd.cuoi_hoi")} />
    </div>
  );
}
