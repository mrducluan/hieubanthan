// BA-7 — trang Nhân tướng của ba bản Hán / Hàn (máy chủ): đầu trang, giới thiệu, hỏi đáp; khảo sát soi gương + bài đọc là trang chung (NhanTuongBan).
import { ScanFace } from "lucide-react";
import { DauTrang, DuongDanBan, GioiThieuBan, HoiDapBan } from "@/components/ban/Chung";
import { NhanTuongBan } from "@/components/ban/NhanTuongBan";
import type { BanGoc, TuDien } from "@/lib/ban/kieu";

export function TrangNhanTuongBan({ td, goc }: { td: TuDien; goc: BanGoc }) {
  const t = td.nhanTuong;
  return (
    <div className="space-y-12 md:space-y-20">
      <div>
        <DuongDanBan td={td} goc={goc} cap={[{ ten: t.ten, duong: t.duong }]} />
        <DauTrang Icon={ScanFace} nhan={t.nhanTren} h1={t.h1} loiDan={t.loiDan} traLoi={t.traLoi} nhanTraLoi={td.trang.traLoi} nhanChiaSe={td.trang.chiaSe} nhan_the={td.trang.nhanThe} hinh="nhan-tuong" alt={t.altHinh} />
        <NhanTuongBan ma={goc.ma} dangTai={td.form.dangTinh} loi={td.form.loiChung} />
      </div>
      <GioiThieuBan g={t.gioiThieu} />
      <HoiDapBan ds={t.hoi} nho={td.trang.hoiDapNho} lon={td.trang.hoiDap} />
    </div>
  );
}
