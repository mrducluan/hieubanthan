// BA-10 — trang Chiêm tinh của ba bản Hán / Hàn (máy chủ): đầu trang, giới thiệu, hỏi đáp; form + bài đọc là trang chung (ChiemTinhBan).
import { Orbit } from "lucide-react";
import { DauTrang, DuongDanBan, GioiThieuBan, HoiDapBan } from "@/components/ban/Chung";
import { ChiemTinhBan } from "@/components/ban/ChiemTinhBan";
import type { BanGoc, TuDien } from "@/lib/ban/kieu";

export function TrangChiemTinhBan({ td, goc }: { td: TuDien; goc: BanGoc }) {
  const t = td.chiemTinh;
  return (
    <div className="space-y-12 md:space-y-20">
      <div>
        <DuongDanBan td={td} goc={goc} cap={[{ ten: t.ten, duong: t.duong }]} />
        <DauTrang Icon={Orbit} nhan={t.nhanTren} h1={t.h1} loiDan={t.loiDan} traLoi={t.traLoi} nhanTraLoi={td.trang.traLoi} nhanChiaSe={td.trang.chiaSe} nhan_the={td.trang.nhanThe} hinh="chiem-tinh" alt={t.altHinh} />
        <ChiemTinhBan ma={goc.ma} dangTai={td.form.dangTinh} loi={td.form.loiChung} />
      </div>
      <GioiThieuBan g={t.gioiThieu} />
      <HoiDapBan ds={t.hoi} nho={td.trang.hoiDapNho} lon={td.trang.hoiDap} />
    </div>
  );
}
