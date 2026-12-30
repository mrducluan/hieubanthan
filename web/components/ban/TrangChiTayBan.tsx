// BA-8 — trang Chỉ tay của ba bản Hán / Hàn (máy chủ): ĐÚNG thân trang của /chi-tay — đồ hình tám cung, tự soi hình vân, thư viện, chỉ tay phương Tây.
// Khối chụp ảnh lòng bàn tay mở từ 29/12/2026 (chủ dự án quyết): ảnh không rời máy, chỉ con số đo gửi đi sau khi người đọc tự tích đồng ý.
import { Hand } from "lucide-react";
import { DauTrang, DuongDanBan, GioiThieuBan, HoiDapBan } from "@/components/ban/Chung";
import { PhuThem } from "@/components/ban/PhuThem";
import { ThanChiTay } from "@/components/chi-tay/ThanChiTay";
import { DoiChieuTuongMenh } from "@/components/nhan-tuong/DoiChieuTuongMenh";
import { layThuVienChiTay, layThuVienChiTayTay } from "@/lib/chi-tay";
import { CHU_CT_TRANG_EN, type ChuTrangChiTay } from "@/lib/chu/chi-tay-trang";
import { phuChu } from "@/lib/chu/phu-chu";
import type { BanGoc, TuDien } from "@/lib/ban/kieu";

export async function TrangChiTayBan({ td, goc, phu }: { td: TuDien; goc: BanGoc; phu: Record<string, Record<string, string>> }) {
  const t = td.chiTay;
  const [tv, tvTay] = await Promise.all([layThuVienChiTay(), layThuVienChiTayTay()]);
  return (
    <div className="space-y-12 md:space-y-20">
      <div>
        <DuongDanBan td={td} goc={goc} cap={[{ ten: td.nhanTuong.ten, duong: td.nhanTuong.duong }, { ten: t.ten, duong: t.duong }]} />
        <DauTrang Icon={Hand} nhan={t.nhanTren} h1={t.h1} loiDan={t.loiDan} traLoi={t.traLoi} nhanTraLoi={td.trang.traLoi} nhanChiaSe={td.trang.chiaSe} nhan_the={td.trang.nhanThe} hinh="chi-tay" alt={t.altHinh} />
        <PhuThem phu={phu}>
          <div className="mx-auto max-w-5xl">
            <ThanChiTay tv={tv} tvTay={tvTay} c={phuChu(CHU_CT_TRANG_EN, phu.ct_trang) as ChuTrangChiTay} chupAnh ban />
            <DoiChieuTuongMenh moDun="chitay" />
          </div>
        </PhuThem>
      </div>
      <GioiThieuBan g={t.gioiThieu} />
      <HoiDapBan ds={t.hoi} nho={td.trang.hoiDapNho} lon={td.trang.hoiDap} />
    </div>
  );
}
