"use client";
// ĐY-1 — "Dữ liệu của tôi" (Luật BVDLCN 91/2025: quyền biết, rút đồng ý, xoá, lấy bản sao). Liệt kê các đồng ý / dữ liệu
// người dùng đã cho — trên máy này và trong tài khoản — mỗi dòng một nút rút / xoá có hiệu lực ngay. Không có route xuất
// dữ liệu tự động → nút "Yêu cầu bản sao qua email" mở thư tới hộp dữ liệu cá nhân (xử lý tay theo chính sách).
import Link from "@/components/khung/Lien";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TAI_KHOAN, ngayUs } from "@/lib/chu/tai-khoan";
import { coGoogle, docLuaChon, ghiLuaChon, hoiLai, SU_KIEN, trangThaiCookie, type LuaChon } from "@/lib/dong-y";
import { ngayDongY, thuHoiDongY, useDongYDuLieu } from "@/lib/dong-y-du-lieu";
import { DONG_Y_ANH_AI, DONG_Y_CHI_TAY, DONG_Y_DO_MAT, ngayDongYAnhMat } from "@/lib/dong-y-anh-mat";
import { useDanhSachNha, useHoSoNha, xoaMoiNhaTrenMay } from "@/lib/ho-so-nha";
import { khaiHoanCanh, luuHoSo, useHoSo } from "@/lib/hoso";
import { useMatBang, xoaMatBang } from "@/lib/mat-bang";
import { useLoanDau, xoaLoanDau } from "@/lib/loan-dau";
import { useKyUc } from "@/lib/ky-uc";
import { useNguoiThan, xoaTatCaNguoiThan } from "@/lib/nguoi-than";
import { useGiaDinh, xoaCaNha } from "@/lib/gia-dinh";
import { useNhacViec, xoaNhac } from "@/lib/nhac-viec";
import { useNguoiDung } from "@/lib/tai-khoan";
import { nhaTaiKhoan, xoaNhaTaiKhoan } from "@/lib/tai-khoan-nha";
import { giaDinhTaiKhoan, xoaGiaDinhTaiKhoan } from "@/lib/tai-khoan-gia-dinh";
import { nhacTaiKhoan, xoaNhacTaiKhoan } from "@/lib/tai-khoan-nhac";

/** Nút hành động trong danh sách: có viền rõ, cao ≥ 44px để chạm trên điện thoại (rà UX mục 15). */
const NUT = "min-h-11 px-4";

function Dong({ ten, trangThai, nut, testId }: { ten: string; trangThai: ReactNode; nut?: ReactNode; testId?: string }) {
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between" data-testid={testId}>
      <div className="min-w-0 text-sm">
        <p className="text-fg">{ten}</p>
        <p className="text-xs text-fg-muted">{trangThai}</p>
      </div>
      {nut && <div className="shrink-0">{nut}</div>}
    </li>
  );
}

/** Đổi ngày dd/mm/yyyy hoặc ISO sang định dạng Mỹ trên bản Anh. */
function formatNgayDongY(s: string | null | undefined, en: boolean): string {
  if (!s) return "—";
  if (!en) return s;
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return ngayUs(`${m[3]}-${m[2]!.padStart(2, "0")}-${m[1]!.padStart(2, "0")}`);
  return ngayUs(s);
}

