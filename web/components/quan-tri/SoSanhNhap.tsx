// NHAP-BUOC — so hai cách nhập ngày giờ sinh trên điện thoại (mọi mảng). Từ 2027-01-01 bản từng câu bật cho tất cả (TI_LE_BUOC = 1).
// Chỉ con số tổng từ PostHog; dòng "Form cũ" chỉ còn số của những ngày còn chia nhóm.
import { Card } from "@/components/ui/card";
import { DU_MAU_NHAP, soSanhNhap, TI_LE_BUOC, type SoNhom } from "@/lib/thu-nghiem-nhap";

const KET_LUAN = {
  chua_du_mau: `Chưa đủ mẫu: cần ít nhất ${DU_MAU_NHAP} người mở trang ở mỗi nhóm.`,
  chua_khac_biet: "Đủ mẫu nhưng chênh lệch còn trong sai số, chưa kết luận bên nào hơn.",
  buoc_hon: "Nhập từng câu hơn, vượt sai số 95 %. Có thể đặt TI_LE_BUOC = 1.",
  form_hon: "Form cũ hơn, vượt sai số 95 %. Nên đặt TI_LE_BUOC = 0.",
} as const;
const CAU: [string, string][] = [["gioi_tinh", "Giới tính"], ["ngay", "Ngày sinh"], ["gio", "Giờ sinh"], ["noi", "Nơi sinh"], ["hoan_canh", "Hoàn cảnh"], ["ten", "Tên và bấm xem"]];
const so = (n: number) => n.toLocaleString("vi-VN");
const pt = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1).replace(".", ",")} %` : "—");

export function SoSanhNhap({ buoc, form, theoCau }: { buoc: SoNhom; form: SoNhom; theoCau: { muc: string; nguoi: number }[] }) {
  return (
    <Card data-testid="qt-nhap-buoc">
      <h2 className="text-lg">Nhập ngày sinh trên điện thoại: từng câu so với form cũ (PostHog, 28 ngày)</h2>
      <p className="mt-1 text-sm text-fg-muted">{TI_LE_BUOC === 1 ? "Đang bật bản từng câu cho mọi người dùng điện thoại, không còn nhóm form cũ để so. Xem tỉ lệ xong / mở và câu nào rơi nhiều nhất." : KET_LUAN[soSanhNhap(buoc, form)]}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm">
          <thead className="text-left text-fg-muted"><tr><th className="py-1 font-medium">Nhóm</th><th className="text-right font-medium">Mở trang</th><th className="text-right font-medium">Bắt đầu nhập</th><th className="text-right font-medium">Lập xong</th><th className="text-right font-medium">Xong / mở</th></tr></thead>
          <tbody>
            {([["Từng câu", buoc], ["Form cũ", form]] as const).map(([ten, n]) => (
              <tr key={ten} className="border-t border-line/60"><td className="py-1.5">{ten}</td><td className="text-right">{so(n.mo)}</td><td className="text-right">{so(n.bat_dau)}</td><td className="text-right">{so(n.xong)}</td><td className="text-right">{pt(n.xong, n.mo)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-fg-muted">Bản từng câu, số người trả lời xong: {CAU.map(([m, ten]) => `${ten} ${so(theoCau.find((x) => x.muc === m)?.nguoi ?? 0)}`).join(" · ")}</p>
    </Card>
  );
}
