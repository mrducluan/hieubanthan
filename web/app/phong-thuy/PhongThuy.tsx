"use client";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { KyMonHuongHop } from "@/components/ky-mon/KyMonTheoNgay";
import { SachXuaGhi, type KhoiSachGhi } from "@/components/huyen-hoc/SachXuaGhi";
import { useChu } from "@/components/cms/DauCms";
import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import { DoHuongDienThoai } from "@/components/huyen-hoc/DoHuongDienThoai";
import { HanhTrinhNha } from "@/components/huyen-hoc/HanhTrinhNha";
import { HoiGiXemNay, type MaCau } from "@/components/phong-thuy/HoiGiXemNay";
import { KhaoSatNha } from "@/components/huyen-hoc/KhaoSatNha";
import { KhungChat } from "@/components/hoi/KhungChat";
import { CuoiBaiDoc, useBatDauDoc } from "@/components/khung/CuoiBaiDoc";
import { HuyenKhong } from "@/components/huyen-hoc/HuyenKhong";
import { NhaCuaBan } from "@/components/huyen-hoc/NhaCuaBan";
import { DauMang, XinThemDuLieu } from "@/components/huyen-hoc/KhungMang";
import { ChipPhai, DongPhai, KhungPhai, type MocNam } from "@/components/huyen-hoc/KhungPhai";
import { LaBan } from "@/components/huyen-hoc/LaBan";
import { TamYeuCuaChuBep } from "@/components/phong-thuy/TamYeuCuaChuBep";
import { QuanSatQuanhNha } from "@/components/phong-thuy/QuanSatQuanhNha";
import { DoViTriVat } from "@/components/phong-thuy/DoViTriVat";
import { TheNhaCuaToi, ThanhNhaCuaToi } from "@/components/phong-thuy/NhaCuaToi";
import { KhungTai } from "@/components/khung/TieuDe";
import { usePost } from "@/lib/goi-api";
import { BaoLoi } from "@/components/khung/BaoLoi";
import { hoiMang } from "@/lib/hoi-mang";
import { ngaySinhIso, useHoSo } from "@/lib/hoso";
import { nhaGui, useHoSoNha } from "@/lib/ho-so-nha";
import { ChanQr } from "@/components/khung/ChanQr";
import { D } from "@/components/khung/cau";
import { ChuB, useChuPT } from "@/components/huyen-hoc/chu-phong-thuy";
import { TenHienProvider } from "@/components/khung/TenHien";
import type { TenHien } from "@/lib/ten-hien";

interface MenhQuai {
  quai: string; so?: number; nhom: string; nam_tinh: number; bang_huong: Record<string, string>; huong_cat: string[];
  co_canh_bao: { loai: string; chi_tiet: string }[];
  /** TP-LICH: engine tính cả ba mốc đầu năm để người dùng thấy đổi mốc có làm khác mệnh quái không. */
  so_sanh_moc?: Partial<Record<MocNam, { quai: string; nhom: string; nam_tinh: number }>>; moc_khac?: boolean;
  /** UI-PT 1: nghĩa + "dùng cho" của 8 du niên (KB) cho la bàn sống. */
  du_nien_y?: Record<string, { loai: string; y_nghia: string; dung_cho: string }>;
  /** SX-C: chín điều sách xưa dặn cho người cung này (phòng ở, cửa, bếp, giếng…). */
  sach_ghi?: KhoiSachGhi | null;
  ten_hien?: TenHien;
}

const MOC: MocNam[] = ["lap_xuan", "tet_viet", "tet_trung"];
/** Ba bản Hán / Hàn: người đọc không dùng Tết lịch Việt; bản Hàn dùng Seollal (âm lịch Hàn Quốc), không dùng Tết lịch Trung Quốc. */
const MOC_BAN: MocNam[] = ["lap_xuan", "tet_trung"], MOC_HAN: MocNam[] = ["lap_xuan", "tet_han"];

/** HG-1: câu hỏi đang chọn ở thẻ "Hỏi gì xem nấy" → điều băn khoăn chọn sẵn ở "Nhà của bạn" (mã có sẵn trong đồ thị ý định). */
const Y_DINH_THEO_CAU: Record<MaCau, "nha_cua" | "gia_dinh" | "thoi_diem" | "kinh_doanh_tien"> = {
  cua_chinh: "nha_cua", bo_cuc: "nha_cua", so_sanh: "nha_cua", gia_dinh: "gia_dinh", han_nam: "thoi_diem", mo_quan: "kinh_doanh_tien",
};

