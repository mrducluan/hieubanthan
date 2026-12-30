// BA-5 — trang Kinh Dịch của ba bản Hán / Hàn (máy chủ): đầu trang, giới thiệu, hỏi đáp; phần gieo quẻ là trang chung (KinhDichBan).
import { Hexagon } from "lucide-react";
import { DauTrang, DuongDanBan, GioiThieuBan, HoiDapBan } from "@/components/ban/Chung";
import { KinhDichBan } from "@/components/ban/KinhDichBan";
import type { BanGoc, TuDien } from "@/lib/ban/kieu";

export function TrangKinhDichBan({ td, goc }: { td: TuDien; goc: BanGoc }) {
  const t = td.kinhDich;
  return (
    <div className="space-y-12 md:space-y-20">
      <div>
        <DuongDanBan td={td} goc={goc} cap={[{ ten: t.ten, duong: t.duong }]} />
        <DauTrang Icon={Hexagon} nhan={t.nhanTren} h1={t.h1} loiDan={t.loiDan} traLoi={t.traLoi} nhanTraLoi={td.trang.traLoi} nhanChiaSe={td.trang.chiaSe} nhan_the={td.trang.nhanThe} hinh="kinh-dich" alt={t.altHinh} />
        <KinhDichBan ma={goc.ma} dangTai={td.form.dangTinh} loi={td.form.loiChung} />
      </div>
      <GioiThieuBan g={t.gioiThieu} />
      <HoiDapBan ds={t.hoi} nho={td.trang.hoiDapNho} lon={td.trang.hoiDap} />
    </div>
  );
}
