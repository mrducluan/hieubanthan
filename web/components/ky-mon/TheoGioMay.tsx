"use client";
// KM-TZ — hai khối máy chủ của trang Kỳ Môn (Trả lời nhanh, bảng tám hướng) đi theo múi giờ của máy người xem. HTML đầu
// (máy chủ, cache CDN) giữ giờ Việt Nam cho Google / bot AI; khi BanKyMon đã xin engine lập lại bàn theo giờ nơi người xem
// ở (kho `lib/mui-gio-may.ts`), hai khối này vẽ lại từ CHÍNH bàn ấy. Không tính gì; câu chữ dùng chung hàm với máy chủ.
import { useSyncExternalStore } from "react";
import { NutTrangBan } from "@/components/chia-se/NutTrangBan";
import { TraLoiNhanh } from "@/components/seo/TraLoiNhanh";
import type { BanKM } from "@/lib/ky-mon";
import { cauTraLoiKM, nhanGioKM } from "@/lib/ky-mon-tra-loi";
import { docBanHien, ngheBanHien, nhanMuiGio } from "@/lib/mui-gio-may";
import { gopTenHien, tenTheo, type TenHien } from "@/lib/ten-hien";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { useChuKm } from "./chu";

function useBanHien(banDau: BanKM) {
  const h = useSyncExternalStore(ngheBanHien, () => docBanHien<BanKM>(), () => null);
  return h ?? { ban: banDau, utc: banDau.tuy_chon.utc, iana: null };
}

export function TraLoiNhanhKM({ banDau, tenHienDm, en, nhan, nhanChiaSe, mon, tieuDe }: { banDau: BanKM; tenHienDm?: TenHien | null; en: boolean; /** Nhãn khối ở ba bản Hàn / Hoa. */ nhan?: string; /** Nút chia sẻ trang của ba bản ấy. */ nhanChiaSe?: string; mon?: string; tieuDe?: string }) {
  const h = useBanHien(banDau);
  const c = useChuKm();
  const { ma, ban } = useNgonNgu();
  const ten = tenTheo(gopTenHien(h.ban.ten_hien, tenHienDm), en);
  const chu = cauTraLoiKM(h.ban, c, ban ? ma : en ? "en" : "vi", ten, nhanGioKM(c, h.utc, nhanMuiGio(h.utc, h.iana), banDau.tuy_chon.utc));
  return <TraLoiNhanh chu={chu} en={en} nhan={nhan}>{nhanChiaSe && <NutTrangBan nhan={nhanChiaSe} mon={mon ?? ""} tieuDe={tieuDe ?? ""} traLoi={chu} className="mt-3" />}</TraLoiNhanh>;
}

export function BangHuongKM({ banDau, tenHienDm, en }: { banDau: BanKM; tenHienDm?: TenHien | null; en: boolean }) {
  const h = useBanHien(banDau);
  const c = useChuKm();
  const d = h.ban.doc;
  const ten = tenTheo(gopTenHien(h.ban.ten_hien, tenHienDm), en);
  const mg = h.utc === banDau.tuy_chon.utc ? c.mg_vn_ten : nhanMuiGio(h.utc, h.iana);
  return (
    <>
      <h2 id="km-bang" className="text-2xl">{c.bang(ten("chi", d.gio.chi))}</h2>
      {/* Bảng theo giờ lúc mở trang; la bàn phía trên đổi theo giờ người đọc chọn → nói rõ để hai chỗ không tưởng như nói
          khác nhau (RS-5). */}
      <p className="mt-1 text-xs text-fg-faint" data-testid="km-bang-ghi">{c.bang_ghi(h.ban.thoi_diem.slice(11, 16), mg)}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm" data-testid="km-bang-huong">
          <thead className="text-fg-muted"><tr>{/* Mức đứng ngay sau hướng: điện thoại chỉ thấy hai, ba cột đầu. */}{[0, 2, 1, 3, 4].map((k) => c.cot[k]).map((x, i) => <th key={x} className={i < 4 ? "py-2 pr-3 font-normal" : "py-2 font-normal"}>{x}</th>)}</tr></thead>
          <tbody>{d.huong.map((r) => (
            <tr key={r.cung} className="border-t border-line/60"><th scope="row" className="py-2 pr-3 font-normal text-fg">{ten("huong", r.phuong)}</th>
              <td className="py-2 pr-3">{r.muc_nhan}</td>
              <td className="py-2 pr-3">{r.cua.ten} <span className="text-fg-faint">({r.cua.tom.toLowerCase()})</span></td><td className="py-2 pr-3">{r.sao.ten}</td><td className="py-2">{r.than.ten}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
