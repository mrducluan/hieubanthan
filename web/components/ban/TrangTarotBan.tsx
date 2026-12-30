// BA-3 — trang Tarot của ba bản Hán / Hàn (máy chủ): đầu trang, giới thiệu, hỏi đáp; phần rút bài là trang chung (TarotBan).
import { Layers } from "lucide-react";
import { DauTrang, DuongDanBan, GioiThieuBan, HoiDapBan } from "@/components/ban/Chung";
import { TarotBan } from "@/components/ban/TarotBan";
import type { BanGoc, TuDien } from "@/lib/ban/kieu";

export function TrangTarotBan({ td, goc }: { td: TuDien; goc: BanGoc }) {
  const t = td.tarot;
  return (
    <div className="space-y-12 md:space-y-20">
      <div>
        <DuongDanBan td={td} goc={goc} cap={[{ ten: t.ten, duong: t.duong }]} />
        <DauTrang Icon={Layers} nhan={t.nhanTren} h1={t.h1} loiDan={t.loiDan} traLoi={t.traLoi} nhanTraLoi={td.trang.traLoi} nhanChiaSe={td.trang.chiaSe} nhan_the={td.trang.nhanThe} hinh="tarot" alt={t.altHinh} />
        <TarotBan ma={goc.ma} dangTai={td.form.dangTinh} loi={td.form.loiChung} />
      </div>
      <GioiThieuBan g={t.gioiThieu} />
      <HoiDapBan ds={t.hoi} nho={td.trang.hoiDapNho} lon={td.trang.hoiDap} />
    </div>
  );
}
