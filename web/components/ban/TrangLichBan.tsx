// UI-6 — trang "xem ngày tốt" của bản /zh-hant, /zh-hans, /ko (máy chủ): dùng ĐÚNG thẻ ngày, tìm ngày, lịch năm âm của bản Việt / Anh; lời + tên do engine
// trả theo ngôn ngữ (âm lịch theo múi giờ người đọc — sổ `gio_lich`). Một trang duy nhất: ngày khác mở bằng `?ngay=`, canonical luôn là trang gốc.
import { CalendarDays } from "lucide-react";
import { DauTrang, DuongDanBan, GioiThieuBan, HoiDapBan } from "@/components/ban/Chung";
import { PhuThem } from "@/components/ban/PhuThem";
import { NutTrangBan } from "@/components/chia-se/NutTrangBan";
import { dinhNgay } from "@/lib/dinh-dang";
import { XemNgayTot } from "@/components/hoang-lich/XemNgayTot";
import { KyMonTheoNgay } from "@/components/ky-mon/KyMonTheoNgay";
import { DoiChieuHiepKy } from "@/components/hoang-lich/DoiChieuHiepKy";
import { ngayTotCongKhai } from "@/lib/hoang-lich";
import { lichNgayChoNgay } from "@/lib/lich-am";
import type { BanGoc, TuDien } from "@/lib/ban/kieu";

/** Hôm nay theo giờ nơi người đọc sống. */
const homNay = (tz: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date());

export async function TrangLichBan({ td, goc, ngay, phu }: { td: TuDien; goc: BanGoc; ngay?: string; phu: Record<string, Record<string, string>> }) {
  const l = td.lich, nay = homNay(l.tz), iso = ngay && /^(19|20)\d{2}-\d{2}-\d{2}$/.test(ngay) && !Number.isNaN(Date.parse(ngay)) ? ngay : nay;
  const [d, lichAm] = await Promise.all([ngayTotCongKhai(iso), lichNgayChoNgay(iso)]);
  if (!d) throw new Error("engine lịch không phản hồi");
  return (
    <div className="space-y-12 md:space-y-20">
      <div>
        <DuongDanBan td={td} goc={goc} cap={[{ ten: l.ten, duong: l.duong }]} />
        <DauTrang Icon={CalendarDays} nhan={l.nhanTren} h1={l.h1} loiDan={l.loiDan} traLoi={l.traLoi} nhanTraLoi={td.trang.traLoi} nhanChiaSe={td.trang.chiaSe} />
        <PhuThem phu={phu}>
          <div className="mx-auto max-w-3xl">
            <XemNgayTot banDau={d} thang={null} lichAm={lichAm} homNay={nay}
              sauThe={d.tra_loi_nhanh && <NutTrangBan nhan={l.chiaSeNgay} mon={l.ten} tieuDe={dinhNgay(iso, goc.ma, "day_du")} traLoi={d.tra_loi_nhanh} duong={`${l.duong}?ngay=${iso}`} />} />
            <KyMonTheoNgay ngay={iso} nhan={dinhNgay(iso, goc.ma, "day_du")} />
            <DoiChieuHiepKy ngayMacDinh={iso} en />
          </div>
        </PhuThem>
      </div>
      <GioiThieuBan g={l.gioiThieu} />
      <HoiDapBan ds={l.hoi} nho={td.trang.hoiDapNho} lon={td.trang.hoiDap} />
    </div>
  );
}
