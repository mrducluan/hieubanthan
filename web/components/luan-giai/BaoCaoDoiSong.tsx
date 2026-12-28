"use client";
// LG-ĐS / BT-ĐS — phần hiển thị báo cáo "Luận giải đời sống" Tử vi và Bát tự (phien_ban "doi_song_1",
// docs/LUAN-GIAI-DOI-SONG.md 2.3 + 6). Bát tự thêm thanh sức tự thân, biểu đồ ngũ hành, dải đại vận hai cách (BieuDoBatTu).
// Component THUẦN: nhận báo cáo `bc`, không gọi engine — dùng cho bài vừa tải (LuanGiaiToanBo) và bài đã lưu
// (/ban-than/bai-da-luu). Thứ tự: Điều quan trọng nhất → mục lục → từng chương (mức · tóm tắt · hộp · thân bài · câu
// tự soi · "Vì sao nói vậy"). Chương "cuoc_doi" có dòng thời gian 12 đại hạn; chương "van_han" (VH-1) có dòng 10 năm
// (DongMuoiNam). Chương Con người bạn / Lời khuyên / Vận hạn không mang chip mức. Chương khoá (SAO-2) chỉ nằm trong mục
// lục; phần mời mở do nơi gọi đưa vào (`phanKhoa`).
// Trục 1 "Bài đọc dài dễ đi" (2026-10-26): chương 1 mở, chương sau GẬP sẵn (tiêu đề + chip mức + câu tóm tắt, bấm để mở);
// mục lục dính (MucLucChuong: thanh mảnh trên điện thoại, cột bên trên máy tính); hộp đã ở "Điều quan trọng nhất" thì
// trong chương chỉ còn một dòng tham chiếu; cuối chương có nút "Chương tiếp". Gập chỉ là hiển thị.
import { ketCau } from "@/components/khung/cau";
import { Fragment, useContext, useEffect, useId, useRef, useState, type ReactNode, useMemo } from "react";
import { ArrowDown, ArrowUp, ChevronDown, LockKeyhole, MapPin, Star } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { datChanDocXong } from "@/lib/doc-xong-cho";
import { doanCoThuatNgu, KhungGiaiNghia } from "@/components/hoi/ThuatNgu";
import { useTyLe } from "@/lib/ty-le-kiem-chung";
import { cn } from "@/lib/utils";
import { luoiMucLuc } from "@/lib/luoi";
import { BieuDoNguHanh, DaiVanHaiCach, ThanhThan } from "./BieuDoBatTu";
import { DongMuoiNam } from "./DongMuoiNam";
import { SaoLuuNam } from "./SaoLuuNam";
import { HopNoiBat, KiemChungBai, ViSao } from "./HopNoiBat";
import { ItLienQuan } from "./ItLienQuan";
import { GiaoThoa } from "./GiaoThoa";
import { XemCungLaSo } from "./XemCungLaSo";
import { ChuQua } from "./ChuQua";
import { GocNhinKhac } from "./GocNhinKhac";
import { CachDoc } from "./CachDoc";
import { BanDoNguoi, CauMau, LuanHoiCuoi, LuanHoiDau } from "./LuanHoi";
import { CongTacCheDoDoc, KhungUngDungCoDien } from "./CheDoDoc";
import { useCachChinhBaoCao } from "@/lib/cach-chinh-battu";
import { ChamMuc, ChuThichMuc, CotChuong, giamChuyenDong, ThanhChuongGon, useChuongDangDoc, type MucChuong } from "./MucLucChuong";
import { useChuBaoCao } from "./chu-bao-cao";
import { KhaiHoanCanh } from "./KhaiHoanCanh";
import { TuongPhan } from "./TuongPhan";
import { KiemChung } from "@/components/huyen-hoc/KiemChung";
import { HaiTraLoi } from "@/components/chan-dung/HaiTraLoi";
import { useTen } from "@/components/khung/TenHien";
import { maMauBaoCao, type BaoCaoDoiSong, type ChuongDoiSongMo, type Hop, type LuuYMang, type MocDaiHan, type Muc, type NamCuaBan } from "./kieu";
import { moRongBaoCao } from "@/lib/thuat-ngu-bai";

export function ChipMuc({ muc, nhan, className }: { muc?: Muc; nhan?: string; className?: string }) {
  const { nhanMuc } = useChuBaoCao();
  if (!muc) return null;
  return (
    <span data-muc={muc} data-testid="chip-muc"
      className={cn("chip-muc inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", className)}>
      {nhan ?? nhanMuc[muc] ?? muc}
    </span>
  );
}

