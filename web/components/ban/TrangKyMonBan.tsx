// BA-4 — trang Kỳ Môn Độn Giáp của ba bản Hán / Hàn (dựng ở máy chủ): ĐÚNG la bàn, bảng giờ và phần giải nghĩa của bản Việt / Anh; lời + tên do
// engine trả theo ngôn ngữ. Bàn đầu lập theo giờ nơi người đọc sống (`utc`), trình duyệt ở múi giờ khác tự lập lại (KM-TZ).
import { Compass } from "lucide-react";
import { DauTrang, DuongDanBan, GioiThieuBan, HoiDapBan } from "@/components/ban/Chung";
import { PhuThem } from "@/components/ban/PhuThem";
import { BanKyMon } from "@/components/ky-mon/BanKyMon";
import { GiaiNghiaKM } from "@/components/ky-mon/GiaiNghiaKM";
import { BangHuongKM, TraLoiNhanhKM } from "@/components/ky-mon/TheoGioMay";
import { layKyMonHomNay } from "@/lib/ky-mon";
import type { BanGoc, TuDien } from "@/lib/ban/kieu";

export async function TrangKyMonBan({ td, goc, phu }: { td: TuDien; goc: BanGoc; phu: Record<string, Record<string, string>> }) {
  const t = td.kyMon, g = t.giaiNghia;
  const [ban, ngay, dm] = await layKyMonHomNay(t.utc);
  return (
    <div className="space-y-12 md:space-y-20">
      <div>
        <DuongDanBan td={td} goc={goc} cap={[{ ten: t.ten, duong: t.duong }]} />
        <DauTrang Icon={Compass} nhan={t.nhanTren} h1={t.h1} loiDan={t.loiDan} />
        <PhuThem phu={phu}>
          <div className="mx-auto max-w-5xl">
            <div className="mb-8"><TraLoiNhanhKM banDau={ban} tenHienDm={dm.ten_hien} en nhan={td.trang.traLoi} nhanChiaSe={td.trang.chiaSe} mon={t.ten} tieuDe={t.h1} /></div>
            <BanKyMon banDau={ban} ngayDau={ngay} viec={dm.viec} />
            <section aria-labelledby="km-bang" className="mt-10">
              <BangHuongKM banDau={ban} tenHienDm={dm.ten_hien} en />
              <p className="mt-3 text-sm text-fg-muted">{dm.cach_dung}</p>
              <p className="mt-1 text-sm text-fg-faint">{dm.ranh_gioi}</p>
            </section>
            <GiaiNghiaKM dm={dm} c={{ ...g, tam_cua_ghi: (nguon) => g.tam_cua_ghi.replace("{nguon}", nguon), cua: (ten) => g.cua.replace("{ten}", ten) }} />
          </div>
        </PhuThem>
      </div>
      <GioiThieuBan g={t.gioiThieu} />
      <HoiDapBan ds={t.hoi} nho={td.trang.hoiDapNho} lon={td.trang.hoiDap} />
    </div>
  );
}