export function DuLieuCuaToi({ emailDuLieu }: { emailDuLieu: string | null }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();
  const c = taoChu(CHU_TAI_KHOAN, null, ngonNgu);

  const hoSo = useHoSo();
  const dongY = useDongYDuLieu();
  const dongYAnh = DONG_Y_ANH_AI.use();
  const dongYDo = DONG_Y_DO_MAT.use();
  const dongYTay = DONG_Y_CHI_TAY.use();
  const nha = useHoSoNha();
  const dsNha = useDanhSachNha();
  const matBang = useMatBang();
  const soLoanDau = Object.keys(useLoanDau()).length;
  const nhac = useNhacViec();
  const user = useNguoiDung();
  const kyUc = useKyUc();
  const nguoiThan = useNguoiThan();
  const [cookie, setCookie] = useState<"dong_y" | "tu_choi" | null | undefined>(undefined);
  const [coGa, setCoGa] = useState(false);
  const [nhaTk, setNhaTk] = useState<boolean | null>(null);
  const [gdTk, setGdTk] = useState<number | null>(null);
  const giaDinh = useGiaDinh();
  const [nhacTk, setNhacTk] = useState<{ ngay: string; ma: string }[] | null>(null);
  const [hoiThuHoi, setHoiThuHoi] = useState(false);
  const [bao, setBao] = useState<string | null>(null);

  useEffect(() => {
    setCoGa(coGoogle()); setCookie(docLuaChon());
    const nghe = (e: Event) => setCookie((e as CustomEvent<LuaChon | null>).detail);
    window.addEventListener(SU_KIEN, nghe);
    return () => window.removeEventListener(SU_KIEN, nghe);
  }, []);
  useEffect(() => {
    if (!user) { setNhaTk(null); setNhacTk(null); setGdTk(null); return; }
    let huy = false;
    nhaTaiKhoan(user.id).then((n) => { if (!huy) setNhaTk(Boolean(n)); }).catch(() => { if (!huy) setNhaTk(false); });
    giaDinhTaiKhoan(user.id).then((n) => { if (!huy) setGdTk(n?.length ?? 0); }).catch(() => { if (!huy) setGdTk(0); });
    nhacTaiKhoan(user.id).then((ds) => { if (!huy) setNhacTk(ds.map((x) => ({ ngay: x.ngay, ma: x.ma }))); }).catch(() => { if (!huy) setNhacTk([]); });
    return () => { huy = true; };
  }, [user]);

  const soNha = (nha ? 1 : 0) + (dsNha?.filter((x) => x.id !== nha?.id).length ?? 0);
  const chuDe = emailDuLieu ? `mailto:${emailDuLieu}?subject=${encodeURIComponent(c("dl.ban_sao_chu_de"))}&body=${encodeURIComponent(c("dl.ban_sao_noi_dung"))}` : null;

  return (
    <Card className="space-y-4" data-testid="du-lieu-cua-toi">
      <p className="text-sm text-fg-muted">{c("dl.mo_dau")}</p>

      <div>
        <p className="eyebrow">{c("dl.tren_may")}</p>
        <ul className="divide-y divide-line/60">
          <Dong ten={c("dl.dong_y_ten")} testId="dl-dong-y"
            trangThai={dongY ? c("dl.da_dong_y_ngay", { ngay: formatNgayDongY(ngayDongY(dongY), en) }) : dongY === null ? c("dl.chua_dong_y") : "…"}
            nut={dongY ? <Button size="sm" variant="outline" className={NUT} onClick={() => setHoiThuHoi(true)}>{c("dl.thu_hoi")}</Button> : undefined} />
          {(!en || dongYDo) && (
            <Dong ten={en ? "On-device face landmark measurement consent (photo never leaves your device)" : "Thoả thuận đo gương mặt trên ảnh — gửi toạ độ điểm mốc và tối đa 40 chỉ số máy bạn tính từ ảnh, ảnh không rời máy (Nhân tướng học)"} testId="dl-do-mat"
              trangThai={dongYDo ? `${c("dl.da_dong_y_ngay", { ngay: formatNgayDongY(ngayDongYAnhMat(dongYDo), en) })}.` : "Chưa đồng ý — trang Nhân tướng học hỏi khi bạn bấm đo."}
              nut={dongYDo ? <Button size="sm" variant="outline" className={NUT} data-testid="dl-do-mat-rut" onClick={() => { DONG_Y_DO_MAT.thuHoi(); setBao(en ? "Withdrew face measurement consent." : "Đã rút thoả thuận đo gương mặt trên ảnh."); }}>{c("dl.rut_thoa_thuan")}</Button> : undefined} />
          )}
          {(!en || dongYTay) && (
            <Dong ten={en ? "On-device palm landmark measurement consent (photo never leaves your device)" : "Thoả thuận đo bàn tay trên ảnh — gửi 21 điểm mốc mỗi bàn tay và tín hiệu ước lượng ba đường chỉ, ảnh không rời máy (Xem chỉ tay)"} testId="dl-chi-tay"
              trangThai={dongYTay ? `${c("dl.da_dong_y_ngay", { ngay: formatNgayDongY(ngayDongYAnhMat(dongYTay), en) })}.` : "Chưa đồng ý — trang Xem chỉ tay hỏi khi bạn chọn ảnh bàn tay."}
              nut={dongYTay ? <Button size="sm" variant="outline" className={NUT} data-testid="dl-chi-tay-rut" onClick={() => { DONG_Y_CHI_TAY.thuHoi(); setBao(en ? "Withdrew palm measurement consent." : "Đã rút thoả thuận đo bàn tay trên ảnh."); }}>{c("dl.rut_thoa_thuan")}</Button> : undefined} />
          )}
          {(!en || dongYAnh) && (
            <Dong ten={en ? "Consent to send face photo for AI feature suggestions (photo not stored)" : "Thoả thuận gửi ảnh gương mặt cho máy AI gợi ý nét mặt (Nhân tướng học; ảnh không lưu)"} testId="dl-anh-mat"
              trangThai={dongYAnh ? `${c("dl.da_dong_y_ngay", { ngay: formatNgayDongY(ngayDongYAnhMat(dongYAnh), en) })}.` : "Chưa đồng ý — chỉ hỏi khi bạn chọn cho máy AI xem ảnh."}
              nut={dongYAnh ? <Button size="sm" variant="outline" className={NUT} data-testid="dl-anh-mat-rut" onClick={() => { DONG_Y_ANH_AI.thuHoi(); setBao(en ? "Withdrew AI face photo consent." : "Đã rút thoả thuận gửi ảnh gương mặt."); }}>{c("dl.rut_thoa_thuan")}</Button> : undefined} />
          )}
          <Dong ten={c("dl.hs_ten")}
            trangThai={hoSo ? <>{c("dl.hs_dang_luu")}<a href="#tren-may" className="text-gold underline">{c("tk.tren_may")}</a>.</> : c("dl.khong_co")} />
          <Dong ten={c("dl.hc_ten")} testId="dl-hoan-canh"
            trangThai={hoSo && Object.keys(khaiHoanCanh(hoSo)).length ? c("dl.hc_dang_luu") : c("dl.khong_co")}
            nut={hoSo && Object.keys(khaiHoanCanh(hoSo)).length ? <Button size="sm" variant="outline" className={NUT} data-testid="dl-hoan-canh-xoa" onClick={() => {
              const { tinh_trang: _a, con_cai: _b, cong_viec: _c, v: _v, ...con } = hoSo;
              luuHoSo(con);
              setBao(c("dl.hc_da_xoa"));
            }}>{c("dl.hc_xoa")}</Button> : undefined} />
          <Dong ten={c("dl.nha_ten")} testId="dl-nha-may"
            trangThai={soNha ? c("dl.nha_so", { so: String(soNha) }) : c("dl.khong_co")}
            nut={soNha ? <Button size="sm" variant="outline" className={NUT} onClick={() => { xoaMoiNhaTrenMay(); setBao(c("dl.nha_da_xoa")); }}>{c("dl.nha_xoa")}</Button> : undefined} />
          <Dong ten={c("dl.mb_ten")} testId="dl-mat-bang"
            trangThai={matBang ? c("dl.mb_dang_luu") : c("dl.khong_co")}
            nut={matBang ? <Button size="sm" variant="outline" className={NUT} data-testid="dl-mat-bang-xoa" onClick={() => { xoaMatBang(); setBao(c("dl.mb_da_xoa")); }}>{c("dl.mb_xoa")}</Button> : undefined} />
          <Dong ten={c("dl.ld_ten")} testId="dl-loan-dau"
            trangThai={soLoanDau ? c("dl.ld_so", { so: String(soLoanDau) }) : c("dl.khong_co")}
            nut={soLoanDau ? <Button size="sm" variant="outline" className={NUT} onClick={() => { xoaLoanDau(); setBao(c("dl.ld_da_xoa")); }}>{c("dl.ld_xoa")}</Button> : undefined} />
          {(!en || Boolean(giaDinh?.length)) && (
            <Dong ten={en ? "Household members (Vietnamese edition — Family tool)" : "Người nhà ở trang Nhà Tôi (tên gọi, vai, năm sinh, giới tính, ngày sinh nếu có)"} testId="dl-gia-dinh"
              trangThai={en
                ? (giaDinh?.length ? `${giaDinh.length} member(s) on this device.` : c("dl.khong_co"))
                : <>{giaDinh?.length ? `${giaDinh.length} người trên máy này.` : "Không có."} <a href="/gia-dinh" className="text-gold underline" data-testid="dl-gia-dinh-mo">Mở trang Nhà Tôi</a></>}
              nut={giaDinh?.length ? <Button size="sm" variant="outline" className={NUT} onClick={() => { xoaCaNha(); setBao(en ? "Deleted household members on this device." : "Đã xoá người nhà trên máy này."); }}>{en ? "Delete household data" : "Xoá người nhà trên máy"}</Button> : undefined} />
          )}
          <Dong ten={c("dl.nt_ten")} testId="dl-nguoi-than"
            trangThai={nguoiThan?.length ? c("dl.nt_so", { so: String(nguoiThan.length) }) : c("dl.khong_co")}
            nut={nguoiThan?.length ? <Button size="sm" variant="outline" className={NUT} data-testid="dl-nguoi-than-xoa" onClick={() => { xoaTatCaNguoiThan(); setBao(c("dl.nt_da_xoa")); }}>{c("dl.nt_xoa")}</Button> : undefined} />
          <Dong ten={c("dl.nhac_ten")} testId="dl-nhac-may"
            trangThai={nhac.length ? c("dl.nhac_so", { so: String(nhac.length) }) : c("dl.khong_co")}
            nut={nhac.length ? <Button size="sm" variant="outline" className={NUT} onClick={() => { for (const n of nhac) xoaNhac(n.id); setBao(c("dl.nhac_da_xoa")); }}>{c("dl.nhac_xoa")}</Button> : undefined} />
          {coGa && cookie !== undefined && (() => {
            const tt = trangThaiCookie(cookie);
            const chuCookie = en ? (cookie === "dong_y" ? c("dl.cookie_da_bat") : cookie === "tu_choi" ? c("dl.cookie_da_tat") : c("dl.cookie_chua_chon")) : tt.chu;
            return (
              <Dong ten={c("dl.cookie_ten")} testId="dl-cookie" trangThai={chuCookie}
                nut={<div className="flex flex-wrap gap-2">
                  {tt.bat
                    ? <Button size="sm" variant="outline" className={NUT} onClick={() => ghiLuaChon("tu_choi")} data-testid="dl-cookie-tat">{c("dl.cookie_tat")}</Button>
                    : <Button size="sm" variant="outline" className={NUT} onClick={() => ghiLuaChon("dong_y")} data-testid="dl-cookie-bat">{c("dl.cookie_bat")}</Button>}
                  <Button size="sm" variant="outline" className={NUT} onClick={hoiLai}>{c("dl.cookie_tuy_chon")}</Button>
                </div>} />
            );
          })()}
        </ul>
      </div>

      {user && (
        <div>
          <p className="eyebrow">{c("dl.trong_tk")}</p>
          <ul className="divide-y divide-line/60">
            <Dong ten={c("dl.tk_hs_ten")}
              trangThai={<>{c("dl.tk_hs_tt")}<a href="#tai-khoan" className="text-gold underline">{c("tk.tai_khoan")}</a>{c("dl.tk_hs_sau")}</>} />
            <Dong ten={c("dl.tk_nha_ten")} testId="dl-nha-tk"
              trangThai={nhaTk === null ? "…" : nhaTk ? c("dl.tk_dang_luu") : c("dl.khong_co")}
              nut={nhaTk ? <Button size="sm" variant="outline" className={NUT} onClick={() => xoaNhaTaiKhoan(user.id).then(() => { setNhaTk(false); setBao(c("dl.tk_nha_da_xoa")); }).catch((e) => setBao((e as Error).message))}>{c("dl.tk_nha_xoa")}</Button> : undefined} />
            {(!en || Boolean(gdTk)) && (
              <Dong ten={en ? "Household members saved in account" : "Người nhà đã lưu vào tài khoản (vai, năm sinh, giới tính)"} testId="dl-gia-dinh-tk"
                trangThai={gdTk === null ? "…" : gdTk ? (en ? `${gdTk} member(s).` : `${gdTk} người.`) : c("dl.khong_co")}
                nut={gdTk ? <Button size="sm" variant="outline" className={NUT} onClick={() => xoaGiaDinhTaiKhoan(user.id).then(() => { setGdTk(0); setBao(en ? "Deleted household members from your account." : "Đã xoá người nhà trong tài khoản."); }).catch((e) => setBao((e as Error).message))}>{en ? "Delete from account" : "Xoá người nhà trong tài khoản"}</Button> : undefined} />
            )}
            <Dong ten={c("dl.tk_nhac_ten")} testId="dl-nhac-tk"
              trangThai={nhacTk === null ? "…" : nhacTk.length ? c("dl.tk_nhac_so", { so: String(nhacTk.length) }) : c("dl.khong_co")}
              nut={nhacTk?.length ? <Button size="sm" variant="outline" className={NUT} onClick={async () => {
                try { for (const n of nhacTk) await xoaNhacTaiKhoan(user.id, n.ngay, n.ma); setNhacTk([]); setBao(c("dl.tk_nhac_da_xoa")); }
                catch (e) { setBao((e as Error).message); }
              }}>{c("dl.tk_nhac_xoa")}</Button> : undefined} />
            <Dong ten={c("dl.tk_push_ten")}
              trangThai={<>{c("dl.tk_push_tt")}<a href="#tai-khoan" className="text-gold underline">{c("tk.tai_khoan")}</a>{c("dl.tk_push_sau")}</>} />
            <Dong ten={c("dl.tk_ku_ten")} testId="dl-ky-uc"
              trangThai={kyUc.ds.length ? c("dl.tk_ku_so", { so: String(kyUc.ds.length) }) : c("dl.khong_co")}
              nut={kyUc.ds.length ? <Button size="sm" variant="outline" className={NUT} onClick={async () => { for (const k of kyUc.ds) await kyUc.xoa(k.id); setBao(c("dl.tk_ku_da_xoa")); }}>{c("dl.tk_ku_xoa")}</Button> : undefined} />
            <Dong ten={c("dl.tk_bai_ten")}
              trangThai={<>{c("dl.tk_bai_tt")}<Link href={en ? "/en/me/saved" : d("/ban-than/bai-da-luu")} className="text-gold underline">{c("dl.tk_bai_link")}</Link>.</>} />
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-line/70 pt-4 text-sm">
        {chuDe ? (
          <Button asChild size="sm" variant="secondary" className={NUT}><a href={chuDe}>{c("dl.ban_sao")}</a></Button>
        ) : <span className="text-fg-muted">{c("dl.ban_sao_lien_he")}</span>}
        <Link href={d("/chinh-sach-rieng-tu#dong-y")} className="text-xs text-fg-muted underline underline-offset-2 hover:text-fg">{c("dl.cach_dong_y")}</Link>
      </div>
      {bao && <p role="status" className="text-sm text-jade">{bao}</p>}

      <Sheet open={hoiThuHoi} onOpenChange={setHoiThuHoi}>
        <SheetContent title={c("dl.hoi_thu_hoi_td")} description={c("dl.hoi_thu_hoi_mo")}>
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => setHoiThuHoi(false)}>{c("tk.huy")}</Button>
            <Button className="flex-1 bg-none bg-cinnabar text-bg shadow-none" onClick={() => { setHoiThuHoi(false); thuHoiDongY(); setBao(c("dl.da_thu_hoi")); }}>{c("dl.thu_hoi")}</Button>
          </div>
        </SheetContent>
      </Sheet>
    </Card>
  );
}