export function BaoCaoDoiSongView({ bc: bcVao, ten, goc = false, hanhDong, phanKhoa, chanTrang, kiemChung = true, nhan: nhanVao, chuongQua, moSan, moKhoaNgay, khaiHoanCanh = false, chuong1Truoc = false, sauChuong }: {
  bc: BaoCaoDoiSong; ten: string; /** hiện bản dữ liệu gốc thay bản diễn đạt AI */ goc?: boolean;
  hanhDong?: ReactNode; phanKhoa?: ReactNode; chanTrang?: ReactNode; /** tắt dòng kiểm chứng (vd bài đã lưu cũ) */ kiemChung?: boolean;
  /** Nhãn nhỏ trên tiêu đề (KC-1: mỗi mảng một tên gói). */ nhan?: string;
  /** SAO-V: mã chương bạn bè tặng — ghi "Chương này là quà của một người bạn". */ chuongQua?: string;
  /** HC-2b: hiện dòng "Bài đọc này đã chọn lời theo hoàn cảnh bạn khai" ở chương 1 — CHỈ khi đọc trực tiếp (bài đã lưu
   *  không hiện: hồ sơ hôm nay có thể khác lúc lưu). */ khaiHoanCanh?: boolean;
  /** UI-D2: chương 1 đứng TRƯỚC các khối tóm tắt ("Điều quan trọng nhất", "Cần lưu ý", người quanh bạn, mục lục) — các khối ấy
   *  thành cầu sang phần chương sau. Hộp đã có trong chương 1 không lặp lại ở "Điều quan trọng nhất". */ chuong1Truoc?: boolean;
  /** TR-4: chương mở sẵn ngoài chương 1 (vd Tarot "Câu chuyện các lá kể" — đọc liền với câu trả lời). */ moSan?: string[];
  /** UD-2: thẻ mở khoá (có ưu đãi) đặt ngay chỗ gặp chương khoá; trả null = giữ link "Xem các chương còn lại". */
  moKhoaNgay?: (nguon: string) => ReactNode;
  /** DOI: khối riêng của một mảng đặt ngay SAU một chương (mã chương → khối). */ sauChuong?: Record<string, ReactNode>;
}) {
  // RS-5 PR 3: chương mang MÃ thuật ngữ, mục đầy đủ ở `thuat_ngu_bai` → mở rộng một lần (bài đã lưu dạng cũ giữ nguyên).
  const bc = useMemo(() => moRongBaoCao(bcVao), [bcVao]);
  const tyLe = useTyLe(kiemChung ? maMauBaoCao(bc) : []);
  const { c: chu, en } = useChuBaoCao();
  const nhan = nhanVao ?? chu("nhan_mac_dinh");
  const docTruoc = bc.chuong.filter((c): c is ChuongDoiSongMo => !c.khoa);
  const chuongDau = chuong1Truoc && bc.chuong.length > 1 ? docTruoc[0] : undefined;
  const dauTruoc = Boolean(chuongDau);
  const maDau = new Set((chuongDau?.hop ?? []).map((h) => h.ma_mau).filter((m): m is string => Boolean(m)));
  const cotLoi = (bc.cot_loi ?? []).filter((h) => !h.dang_xem_lai && !(h.ma_mau && maDau.has(h.ma_mau)));
  // Số hộp lẻ → một hộp trải trọn hàng (máy tính): hộp đầu như cũ. UX v3 M7: hộp đầu chỉ còn tiêu đề (thân trùng tiêu đề
  // đã bỏ, KB không còn việc nên làm riêng) → nằm gọn trong lưới 2 cột, hộp CUỐI (nếu có thân) trải trọn hàng — không hở ô.
  const hopTronHang = tronHang(cotLoi, true);
  // KC-1: phái ghi kèm phiếu kiểm chứng do engine trả (`phai`); báo cáo Tử vi cũ không có → Nam phái Việt.
  const phai = bc.phai ?? (bc.mo_dun === "thanso" ? "pitago" : bc.mo_dun === "battu" ? "tu_binh" : "nam_phai_viet");
  const doc = bc.chuong.filter((c): c is ChuongDoiSongMo => !c.khoa);
  // Cột mục lục dính bên phải (máy tính) khi bài có > 1 chương — kể cả khi chỉ chương 1 đọc được (chương khoá vẫn liệt kê,
  // bấm về phần mở khoá). Trước chỉ hiện khi ≥ 2 chương đọc được → cột 15rem để trống, bài lệch trái.
  const coCot = bc.chuong.length > 1;
  const dau = doc[0]?.ma;
  const cuoi = doc.at(-1)?.ma;
  // Trục 1: chương 1 mở, chương sau GẬP sẵn (chỉ hiển thị — chương khoá SAO-2 vẫn không có đoạn văn nào xuống trình
  // duyệt). Chương quà (SAO-V) cũng mở sẵn. Đổi báo cáo (người khác, phái khác) → về trạng thái đầu.
  const khoaBai = bc.chuong.map((c) => c.ma).join(",") + "|" + (bc.cot_loi?.[0]?.ma_mau ?? "");
  const [mo, setMo] = useState<Set<string>>(() => new Set([dau, chuongQua, ...(moSan ?? [])].filter((x): x is string => Boolean(x))));
  const [daCuoi, setDaCuoi] = useState(false);
  useEffect(() => {
    setMo(new Set([dau, chuongQua, ...(moSan ?? [])].filter((x): x is string => Boolean(x))));
    setDaCuoi(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ khi đổi bài
  }, [khoaBai]);
  // Chương còn khoá → tới đúng THẺ của chương ấy trong phần mời mở khoá (`lg-<mã>`), không dừng ở thẻ khoá đầu tiên.
  const toiThe = (ma: string) => (document.getElementById(`lg-${ma}`) ?? document.querySelector('[data-testid="lg-phan-khoa"]'))
    ?.scrollIntoView({ behavior: giamChuyenDong() ? "auto" : "smooth", block: "start" });
  // Link có #lg-<chương> (chép từ thanh địa chỉ, quay lại trang) → mở đúng chương đó.
  useEffect(() => {
    const h = window.location.hash.replace(/^#lg-/, "");
    if (h && doc.some((c) => c.ma === h)) moChuong(h, true);
    else if (h && bc.chuong.some((c) => c.ma === h)) requestAnimationFrame(() => requestAnimationFrame(() => toiThe(h)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- một lần khi bài hiện
  }, [khoaBai]);
  // BD-1: khối khác trên trang (Bản đồ lá số Bát tự) xin mở một chương: sự kiện `hbt:mo-chuong` {mo_dun, ma}.
  useEffect(() => {
    const nghe = (e: Event) => {
      const goc = (e as CustomEvent<{ mo_dun?: string; ma: string }>).detail;
      if (!goc || (goc.mo_dun && goc.mo_dun !== bc.mo_dun)) return;
      // RIÊNG-1: bài từ 60 tuổi không có chương công việc / học hành → mở chương Nghỉ ngơi & hưởng thụ thay cho nút bấm không
      // phản hồi (chương do engine dựng; bài khác thiếu chương thì như cũ)
      const thieu = !bc.chuong.some((c) => c.ma === goc.ma) && bc.chuong.some((c) => c.ma === "an_nhan");
      const d = thieu ? { ...goc, ma: "an_nhan" } : goc;
      if (doc.some((c) => c.ma === d.ma)) moChuong(d.ma, true);
      else if (bc.chuong.some((c) => c.ma === d.ma)) toiThe(d.ma);
    };
    window.addEventListener("hbt:mo-chuong", nghe);
    return () => window.removeEventListener("hbt:mo-chuong", nghe);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- gắn lại khi đổi bài
  }, [khoaBai]);
  // reading_completed (Gate 1) — xem lib/doc-xong-cho: khi có báo cáo Tử vi / Bát tự, mốc "đọc xong" dưới báo cáo chỉ tính
  // khi chương đọc được CUỐI CÙNG đã mở và cuộn hết. Bài đã lưu / Bản đồ con số không chặn (mốc của chúng khác chỗ).
  const chanMa = bc.mo_dun === "tuvi" || bc.mo_dun === "battu" ? bc.mo_dun : null;
  useEffect(() => {
    if (!chanMa) return;
    datChanDocXong(chanMa, !daCuoi);
    return () => datChanDocXong(chanMa, false);
  }, [chanMa, daCuoi]);

  const daGhiMo = useRef(new Set<string>());
  const moChuong = (ma: string, cuon: boolean) => {
    setMo((s) => (s.has(ma) ? s : new Set(s).add(ma)));
    const i = bc.chuong.findIndex((c) => c.ma === ma);
    if (!daGhiMo.current.has(ma) && ma !== dau) {
      daGhiMo.current.add(ma);
      ghi("chart_interacted", { mo_dun: bc.mo_dun, kind: "lg_mo_chuong", so_chuong: i + 1 });
    }
    if (cuon) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        document.getElementById(`lg-${ma}`)?.scrollIntoView({ behavior: giamChuyenDong() ? "auto" : "smooth", block: "start" });
        if (window.location.hash !== `#lg-${ma}`) history.replaceState(null, "", `#lg-${ma}`);
      }));
    }
  };
  const doiChuong = (ma: string) => {
    if (mo.has(ma)) setMo((s) => { const n = new Set(s); n.delete(ma); return n; });
    else moChuong(ma, false);
  };
  const moTatCa = () => { doc.forEach((c) => moChuong(c.ma, false)); setMo(new Set(doc.map((c) => c.ma))); };

  const dsMuc: MucChuong[] = bc.chuong.map((c) => ({ ma: c.ma, tieu_de: c.tieu_de, khoa: Boolean(c.khoa), mo: mo.has(c.ma),
    muc: c.khoa ? null : (c as ChuongDoiSongMo).muc }));
  const dang = useChuongDangDoc(dsMuc.filter((c) => !c.khoa)) ?? dau ?? null;
  // Trục 1 (engine `tham_chieu`): hộp đã có ở "Điều quan trọng nhất" (hoặc chương trước) → chương chỉ còn một dòng trỏ
  // về đó. Web tự kiểm thêm (bài đã lưu cũ chưa có cờ): đích không hiện trên trang → hiện hộp đầy đủ như cũ.
  const maCot = new Set(cotLoi.map((h) => h.ma_mau).filter((m): m is string => Boolean(m)));
  const coMo = new Set(doc.map((c) => c.ma));
  const thamChieu = (h: Hop): string | null => {
    const t = h.tham_chieu ?? (h.ma_mau && maCot.has(h.ma_mau) ? "cot_loi" : undefined);
    if (!t) return null;
    if (t === "cot_loi") return h.ma_mau && maCot.has(h.ma_mau) ? t : null;
    return coMo.has(t) ? t : null;
  };
  const [moCot, setMoCot] = useState(false);
  const [moMl, setMoMl] = useState(false);
  const idMl = useId();
  const soChuong = (ma: string) => bc.chuong.findIndex((c) => c.ma === ma) + 1;
  const tenChuong = (ma: string) => bc.chuong.find((c) => c.ma === ma)?.tieu_de ?? "";

  const veChuong = (c: ChuongDoiSongMo, i: number) => {
    const k = doc.indexOf(c);
    const tiep = doc[k + 1];
    return (
                  <Fragment key={c.ma}><Chuong c={c} so={i + 1} goc={goc} moDun={bc.mo_dun} khai={khaiHoanCanh} thoiGian={c.ma === "cuoc_doi" ? bc.thoi_gian_bieu : undefined}
                    qua={c.ma === chuongQua} mo={mo.has(c.ma) || doc.length === 1} doiMo={() => doiChuong(c.ma)}
                    thamChieu={thamChieu} soChuong={soChuong} tenChuong={tenChuong} moDich={(ma) => moChuong(ma, true)}
                    tiep={tiep ? { ma: tiep.ma, so: soChuong(tiep.ma), tieu_de: tiep.tieu_de } : null}
                    conKhoa={!tiep && doc.length < bc.chuong.length}
                    moKhoa={!tiep && doc.length < bc.chuong.length ? moKhoaNgay?.("cuoi_chuong") : null}
                    onCuoi={c.ma === cuoi ? () => setDaCuoi(true) : undefined} />
                  {sauChuong?.[c.ma]}</Fragment>
    );
  };
  const denKhoa = () => document.querySelector('[data-testid="lg-phan-khoa"]')
    ?.scrollIntoView({ behavior: giamChuyenDong() ? "auto" : "smooth", block: "start" });
  const khoiTomTat = (
    <>
      {dauTruoc && <p className="eyebrow mt-10" data-testid="lg-tom-tat-dan">{chu("td.sau_chuong_1")}</p>}
        {cotLoi.length > 0 && (
          <section id="lg-cot-loi" aria-labelledby="lg-cot-loi-td" className="neo-chuong mt-6" data-testid="lg-cot-loi">
            <h3 id="lg-cot-loi-td" className="font-serif text-2xl">{chu("cot_loi")}</h3>
            <div className="mt-3 grid grid-cols-1 items-start gap-3 md:grid-cols-2">
              {cotLoi.map((h, i) => <HopNoiBat key={`${h.ma_mau ?? h.tieu_de}-${i}`} hop={h} className={cn(i === hopTronHang && "md:col-span-2", i >= SO_DAU_DT && !moCot && "max-sm:hidden print:!block")} />)}
            </div>
            <NutXemThem con={cotLoi.length - SO_DAU_DT} mo={moCot} onMo={() => setMoCot(true)} testId="lg-cot-loi-them" />
          </section>
        )}

        {bc.luu_y_mang && bc.luu_y_mang.length > 0 && (
          <KhungLuuYMang ds={bc.luu_y_mang} soChuong={soChuong} tenChuong={tenChuong} onMo={(ma) => moChuong(ma, true)}
            moKhoa={bc.luu_y_mang.some((r) => r.khoa) ? moKhoaNgay?.("luu_y_mang") : null} />
        )}

        {bc.nguoi_quanh && bc.nguoi_quanh.length > 0 && (
          <BanDoNguoi ds={bc.nguoi_quanh} moDun={bc.mo_dun} soChuong={soChuong} tenChuong={tenChuong} onMo={(ma) => moChuong(ma, true)} />
        )}

        <nav aria-label={chu("muc_luc")} className="mt-6 print:hidden" data-testid="lg-muc-luc">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm text-fg-faint">{chu("muc_luc_dem", { so: String(bc.chuong.length) })}{doc.length > 1 ? <span className="max-sm:hidden">{chu("muc_luc_bam")}</span> : null}</p>
            {doc.length > 1 && mo.size < doc.length && (
              <button type="button" onClick={moTatCa} data-testid="lg-mo-het"
                className="min-h-9 shrink-0 text-sm text-fg-muted underline-offset-4 hover:text-fg hover:underline">{chu("mo_het_chuong")}</button>
            )}
          </div>
          <ChuThichMuc ds={dsMuc} className="mt-1.5" />
          {/* Điện thoại: danh sách chương gập sau một nút — ngay dưới đã có các thẻ chương gập và thanh "Chương x/n" dính,
              hiện sẵn cả 13 dòng là lặp một màn hình. Từ sm: luôn hiện. */}
          <button type="button" aria-expanded={moMl} aria-controls={idMl} onClick={() => setMoMl((v) => !v)} data-testid="lg-muc-luc-nut"
            className="mt-2 flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-line/70 px-3 text-left text-sm text-fg-muted sm:hidden">
            {chu(moMl ? "muc_luc_thu" : "muc_luc_xem", { so: String(bc.chuong.length) })}
            <ChevronDown className={cn("size-4 shrink-0 transition-transform", moMl && "rotate-180")} aria-hidden />
          </button>
          <ol id={idMl} className={cn("mt-2 grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2", !moMl && "max-sm:hidden", luoiMucLuc(bc.chuong.length).ol)}>
            {bc.chuong.map((c, i) => (
              <li key={c.ma} className={cn("min-w-0", i === bc.chuong.length - 1 && luoiMucLuc(bc.chuong.length).cuoi)}>
                <a href={c.khoa ? "#lg-khoa" : `#lg-${c.ma}`}
                  onClick={(e) => { if (!c.khoa) { e.preventDefault(); moChuong(c.ma, true); } }}
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-line/70 px-3 py-1.5 text-fg-muted hover:border-gold/60 hover:text-fg">
                  {c.khoa && <LockKeyhole className="size-3 shrink-0 text-gold" aria-label={chu("dang_khoa")} />}
                  <span className="min-w-0 flex-1">{i + 1}. {c.tieu_de}</span>
                  {!c.khoa && c.muc && <ChamMuc muc={c.muc} />}
                </a>
              </li>
            ))}
          </ol>
        </nav>

    </>
  );

  return (
    <KiemChungBai.Provider value={{ tyLe, phai, tat: !kiemChung }}>
      <article className="bao-cao-ds glass-read rounded-2xl p-5 sm:p-8 print:bg-white print:text-black" data-testid="luan-giai-toan-bo"
        data-phien-ban={bc.phien_ban}>
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">{nhan}</p>
            {bc.dien_dat && bc.dien_dat !== "mau" && (
              <p className="mt-1 text-xs text-fg-faint" data-testid="dien-dat-ai">
                {bc.dien_dat === "tra_loi"
                  ? chu("dien_dat_tra_loi")
                  : <>{chu("dien_dat")}
                    {bc.dien_dat === "tron" && chu("dien_dat_tron")}.</>}
              </p>
            )}
            <h2 className="mt-1 text-3xl">{chu("tieu_de", { ten })}</h2>
          </div>
          {/* Điện thoại: hàng nút xuống dưới tiêu đề, kéo trái bằng phần đệm của nút ghost để chữ nút thẳng mép chữ tiêu đề
              (trước bị lệch vào ~12px và nằm lơ lửng). Từ sm: về góc phải như cũ. */}
          {hanhDong && <div className="-ml-3 flex w-full flex-wrap gap-1 sm:ml-0 sm:w-auto sm:justify-end sm:gap-2 print:hidden" data-testid="lg-hanh-dong">{hanhDong}</div>}
        </header>

        <div className="mt-4 print:hidden">
          <CongTacCheDoDoc moDun={bc.mo_dun} />
        </div>

        <KhungUngDungCoDien u={bc.ung_dung_co_dien} moKhoa={bc.ung_dung_co_dien?.khoa ? moKhoaNgay?.("ung_dung_co_dien") : null} />

        {bc.vai_doc === "cha_me" && bc.loi_vai_doc && (
          <p role="note" className="mt-4 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-fg-muted" data-testid="lg-vai-doc">
            {bc.loi_vai_doc}
          </p>
        )}

        {bc.gio_tam && (
          <p role="note" className="mt-4 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-fg-muted" data-testid="lg-gio-tam">
            {bc.gio_tam}
          </p>
        )}

        {!en && (() => {
          // Dòng đầu bài: chỉ ghép NHÃN chiều của các cách đọc (engine đếm `cung_chieu`), không suy ý mới; chỉ chương đang đọc được.
          const SO_CHU: Record<number, string> = { 2: "hai", 3: "ba", 4: "bốn" };
          let tot: { ten: string; n: number } | null = null;
          for (const ch of doc) {
            const n = ch.cach_doc?.cung_chieu ?? 0;
            if (n >= 2 && (!tot || n > tot.n)) tot = { ten: ch.tieu_de, n };
          }
          if (!tot) return null;
          return (
            <p role="note" className="mt-4 rounded-xl border border-line/70 bg-surface/30 px-4 py-2.5 text-sm text-fg-muted" data-testid="tom-tat-cach-doc">
              {chu("cd2.cung_chieu_bai", { chuong: tot.ten, so: SO_CHU[tot.n] ?? String(tot.n) })}
            </p>
          );
        })()}

        {bc.nam_cua_ban && <KhoiNamCuaBan d={bc.nam_cua_ban} onMo={(ma) => moChuong(ma, true)} denKhoa={denKhoa} />}

        {/* UI-D2: chương 1 trước, khối tóm tắt sau. Thanh chương (điện thoại) đặt ở đầu khối bọc → dính suốt từ chương 1. */}
        <div className={cn(dauTruoc && "mt-6")}>
          {dauTruoc && doc.length > 1 && <ThanhChuongGon ds={dsMuc} dang={dang} onChon={(ma) => moChuong(ma, true)} />}
          {chuongDau && <div data-testid="lg-chuong-dau">{veChuong(chuongDau, bc.chuong.indexOf(chuongDau))}</div>}

          {khoiTomTat}

        <div className={cn("mt-8", coCot && "lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-8")}>
          <div className="min-w-0">
            {doc.length > 1 && !dauTruoc && <ThanhChuongGon ds={dsMuc} dang={dang} onChon={(ma) => moChuong(ma, true)} />}
            <div className="space-y-4">
              {bc.chuong.map((c, i) => (c.khoa || (dauTruoc && c.ma === dau) ? null : veChuong(c as ChuongDoiSongMo, i)))}
            </div>
            {phanKhoa}
          </div>
          {coCot && <CotChuong ds={dsMuc} dang={dang} onChon={(ma) => moChuong(ma, true)} moTatCa={moTatCa} />}
        </div>
        </div>
        {/* HTT-1: lớp 2 — ghép "điểm giao thoa" từ các hộp người đọc đã bấm "Đúng với mình" (≥ 2), tất định ở engine. */}
        {kiemChung && <GiaoThoa en={en} />}
        <p className="mt-8 border-t border-line pt-4 text-sm text-fg-faint">{bc.ket}</p>
        {chanTrang}
      </article>
    </KiemChungBai.Provider>
  );
}