/** Câu gợi ý hỏi đáp — chữ ở bảng lib/chu/phong-thuy.ts (bản Anh: câu đã thử định tuyến đúng chủ đề ở engine). */
const GOI_Y_KHOA = [
  { nhom: "hoi.nhom_huong", cau: ["hoi.huong_1", "hoi.huong_2", "hoi.huong_3"] },
  { nhom: "hoi.nhom_nam", cau: ["hoi.nam_1", "hoi.nam_2"] },
  { nhom: "hoi.nhom_bo_tri", cau: ["hoi.bo_tri_1", "hoi.bo_tri_2"] },
];

export function PhongThuy() {
  const hoSo = useHoSo();
  const c = useChu();
  const { c: t, en, ban, quai, nhom } = useChuPT();
  const TEN_MOC = (m: MocNam) => t(`moc.${m}`);
  const GOI_Y = GOI_Y_KHOA.map((g) => ({ nhom: t(g.nhom), cau: g.cau.map((k) => t(k)) }));
  const [mocNam, setMocNam] = useState<MocNam>("lap_xuan");
  // TP-LICH: mốc đầu năm đi theo mọi lời gọi (mệnh quái, đo hướng, khảo sát nhà, hỏi đáp) — engine tính lại.
  const sinh = hoSo?.gioi_tinh
    ? { birth_date: ngaySinhIso(hoSo), gender: hoSo.gioi_tinh, ...(mocNam !== "lap_xuan" ? { moc_nam: mocNam } : {}) }
    : null;
  const { data: mq, loi, thuLai } = usePost<MenhQuai>("/api/phongthuy/menh-quai", sinh);
  // TP-GON: giữ bảng so ba mốc của lần tính trước trong lúc engine tính lại (đổi mốc) — dòng nhắc trong khung trường phái
  // không chớp tắt, các nút chọn không nhảy chỗ ngay lúc vừa bấm. So sánh ba mốc chỉ phụ thuộc ngày sinh, không phụ thuộc mốc đang chọn.
  const khoaSinh = sinh ? `${sinh.birth_date}|${sinh.gender}` : null;
  const [mqTruoc, setMqTruoc] = useState<{ khoa: string; mq: MenhQuai } | null>(null);
  useEffect(() => { if (mq && khoaSinh) setMqTruoc({ khoa: khoaSinh, mq }); }, [mq, khoaSinh]);
  const ss = mq ?? (mqTruoc && mqTruoc.khoa === khoaSinh ? mqTruoc.mq : null);
  const { ma } = useNgonNgu();
  // Engine cũ (deploy lệch) chưa trả mốc của bản Hàn → lui về bảng mốc cũ, không vỡ trang.
  const dsMoc = !ban ? MOC : ma === "ko" && (!ss?.so_sanh_moc || ss.so_sanh_moc.tet_han) ? MOC_HAN : MOC_BAN;
  const mocKhac = ban ? Boolean(ss?.so_sanh_moc) && new Set(dsMoc.map((m) => ss!.so_sanh_moc![m]!.quai)).size > 1 : ss?.moc_khac;
  const [cauChon, setCauChon] = useState<MaCau | null>(null);
  const [cauDienSan, setCauDienSan] = useState<{ cau: string; lan: number } | null>(null);
  const [huongChot, setHuongChot] = useState<string | null>(null);
  // Y6: hỏi đáp đọc hồ sơ nhà trên máy (hướng + bố cục) → "bếp nhà tôi có sao không?" trả lời theo đúng nhà; không lưu.
  const hoSoNha = useHoSoNha();
  const nhaHoi = hoSoNha && (hoSoNha.huong_do != null || hoSoNha.huong || hoSoNha.bo_cuc) ? nhaGui(hoSoNha).nha : null;

  useBatDauDoc("phongthuy", Boolean(mq));
  // Tiêu đề trang render cả lúc chờ hồ sơ → HTML phía máy chủ có <h1> + mô tả (SEO).
  const dau = ban ? null : <DauMang Icon={Compass} hinh="phong-thuy" ten={t("dau.ten")} mo_ta={t("dau.mo_ta")} />;
  if (hoSo === undefined) return <div>{dau}<KhungTai nhan={en ? D("Loading") : undefined} /></div>;
  return (
    <TenHienProvider ten={[mq?.ten_hien ?? ss?.ten_hien]}>
    <div>
      {dau}
      <HoiGiXemNay
        sinh={sinh}
        onChon={setCauChon}
        // KhungChat tự cuộn tới ô hỏi khi nhận câu điền sẵn — không cuộn thêm ở đây.
        onHoiTiep={(cau) => setCauDienSan((p) => ({ cau, lan: (p?.lan ?? 0) + 1 }))}
      />
      <div className="mx-auto mb-6 max-w-3xl" id="hanh-trinh-nha"><HanhTrinhNha mq={mq ? { quai: mq.quai, nhom: mq.nhom, so: mq.so } : null} coSinh={Boolean(sinh)} sinh={sinh} /></div>
      <section aria-label={t("aria.menh_quai")} id="menh-quai" className="mx-auto max-w-3xl scroll-mt-24 space-y-3">
          {!sinh && <XinThemDuLieu hoSo={hoSo} can="gioi_tinh" nut={t("xin.nut")} ly_do={t("xin.ly_do")} />}
          {sinh && !mq && !loi && <KhungTai dong={2} nhan={en ? D("Loading") : undefined} />}
          {loi && <BaoLoi loi={loi} thuLai={thuLai} />}
          {/* TP-GON: đóng chỉ còn chip mốc đang dùng; nhắc riêng khi ngày sinh nằm giữa các mốc (mệnh quái đổi theo mốc). */}
          {sinh && (
            <KhungPhai testId="truong-phai-phong-thuy"
              tomTat={<ChipPhai ds={[{ nhan: t("phai.chip", { moc: TEN_MOC(mocNam) }), khac: mocNam !== "lap_xuan" }]} />}
              nhac={mocKhac ? t("phai.nhac") : undefined}
              moTa={<ChuB chu={t("phai.mo_ta")} lop="text-fg" />}>
              <DongPhai ma="phongthuy.moc_nam" ten={t("phai.ten")} nhan={t("phai.nhan")} giaTri={mocNam} doi={setMocNam}
                luaChon={dsMoc.map((m) => [m, t(`moc.chon_${m}`)] as [MocNam, string])}
                noiBat={!!mocKhac} nhanNoiBat={t("phai.ap_dung")}
                goiY={ss?.so_sanh_moc
                  ? (mocKhac
                    ? <>{t("phai.khac")}{dsMoc.map((k, i) => <span key={k}>{i > 0 && " · "}{TEN_MOC(k)}: <b>{quai(ss.so_sanh_moc![k]!.quai)}</b></span>)}.</>
                    : <ChuB chu={t("phai.cung", { quai: quai(ss.quai) })} />)
                  : t("phai.dang_tinh")} />
            </KhungPhai>
          )}
          {mq && (
            <div className="glass rounded-2xl p-5" data-testid="menh-quai">
              <p className="text-center text-sm text-fg-muted">{t("mq.truoc")}<b className="text-gold">{en && mq.so && !ban ? `${mq.so} (${quai(mq.quai)})` : quai(mq.quai)}</b>{
                // Bản Anh: tính theo năm trước năm sinh dương (sinh trước mốc đầu năm) thì nói rõ vì sao — chữ Việt giữ nguyên.
                en && sinh && Number(sinh.birth_date.slice(0, 4)) !== mq.nam_tinh
                  ? ` · ${nhom(mq.nhom)}` + t("mq.truoc_moc", { nam: String(mq.nam_tinh), moc: TEN_MOC(mocNam) })
                  : t("mq.sau", { nhom: nhom(mq.nhom), nam: String(mq.nam_tinh), moc: TEN_MOC(mocNam) })}</p>
              <LaBan quai={mq.quai} nhom={mq.nhom} bang={mq.bang_huong} huongCat={mq.huong_cat} />
              <KyMonHuongHop huongCat={mq.huong_cat} />
              <ChanQr nhan={t("mq.qr")} />
              {mq.co_canh_bao.map((c) => <p key={c.loai} className="mt-3 text-xs text-moon">{c.chi_tiet}</p>)}
            </div>
          )}
      </section>
      <div className="mx-auto mt-8 max-w-3xl scroll-mt-24" id="do-huong">
        <DoHuongDienThoai
          sinh={sinh}
          laBan={mq ? { quai: mq.quai, bang: mq.bang_huong, huongCat: mq.huong_cat, duNienY: mq.du_nien_y } : null}
          // Độ toạ do engine trả (`do_toa`) — web không tự cộng 180°.
          onChot={(k) => setHuongChot(k.huong)}
          // PT-NHA: hướng vừa chốt đã vào hồ sơ nhà → Huyền Không tự lập bàn (cần năm xây); nút này chỉ cuộn tới đó.
          onDungToa={() => {
            const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
            document.getElementById("huyen-khong")?.scrollIntoView({ behavior: giam ? "auto" : "smooth", block: "start" });
          }}
        />
      </div>
      {/* PT-NHA: một chỗ nhập loại nhà, năm xây, người cùng ở — hiện ngay khi đã chốt hướng; các khối dưới dùng chung. */}
      <div className="mx-auto mt-4 max-w-3xl"><TheNhaCuaToi /></div>
      <ThanhNhaCuaToi />
      <div className="mx-auto mt-8 max-w-3xl scroll-mt-24">
        <DoViTriVat sinh={sinh} />
      </div>
      <div className="mx-auto mt-8 max-w-3xl scroll-mt-24">
        {/* Căn hộ đo hướng ở ban công: hướng vừa đo không phải phía cửa căn hộ → không gợi ý cửa từ đó. */}
        <TamYeuCuaChuBep huongCuaGoiY={hoSoNha?.loai_nha === "can_ho" || hoSoNha?.theo === "ban_cong" ? null : huongChot}
          namSinh={hoSo?.nam ?? null} gioiTinh={hoSo?.gioi_tinh ?? null} />
      </div>
      {!en && <div className="mx-auto mt-8 max-w-3xl scroll-mt-24"><QuanSatQuanhNha namSinh={hoSo?.nam ?? null} /></div>}
      {mq?.sach_ghi && (
        <div className="mx-auto mt-8 max-w-3xl">
          <SachXuaGhi khoi={mq.sach_ghi} moDun="phongthuy" tieuDe={`Sách xưa dặn gì cho người cung ${mq.quai}`}
            moTa="Chín điều bố trí chép trong sách Bát trạch đời Minh cho đúng cung mệnh của bạn: phòng ở, cửa, lối đi, bếp, giếng. Đọc để tham khảo; nhà ngày nay áp dụng được tới đâu thì ghi rõ ở từng điều." />
        </div>
      )}
      <div className="mx-auto mt-8 max-w-3xl scroll-mt-24" id="nha-cua-ban"><NhaCuaBan sinh={sinh} yDinhGoiY={cauChon ? Y_DINH_THEO_CAU[cauChon] : null} /></div>
      <div className="mx-auto mt-8 max-w-5xl scroll-mt-24" id="khao-sat-nha"><KhaoSatNha sinh={sinh} /></div>
      <div className="mx-auto mt-8 max-w-3xl scroll-mt-24" id="huyen-khong"><HuyenKhong /></div>
      <div id="nha-het" aria-hidden />
      {/* EN-ALL: bản Anh chưa có lối đi chéo mảng → bỏ khối CTA, giữ mốc đọc xong + góp ý (như Bát tự, Tử vi). */}
      {mq && <div className="mx-auto max-w-3xl"><CuoiBaiDoc moDun="phongthuy" cauHoi={t("cuoi.cau_hoi")} maYDinh="nha_cua" /></div>}

      <section aria-label={t("aria.hoi")} id="hoi-phong-thuy" className="mt-10 scroll-mt-24">
        <h2 className="mb-4 text-2xl sm:text-3xl">{c("hoi.tieu_de") || t("hoi.tieu_de")}</h2>
          <KhungChat
            moDun="phongthuy"
            loiChao={nhaHoi ? t("hoi.loi_chao_nha") : t("hoi.loi_chao")}
            goiY={GOI_Y}
            nhanO={t("hoi.nhan_o")}
            cauDienSan={cauDienSan}
            gui={(cau) => hoiMang("/api/phongthuy/hoi", { cau_hoi: cau, ...(sinh ? { sinh } : {}), ...(nhaHoi ? { nha: nhaHoi } : {}) })}
          />
      </section>
    </div>
    </TenHienProvider>
  );
}