/** Dòng tham chiếu thay hộp lặp (Trục 1): hộp này đã hiện đầy đủ ở "Điều quan trọng nhất" / một chương trước. */
function DongThamChieu({ hop, den, tenDen, onMo }: { hop: Hop; den: string; tenDen: string; onMo?: () => void }) {
  const { c: chu } = useChuBaoCao();
  return (
    <a href={den === "cot_loi" ? "#lg-cot-loi" : `#lg-${den}`} data-testid="hop-tham-chieu" data-ma-mau={hop.ma_mau}
      onClick={onMo ? (e) => { e.preventDefault(); onMo(); } : undefined}
      className="flex min-h-11 items-center gap-2.5 rounded-xl border border-dashed border-line/80 px-3.5 py-2 text-sm text-fg-muted transition-colors hover:border-gold/50 hover:text-fg">
      <Star className="size-3.5 shrink-0 text-gold" aria-hidden />
      <span className="min-w-0">
        <span className="text-fg-faint">{chu("da_neu_o", { noi: tenDen })}</span>
        <span className="font-medium text-fg">{hop.tieu_de}</span>
      </span>
      <ArrowUp className="ml-auto size-3.5 shrink-0 text-fg-faint" aria-hidden />
    </a>
  );
}

function Chuong({ c, so, goc, moDun, khai = false, thoiGian, qua = false, mo, doiMo, thamChieu, soChuong, tenChuong, moDich, tiep, conKhoa, onCuoi, moKhoa }: {
  /** UD-2: thẻ mở khoá ưu đãi thay link "Xem các chương còn lại". */ moKhoa?: ReactNode;
  c: ChuongDoiSongMo; so: number; goc: boolean; moDun: string; khai?: boolean; thoiGian?: MocDaiHan[]; qua?: boolean;
  mo: boolean; doiMo: () => void; thamChieu: (h: Hop) => string | null;
  soChuong: (ma: string) => number; tenChuong: (ma: string) => string; moDich: (ma: string) => void;
  tiep: { ma: string; so: number; tieu_de: string } | null; conKhoa: boolean; onCuoi?: () => void;
}) {
  const { c: chu } = useChuBaoCao();
  const kc = useContext(KiemChungBai);
  const hopHien = (c.hop ?? []).filter((h) => !h.dang_xem_lai);
  const hop = hopHien.filter((h) => !thamChieu(h) && !h.it_lien_quan);
  const hopGap = hopHien.filter((h) => !thamChieu(h) && h.it_lien_quan);
  const tronHop = tronHang(hop), tronHopGap = tronHang(hopGap);
  const thamChieuDs = hopHien.filter((h) => thamChieu(h));
  // engine đặt câu tóm tắt làm đoạn đầu (cho lời mời SAO-2 + diễn đạt AI) — đã hiện to ở đầu chương, không lặp lại.
  const doan = c.doan.filter((d) => d !== c.tom_tat && !(c.tom_tat && d.length > 20 && c.tom_tat.startsWith(d)));
  // TR-4: chương kể chuyện (Tarot "Câu chuyện các lá kể") đặt lời kể TRƯỚC các hộp — đọc chuyện rồi mới tới điểm tựa / chỗ cần canh.
  const vanDoan = (doan.length > 0 || c.van_ai) ? (
    <div className="prose-vn mt-4 space-y-3 text-[0.97rem] leading-relaxed text-fg-muted" data-testid="lg-doan">
      {c.van_ai && !goc
        ? doanCoThuatNgu(c.van_ai.replace(/\n\s*\n/g, "\n\n"), c.thuat_ngu)
        : doanCoThuatNgu(doan.join("\n\n"), c.thuat_ngu,
          (d) => (d.startsWith(chu("cau_tu_soi_dau")) ? "rounded-xl bg-moon/10 px-4 py-2 text-moon" : ""))}
    </div>
  ) : null;
  // Bản đồ con số: các đoạn kể lại chính những hộp ngay trên (kèm thêm chi tiết) — gập lại để người đọc không đọc hai lần;
  // chữ vẫn nằm trong HTML (in, tìm trong trang).
  const khoiDoan = vanDoan && moDun === "thanso" && (c.hop?.length ?? 0) > 0 ? (
    <details className="mt-4 rounded-2xl border border-line/80 p-3.5 print:border-0 print:p-0" data-testid="lg-doan-gap">
      <summary className="vung-cham cursor-pointer text-sm font-medium text-jade">{chu("doan_day_du")}</summary>
      {vanDoan}
    </details>
  ) : vanDoan;
  const idThan = useId();
  const cuoiRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cuoiRef.current;
    if (!onCuoi || !mo || !el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { onCuoi(); io.disconnect(); } });
    io.observe(el);
    return () => io.disconnect();
  }, [onCuoi, mo]);
  return (
    <section id={`lg-${c.ma}`} aria-labelledby={`lg-tieu-de-${c.ma}`} data-mo={mo ? "1" : "0"}
      // NL-1 đợt 2b: thẻ chương đang gập có vạch màu theo MỨC chương (cùng bảng màu chip mức) — lướt mục lục là thấy
      // chương nào thuận, chương nào cần lưu ý. Chỉ trang trí: mức vẫn đọc được bằng chữ ở chip cạnh tiêu đề.
      data-gap-muc={!mo && c.muc ? c.muc : undefined}
      className={cn("neo-chuong rounded-2xl transition-colors", mo ? "pb-8" : "chuong-gap border border-line/60 bg-surface/30 p-4 sm:p-5 print:border-0 print:p-0")}
      data-testid={`lg-chuong-${c.ma}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h3 id={`lg-tieu-de-${c.ma}`} className="min-w-0 font-serif text-2xl">
          <button type="button" onClick={doiMo} aria-expanded={mo} aria-controls={idThan} data-testid="lg-mo-chuong"
            className="group inline-flex items-start gap-2 text-left">
            <span><span className="text-gold">{so}.</span> {c.tieu_de}</span>
            <ChevronDown aria-hidden className={cn("mt-2 size-5 shrink-0 text-fg-faint transition-transform duration-200 group-hover:text-fg motion-reduce:transition-none print:hidden",
              mo && "rotate-180")} />
          </button>
        </h3>
        <ChipMuc muc={c.muc} nhan={c.nhan_muc} />
        <MucCachChinh hai={c.hai_cach_muc} />
      </div>
      {qua && <ChuQua />}
      {c.tom_tat && <p className={cn("mt-3 leading-relaxed text-fg", mo ? "text-lg sm:text-xl" : "text-base sm:text-lg")} data-testid="tom-tat">{c.tom_tat}</p>}
      {/* NL-1 ý 4: câu tóm tắt có phiếu riêng — đo câu dựng từ hộp so với câu KB cũ. */}
      {mo && c.tom_tat && c.tom_kc && !kc.tat && (
        <div className="mt-2 max-w-xl print:hidden" data-testid="tom-tat-kiem-chung">
          <KiemChung loai={kc.loai ?? "doi_song"} mau={c.tom_kc.ma_mau} phai={c.tom_kc.phai ?? kc.phai} tyLe={kc.tyLe[c.tom_kc.ma_mau]} gon />
        </div>
      )}
      {c.tuong_phan && <TuongPhan tp={c.tuong_phan} onMo={moDich} />}
      {!mo && (
        <button type="button" onClick={doiMo} aria-controls={idThan} aria-expanded={false}
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-gold/40 px-4 text-sm font-medium text-gold transition-colors hover:bg-gold/10 print:hidden">
          {chu("doc_chuong")}{hop.length ? chu(hop.length === 1 ? "diem_chinh_1" : "diem_chinh", { so: String(hop.length) }) : ""} <ChevronDown className="size-4" aria-hidden />
        </button>
      )}
      <div id={idThan} className={cn(!mo && "hidden print:block")}>
        {c.doan_truoc && khoiDoan}
        {khai && (moDun === "tuvi" || moDun === "battu") && (c.cau_mau || c.cau_mau_khai || c.hoan_canh_mau) && <KhaiHoanCanh />}
        {c.khung_khai && (
          <p className="mt-3 rounded-xl border-l-2 border-gold/60 bg-gold/5 px-3 py-2 text-sm leading-relaxed text-fg-muted" data-testid="khung-khai">
            {c.khung_khai}
          </p>
        )}
        {c.hoan_canh_mau && (
          <div className="mt-4" data-testid="hoan-canh-mau">
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-fg-faint">
              {chu("voi_ban_mau", { chuong: c.hoan_canh_mau.ten_chuong })}
            </p>
            <HopNoiBat hop={c.hoan_canh_mau} thuatNgu={c.thuat_ngu} />
          </div>
        )}
        {c.cau_mau && <CauMau mau={c.cau_mau} thuatNgu={c.thuat_ngu} onMo={conKhoa ? undefined : moDich} />}
        {c.cau_mau_khai && <CauMau theoKhai mau={c.cau_mau_khai} thuatNgu={c.thuat_ngu} onMo={conKhoa ? undefined : moDich} />}
        {c.luan_hoi && <LuanHoiDau lh={c.luan_hoi} moDun={moDun} chuong={c.ma} thuatNgu={c.thuat_ngu} />}
        {c.than_do && <ThanhThan than={c.than_do} />}
        {c.bieu_do && <BieuDoNguHanh bd={c.bieu_do} haiCach={c.hai_cach} />}
        {thoiGian && thoiGian.length > 0 && <DaiVanHaiCach ds={thoiGian} />}
        {thoiGian && thoiGian.length > 0 && <DongThoiGian ds={thoiGian} />}
        {c.dong_nam && c.dong_nam.length > 0 && <DongMuoiNam ds={c.dong_nam} thang={c.thang_toi} />}
        {c.sao_luu && c.sao_luu.muc.length > 0 && <SaoLuuNam sl={c.sao_luu} />}
        {hop.length > 0 && (
          <div className="mt-4 grid grid-cols-1 items-start gap-3 md:grid-cols-2">
            {hop.map((h, k) => <HopNoiBat key={`${h.ma_mau ?? h.tieu_de}-${k}`} hop={h} thuatNgu={c.thuat_ngu} className={k === tronHop ? "md:col-span-2" : undefined} />)}
          </div>
        )}
        {c.loi_hoan_canh && (
          <div className="mt-3" data-testid="loi-hoan-canh">
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-fg-faint">{chu("voi_ban")}</p>
            <HopNoiBat hop={c.loi_hoan_canh} thuatNgu={c.thuat_ngu} />
          </div>
        )}
        <ItLienQuan so={hopGap.length} testId="it-lien-quan-hop">
          <div className="mt-3 grid grid-cols-1 items-start gap-3 md:grid-cols-2">
            {hopGap.map((h, k) => <HopNoiBat key={`${h.ma_mau ?? h.tieu_de}-${k}`} hop={h} thuatNgu={c.thuat_ngu} className={k === tronHopGap ? "md:col-span-2" : undefined} />)}
          </div>
        </ItLienQuan>
        {c.hai_tra_loi && c.hai_tra_loi.length > 0 && <HaiTraLoi ds={c.hai_tra_loi} tyLe={kc.tyLe} kiemChung={!kc.tat} />}
        {c.luan_hoi && <LuanHoiCuoi lh={c.luan_hoi} />}
        {c.cach_doc && ((c.cach_doc.the?.length ?? 0) > 0 || (c.cach_doc.tai && (c.cach_doc.so_the ?? 0) > 0))
          ? <CachDoc cd={c.cach_doc} gnk={c.goc_nhin_khac} chuong={c.ma} moDun={moDun} thuatNgu={c.thuat_ngu} />
          : c.goc_nhin_khac && c.goc_nhin_khac.y.length > 0 && <GocNhinKhac g={c.goc_nhin_khac} chuong={c.ma} thuatNgu={c.thuat_ngu} />}
        {thamChieuDs.length > 0 && (
          <div className="mt-3 space-y-2">
            {thamChieuDs.map((h) => {
              const den = thamChieu(h)!;
              return <DongThamChieu key={h.ma_mau} hop={h} den={den}
                tenDen={den === "cot_loi" ? chu("cot_loi") : chu("chuong_so", { so: String(soChuong(den)), ten: tenChuong(den) })}
                onMo={den === "cot_loi" ? undefined : () => moDich(den)} />;
            })}
          </div>
        )}
        {!c.doan_truoc && khoiDoan}
        {c.mien_tru && !c.doan.some((d) => d.includes(c.mien_tru!)) && (
          <p className="mt-4 rounded-xl border border-line/70 px-4 py-2.5 text-sm text-fg-muted" data-testid="mien-tru">{c.mien_tru}</p>
        )}
        {c.cau_tu_soi && (
          <p className="mt-4 rounded-xl bg-moon/10 px-4 py-2.5 text-moon" data-testid="cau-tu-soi">
            <span className="text-xs font-semibold uppercase tracking-wider">{chu("tu_hoi")}</span>
            <span className="mt-0.5 block italic">{c.cau_tu_soi}</span>
          </p>
        )}
        <ViSao canCu={c.can_cu} thuatNgu={c.thuat_ngu} canCuSach={c.can_cu_sach} />
        {moDun === "tuvi" && <XemCungLaSo chuong={c.ma} />}
        <div className="mt-3 print:hidden"><KhungGiaiNghia ds={c.thuat_ngu} /></div>
        <div ref={cuoiRef} aria-hidden className="h-px" />
        {tiep && (
          <button type="button" onClick={() => moDich(tiep.ma)} data-testid="lg-chuong-tiep"
            className="mt-5 flex min-h-11 w-full items-center gap-3 rounded-xl border border-line/70 px-4 py-2.5 text-left text-sm transition-colors hover:border-gold/60 print:hidden">
            {/* UX v3 M9: tên chương không cắt — điện thoại nhãn nằm trên, tên xuống dòng khi dài. */}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
              <span className="shrink-0 text-xs text-fg-faint sm:text-sm">{chu("chuong_tiep")}</span>
              <span className="min-w-0 text-pretty font-medium leading-snug text-fg">{tiep.so}. {tiep.tieu_de}</span>
            </span>
            <ArrowDown className="size-4 shrink-0 text-gold" aria-hidden />
          </button>
        )}
        {conKhoa && moKhoa}
        {conKhoa && !moKhoa && (
          <a href="#lg-khoa" className="mt-5 flex min-h-11 items-center gap-2 rounded-xl border border-gold/40 px-4 py-2.5 text-sm text-gold hover:bg-gold/10 print:hidden">
            <LockKeyhole className="size-4" aria-hidden /> {chu("chuong_con_lai")}
          </a>
        )}
      </div>
    </section>
  );
}

/** 12 đại hạn: dọc trên điện thoại, ngang (cuộn trong khung) trên máy tính; giai đoạn đang đi nổi bật. */
/** BT-DC: hai cách nói khác nhau + người dùng đã chọn cách chính ("Cách nào đúng với bạn?") → hiện mức theo cách đó
 * cạnh mức chung. Không đổi mức chung, không tính gì (mức từng cách engine đã trả). */
function MucCachChinh({ hai, ngan = false }: { hai?: { cach_1: Muc; cach_2: Muc }; ngan?: boolean }) {
  const { cach } = useCachChinhBaoCao();
  const { c: chu } = useChuBaoCao();
  if (!cach || !hai || hai.cach_1 === hai.cach_2) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-fg-faint" data-testid="muc-cach-chinh">
      {ngan ? chu("cach_chon_ngan") : chu("cach_chon")} <ChipMuc muc={hai[cach]} className={ngan ? "px-2 py-0 text-[0.7rem]" : undefined} />
    </span>
  );
}

function DongThoiGian({ ds }: { ds: MocDaiHan[] }) {
  // "2026-12-13" → "13/12/2026" (bản Anh theo Intl) — chỉ đổi cách viết ngày engine đã tính.
  const { c: chu, ngay: ngayVn } = useChuBaoCao();
  const tenMa = useTen();   // EN-ALL: mã cung của giai đoạn → tên Anh (ten_hien của báo cáo)
  const khung = useRef<HTMLOListElement>(null);
  const hienTai = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const k = khung.current, h = hienTai.current;
    if (k && h && k.scrollWidth > k.clientWidth + 4) k.scrollLeft = Math.max(0, h.offsetLeft - k.offsetLeft - 16);
  }, []);
  return (
    <ol ref={khung} aria-label={chu("giai_doan")} data-testid="dong-thoi-gian"
      className="mt-5 flex flex-col md:flex-row md:gap-3 md:overflow-x-auto md:pb-3 md:snap-x print:flex-col print:overflow-visible">
      {ds.map((m) => (
        <li key={`${m.tu_tuoi}-${m.cung}`} ref={m.hien_tai ? hienTai : undefined} aria-current={m.hien_tai ? "step" : undefined}
          data-testid="moc-dai-han" data-hien-tai={m.hien_tai ? "1" : undefined}
          className="relative pb-4 pl-7 last:pb-0 md:w-52 md:shrink-0 md:snap-start md:pb-0 md:pl-0 print:pl-7">
          {/* trục dọc (điện thoại) */}
          <span className="absolute bottom-0 left-[7px] top-0 w-px bg-line md:hidden print:block" aria-hidden />
          <span data-muc={m.muc} aria-hidden
            className={cn("cham-muc absolute left-0 top-1.5 size-[15px] rounded-full md:hidden print:block", m.hien_tai && "ring-2 ring-gold ring-offset-2 ring-offset-bg")} />
          <div className={cn("rounded-xl border p-3 md:h-full",
            m.muc === "thuan" ? "the-tot" : m.muc === "can_chu_dong" ? "the-chuy" : "border-line bg-surface/60",
            m.hien_tai && "ring-2 ring-jade/60 shadow-glow")}>
            {m.hien_tai && (
              <p className="btn-primary-v2 mb-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold"
                data-testid="ban-dang-o-day">
                <MapPin className="size-3" aria-hidden /> {chu("dang_o_day")}
              </p>
            )}
            <p className="text-sm font-semibold text-fg">{chu("tuoi_khoang", { tu: String(m.tu_tuoi), den: String(m.den_tuoi) })}
              {!m.tu_ngay && <span className="ml-1.5 font-normal text-fg-faint">{m.nam_tu}–{m.nam_den}</span>}</p>
            {m.tu_ngay && m.den_ngay && (
              <p className="text-[0.7rem] text-fg-faint" data-testid="ngay-van">{chu("tu_den_ngay", { tu: ngayVn(m.tu_ngay), den: ngayVn(m.den_ngay) })}</p>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <ChipMuc muc={m.muc} className="px-2 py-0 text-[0.7rem]" />
              <span className="text-xs text-fg-faint">{m.nhan ?? chu("cung", { ten: tenMa("cung", String(m.cung)) })}</span>
              {m.hai_cach_khac && <span className="text-[0.7rem] text-moon" data-testid="hai-cach-khac">{chu("hai_cach_khac")}</span>}
              {m.hai_cach_khac && m.muc_cach_1 && m.muc_cach_2 && <MucCachChinh hai={{ cach_1: m.muc_cach_1, cach_2: m.muc_cach_2 }} ngan />}
            </div>
            <p className="mt-1.5 text-sm font-medium text-fg-muted first-letter:uppercase">{m.chu_de}</p>
            <p className="mt-1 text-sm leading-relaxed text-fg-muted">{m.mot_cau}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}


/** MT-ĐS B6 — khung "Cần lưu ý ở từng mảng hay hỏi": 7 mảng người dùng hỏi nhiều nhất, mỗi mảng mức (chip) + điều nên
 *  để ý + việc nên làm + ranh giới (bác sĩ / luật sư / không phải lời khuyên đầu tư). Dòng của chương khoá SAO-2 chỉ
 *  còn tên + mức + nút mở chương. Mọi chữ do engine gom từ chương đã chấm; web chỉ vẽ. */
function KhungLuuYMang({ ds, soChuong, tenChuong, onMo, moKhoa }: {
  /** UD-2 */ moKhoa?: ReactNode;
  ds: LuuYMang[]; soChuong: (ma: string) => number; tenChuong: (ma: string) => string; onMo: (ma: string) => void;
}) {
  const { c: chu, nhanMuc } = useChuBaoCao();
  const [moHet, setMoHet] = useState(false);
  return (
    <section id="lg-luu-y-mang" aria-labelledby="lg-luu-y-mang-td" className="neo-chuong mt-6" data-testid="lg-luu-y-mang">
      <h3 id="lg-luu-y-mang-td" className="font-serif text-2xl">{chu("luu_y_mang")}</h3>
      <p className="mt-1 text-sm text-fg-muted">{chu("luu_y_mang_dan")}</p>
      {moKhoa}
      <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
        {ds.map((r, i) => (
          <li key={r.ma} className={cn("rounded-xl border p-3", i >= SO_DAU_DT && !moHet && "max-sm:hidden print:!block",
            r.muc === "thuan" ? "the-tot" : r.muc === "can_chu_dong" ? "the-chuy" : "border-line bg-surface/60")}
            data-testid="luu-y-mang" data-ma={r.ma} data-muc={r.muc} data-khoa={r.khoa ? "1" : undefined}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium text-fg">{r.ten}</p>
              <span data-muc={r.muc} className="chip-muc rounded-full px-2 py-0 text-xs font-semibold">{r.nhan_muc ?? nhanMuc[r.muc]}</span>
            </div>
            {r.khoa ? (
              <button type="button" onClick={() => onMo(r.tu_chuong)} className="mt-1.5 inline-flex items-center gap-1 text-sm text-gold underline">
                <LockKeyhole className="size-3.5" aria-hidden />{chu("mo_chuong_doc", { so: String(soChuong(r.tu_chuong)), ten: tenChuong(r.tu_chuong) })}
              </button>
            ) : (
              <>
                <p className="mt-1.5 text-[0.95rem] leading-relaxed text-fg-muted">{r.luu_y}</p>
                {r.viec && <p className="mt-1 text-[0.95rem] leading-relaxed text-fg"><b className="font-semibold text-[rgb(var(--tot-chu))]">{chu("nen_lam")}</b> {r.viec}</p>}
                {r.ranh_gioi && <p className="mt-1 text-xs text-fg-faint" data-nosnippet="">{r.ranh_gioi}</p>}
              </>
            )}
          </li>
        ))}
      </ul>
      <NutXemThem con={ds.length - SO_DAU_DT} mo={moHet} onMo={() => setMoHet(true)} testId="lg-luu-y-mang-them" />
    </section>
  );
}

/** UI-D2: khối "Năm … của bạn" — chỉ vẽ điều engine đã ghép (mức năm + dòng năm của từng mảng). Mảng thuộc chương còn khoá
 *  chỉ có tên (máy chủ đã cắt mức, lời, việc) → bấm xuống phần mở khoá. */
function KhoiNamCuaBan({ d, onMo, denKhoa }: { d: NamCuaBan; onMo: (ma: string) => void; denKhoa: () => void }) {
  const { c: chu, nhanMuc } = useChuBaoCao();
  return (
    <section aria-labelledby="lg-nam-cua-ban-td" className="mt-5 rounded-2xl border border-gold/30 bg-gold/5 p-4 sm:p-5" data-testid="lg-nam-cua-ban" data-nam={d.nam}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="lg-nam-cua-ban-td" className="font-serif text-xl sm:text-2xl">{chu("ncb.tieu_de", { nam: String(d.nam) })}</h3>
        {d.muc && (
          <p className="flex items-center gap-2 text-xs text-fg-muted">{chu("ncb.ca_nam")}
            <span data-muc={d.muc} className="chip-muc rounded-full px-2.5 py-0.5 text-xs font-semibold">{d.nhan_muc ?? nhanMuc[d.muc]}</span>
          </p>
        )}
      </div>
      <p className="mt-1 text-sm text-fg-muted">{d.sap_toi && d.con_ngay ? chu("ncb.sap_toi", { so: String(d.con_ngay) }) : chu("ncb.nam_nay")}</p>
      {d.mua_tet && <p className="mt-1 text-xs font-medium text-[rgb(var(--tot-chu))]" data-testid="ncb-mua-tet">{chu("ncb.mua_tet")}</p>}
      <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-3">
        {d.mang.map((m) => (
          <li key={m.chuong} className="rounded-xl border border-line/70 bg-surface/60 p-3" data-testid="ncb-mang" data-chuong={m.chuong} data-khoa={m.khoa ? "1" : undefined}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-medium text-fg">{m.ten}</p>
              {!m.khoa && m.muc && <span data-muc={m.muc} className="chip-muc shrink-0 rounded-full px-2 py-0 text-xs font-semibold">{m.nhan_muc ?? nhanMuc[m.muc]}</span>}
            </div>
            {m.khoa ? (
              <button type="button" onClick={denKhoa} className="vung-cham mt-1.5 inline-flex items-center gap-1 text-left text-sm text-gold underline">
                <LockKeyhole className="size-3.5 shrink-0" aria-hidden />{chu("ncb.khoa", { nam: String(d.nam) })}
              </button>
            ) : (
              <>
                {m.y && <p className="mt-1.5 text-[0.95rem] leading-relaxed text-fg-muted">{ketCau(m.y)}</p>}
                {m.viec && <p className="mt-1 text-[0.95rem] leading-relaxed text-fg"><b className="font-semibold text-[rgb(var(--tot-chu))]">{chu("ncb.viec")}</b> {ketCau(m.viec)}</p>}
                <button type="button" onClick={() => (m.chuong_khoa ? denKhoa() : onMo(m.chuong))} className="vung-cham mt-1.5 inline-flex items-center gap-1 text-sm text-gold underline print:hidden">
                  {m.chuong_khoa && <LockKeyhole className="size-3.5 shrink-0" aria-hidden />}{chu(m.chuong_khoa ? "ncb.doc_khoa" : "ncb.doc")}
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Điện thoại: khối đầu bài chỉ hiện SO_DAU_DT thẻ đầu, phần còn lại sau một nút (bài đỡ dài, chương 1 lên sớm hơn).
 *  Từ sm trở lên và khi in: luôn đủ. Thẻ vẫn nằm trong HTML (chỉ ẩn bằng CSS). */
const SO_DAU_DT = 3;
function NutXemThem({ con, mo, onMo, testId }: { con: number; mo: boolean; onMo: () => void; testId: string }) {
  const { c: chu } = useChuBaoCao();
  if (con <= 0 || mo) return null;
  return (
    <button type="button" onClick={onMo} data-testid={testId}
      className="mt-3 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-line/70 text-sm font-medium text-fg-muted sm:hidden print:hidden">
      {chu("xem_them_the", { so: String(con) })} <ChevronDown className="size-4" aria-hidden />
    </button>
  );
}

/** Lưới hộp 2 cột: số hộp lẻ → một hộp trải trọn hàng, không hở ô. Ưu tiên hộp có thân (hộp chỉ tiêu đề trải rộng trông
 *  trống); `dauTruoc` = xét hộp đầu trước (khối "Điều quan trọng nhất"), không thì hộp cuối trước. */
export function tronHang(ds: Hop[], dauTruoc = false): number {
  if (ds.length % 2 === 0) return -1;
  const coThan = (h: Hop) => Boolean(h.noi_dung || h.huong_xu_ly);
  const thu = dauTruoc ? [0, ds.length - 1] : [ds.length - 1, 0];
  return thu.find((i) => coThan(ds[i]!)) ?? ds.length - 1;
}
