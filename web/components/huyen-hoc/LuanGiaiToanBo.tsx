"use client";
// LG — "Luận giải toàn bộ": báo cáo theo chương do engine ghép từ kho tri thức (cùng bộ lọc an toàn
// như hỏi đáp). Miễn phí thử nghiệm; khi bật công tắc thu Sao (SAO-LG/SAO-2): đọc miễn phí các chương đầu (MP-3: ba chương), các chương sau
// hiện tiêu đề + điểm nhấn đã tính + câu hỏi mở, mở toàn bộ bằng Sao (trừ ở máy chủ; MV-1: đã trả là đọc lại mãi).
// Không lưu ở máy chủ — trừ khi người dùng đã đăng nhập tự bấm "Lưu vào tài khoản" (LG-ĐS, báo cáo đời sống).
// Báo cáo `phien_ban: "doi_song_1"` (Tử vi LG-ĐS + Bát tự BT-ĐS, docs/LUAN-GIAI-DOI-SONG.md) hiện bằng
// components/luan-giai/BaoCaoDoiSong; báo cáo khác (Bản đồ con số thần số) giữ cách hiện cũ bên dưới.
import Link from "@/components/khung/Lien";
import { D } from "@/components/khung/cau";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BookOpenText, Clock, Gift, LockKeyhole, Printer, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BaoLoi } from "@/components/khung/BaoLoi";
import { KhungTai } from "@/components/khung/TieuDe";
import { giaVnd, goiYThanhKhoa } from "@/lib/loi-sao";
import { ConSuat, DemNguoc, MocUuDai, UuDaiTroi } from "@/components/sao/UuDai";
import { loiTietKiem, type UuDai } from "@/lib/uu-dai";
import { useMucSao } from "@/lib/muc-sao";
import { NeoHoiVien, type HoiVienBan } from "@/components/sao/NeoHoiVien";
import { ghi } from "@/lib/do-luong";
import { datGiaTriMeta } from "@/lib/meta-pixel";
import { LoiSaoDaHoi, postJson } from "@/lib/goi-api";
import { MO_BAM, dangChoMo, ghiChoMo, xoaChoMo } from "@/lib/sao-client";
import { dangKyCuaLuanGiai } from "@/lib/cta-sao";
import { tomTuBaoCao } from "@/lib/tom-dau";
import { useHoSo } from "@/lib/hoso";
import type { MoiXem } from "@/lib/sao-xem-truoc";
import { doanCoThuatNgu, KhungGiaiNghia, type ThuatNgu } from "@/components/hoi/ThuatNgu";
import { BaoCaoDoiSongView } from "@/components/luan-giai/BaoCaoDoiSong";
import { TaiCachDoc } from "@/components/luan-giai/CachDoc";
import type { CachDoc as CachDocT } from "@/components/luan-giai/kieu";
import { conThieuThe, gopTheVaoBai } from "@/lib/cach-doc-gop";
import { LuuBaiLuan } from "@/components/luan-giai/LuuBaiLuan";
import { laBaoCaoDoiSong } from "@/components/luan-giai/kieu";
import { ChuQua } from "@/components/luan-giai/ChuQua";
import { TangChuong } from "@/components/luan-giai/TangChuong";
import { mangLuanGiai } from "@/lib/luan-giai-mang";
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import { useDuong } from "@/components/khung/NgonNgu";
import { TenHienProvider } from "@/components/khung/TenHien";
import { useChuBaoCao } from "@/components/luan-giai/chu-bao-cao";
import type { TenHien } from "@/lib/ten-hien";
import { moRongThuatNgu } from "@/lib/thuat-ngu-bai";


type ChuongMo = { ma: string; tieu_de: string; doan: string[]; van_ai?: string; che_do?: string; thuat_ngu?: ThuatNgu[]; khoa?: false };
type ChuongKhoa = { ma: string; tieu_de: string; khoa: true; moi_xem: MoiXem };
interface BaoCao {
  mo_dun: string;
  phien_ban?: string;
  chuong: (ChuongMo | ChuongKhoa)[];
  ket: string;
  dien_dat?: "ai" | "tron" | "mau";
  trang_thai: string;
  so_khoa?: number;
  /** EN-ALL: bản Anh — tên hiển thị của mã trong báo cáo (lib/ten-hien.ts). */
  ten_hien?: TenHien;
  phi: { sao: number; ly_do: string; so_du?: number | null; khoa?: boolean; dang_nhap?: boolean; thuong_chao_mung?: number | null;
    /** UD-1: đợt ưu đãi có hạn đang áp dụng (sao = giá ưu đãi). */ uu_dai?: UuDai;
    /** SAO-V: chương bạn bè tặng (đọc thêm một chương sau các chương miễn phí). */ chuong_tang?: number; chuong_tang_ma?: string;
    /** LX-2027: số bao lì xì đã nhận, chưa dùng, mở được báo cáo năm `li_xi_nam` (Thời gian tới). */ li_xi?: number; li_xi_nam?: number };
}

/** Đã mở toàn bộ bằng Sao (hôm nay) → được tặng bạn bè một chương. */
const DA_MO_BANG_SAO = new Set(["da_tru_sao", "da_mo_hom_nay"]);

/** `than`: thân lời gọi khác `{ la_so }` (vd bản đồ con số gửi họ tên + ngày sinh); `moDun` cho đo lường; `tuMo`: tự tải
 *  bản xem trước (chương miễn phí + lời mời) ngay khi hiện, không chờ bấm. */
export function LuanGiaiToanBo({ duongDan, laSo, ten, than, moDun, tuMo = false, dau }: { duongDan: string; laSo: unknown; ten: string; than?: unknown; moDun?: string; tuMo?: boolean;
  /** CD-1: khối vẽ TRÊN báo cáo từ chính dữ liệu báo cáo (vd ma trận mảng × cách nhìn). */ dau?: (bc: BaoCao) => ReactNode }) {
  const [bc, setBc] = useState<BaoCao | null>(null);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [goc, setGoc] = useState(false);
  const [phi, setPhi] = useState<{ thu: boolean; gia: number; uu_dai?: UuDai; hoi_vien?: HoiVienBan } | null>(null);
  const { c: cg, en } = useChuGiaoDien();
  const { c: cbc } = useChuBaoCao();
  // Báo cáo chờ mở gắn với NGƯỜI (dữ liệu sinh), không với lựa chọn trường phái — các công tắc phái không lưu qua lượt
  // đăng nhập / nạp nên lá số quay về có thể khác phái mà vẫn là cùng người.
  const hs = useHoSo();
  const nguoi = hs ? { t: hs.ho_ten, d: hs.ngay, m: hs.thang, y: hs.nam, g: hs.gio ?? null, s: hs.gioi_tinh ?? null, n: hs.noi_sinh ?? null } : null;
  const maCua = moDun ?? (duongDan.includes("battu") ? "battu" : duongDan.includes("thanso") ? "thanso" : "tuvi");
  useEffect(() => {
    // EN-ALL mục 6.1: bản Anh chưa có Sao / cổng thanh toán quốc tế — báo cáo miễn phí, không hỏi giá.
    if (en) return;
    let huy = false;
    // SAO-V: công tắc thu Sao có thể bật riêng từng mảng → hỏi đúng mảng đang xem.
    fetch(`/api/luan-giai/phi?mo_dun=${encodeURIComponent(maCua)}`).then((r) => r.json()).then((d) => { if (!huy) setPhi(d); }).catch(() => { /* coi như miễn phí */ });
    return () => { huy = true; };
  }, [maCua, en]);
  // Chỉ nhận phản hồi của lượt gọi mới nhất — đổi đầu vào (vd cách tính Đường đời) khi một lượt cũ còn bay thì lượt cũ
  // về muộn không được ghi đè báo cáo mới, đồng thời huỷ lượt fetch cũ bằng AbortController.
  const luot = useRef(0);
  const bcRef = useRef<BaoCao | null>(null);
  bcRef.current = bc;
  // Gắn đúng `laSo` đã sinh ra `bc` hiện tại — tránh cửa sổ lệch khi `laSo` vừa đổi mà `tai()` mới chưa về.
  const bcLaSoRef = useRef<{ bc: BaoCao | null; laSo: unknown }>({ bc: null, laSo: null });
  const taiAcRef = useRef<AbortController | null>(null);
  const tai = async (moKhoa = false, tuDong = false, xemTruocTuDong = false) => {
    const so = ++luot.current;
    taiAcRef.current?.abort();
    const ac = new AbortController();
    taiAcRef.current = ac;
    const laSoGui = laSo;
    setDang(true); setLoi(null);
    if (moKhoa) {
      const saoThay = bcRef.current?.phi?.sao;
      if (saoThay) datGiaTriMeta(saoThay * 1000);   // CRO-1: AddToCart mang giá trị ≈ VND (Meta), PostHog không nhận số tiền
      ghi("unlock_clicked", { mo_dun: moDun ?? (duongDan.includes("battu") ? "battu" : "tuvi"), kind: tuDong ? "tu_dong" : "bam" });
      ghiChoMo(duongDan, nguoi);   // đi đăng nhập / nạp rồi quay lại → tự mở đúng báo cáo này
    }
    try {
      // UD-1: gửi kèm giá người dùng đang thấy — ưu đãi hết giữa chừng thì máy chủ không trừ theo giá cao hơn.
      const giaThay = bcRef.current?.phi?.sao;
      const d = await postJson<BaoCao>(duongDan, than ?? { la_so: laSoGui }, moKhoa ? { "x-mo-khoa": "1", ...(tuDong ? {} : { [MO_BAM]: "1" }), ...(giaThay ? { "x-gia-thay": String(giaThay) } : {}) } : {}, ac.signal);
      if (so !== luot.current) return;
      bcLaSoRef.current = { bc: d, laSo: laSoGui };
      setBc(d);
      if (moKhoa || !d.so_khoa) xoaChoMo();
      if (moKhoa && d.phi.ly_do === "da_tru_sao") ghi("unlock_succeeded", { mo_dun: d.mo_dun, so_sao: d.phi.sao });
      else if (moKhoa && d.phi.ly_do === "li_xi") ghi("unlock_succeeded", { mo_dun: d.mo_dun, so_sao: 0, kind: "li_xi" });
      // Bản xem trước tự tải (bản đồ con số) đo riêng, không làm phồng tỉ lệ paywall của các mảng bấm mới mở.
      else if (d.so_khoa) ghi("paywall_viewed", { mo_dun: d.mo_dun, kind: xemTruocTuDong ? "luan_giai_tu_dong" : "luan_giai_toan_bo" });
    } catch (e) {
      if (so !== luot.current || ac.signal.aborted) return;
      // Hộp thoại Sao đã nói thiếu bao nhiêu và lối nạp — không lặp lại bằng dòng đỏ dưới nút.
      if (e instanceof LoiSaoDaHoi) return;
      const m = e instanceof Error ? e.message : "";
      setLoi(m && !en ? m : cg("lg.loi"));
      // Giá vừa đổi (ưu đãi kết thúc) → tải lại bản xem trước để thanh mở khoá hiện đúng giá mới; giữ lời báo.
      if (moKhoa && m.startsWith("Ưu đãi vừa kết thúc")) {
        const moi = await postJson<BaoCao>(duongDan, than ?? { la_so: laSoGui }, {}, ac.signal).catch(() => null);
        if (moi && so === luot.current) { bcLaSoRef.current = { bc: moi, laSo: laSoGui }; setBc(moi); }
      }
    }
    finally { if (so === luot.current) setDang(false); }
  };
  // CTA-1: báo trạng thái báo cáo cho nút Sao ở khối "Đọc tiếp" cuối trang — nút đó gọi đúng hàm mở của báo cáo này.
  const taiRef = useRef(tai);
  taiRef.current = tai;
  const tom = useMemo(() => (bc ? tomTuBaoCao(bc) : null), [bc]);
  const hoiVienBan = phi?.hoi_vien ?? null;
  useEffect(() => dangKyCuaLuanGiai({
    moDun: maCua, daTai: Boolean(bc), soKhoa: bc?.so_khoa ?? 0, tongChuong: bc?.chuong.length ?? 0, tom, hoiVien: hoiVienBan,
    mo: () => void taiRef.current(true), doc: () => void taiRef.current(),
  }), [maCua, bc, tom, hoiVienBan]);

  // Quay lại sau khi đăng nhập / nạp Sao → tự mở đúng báo cáo đang xem dở (cùng lá số, trong 30 phút). Một lần.
  const daTuMo = useRef(false);
  useEffect(() => {
    if (laSo && nguoi && !daTuMo.current && dangChoMo(duongDan, nguoi)) { daTuMo.current = true; void tai(true, true); }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy một lần khi lá số sẵn sàng
  }, [Boolean(laSo && nguoi)]);

  // Bản đồ con số: chương Tổng quan hiện ngay (điểm chuyển từ tổng quan sang chiều sâu). Đổi người / cách tính → tải lại.
  // Chạy SAU hiệu ứng tự mở ở trên: lượt đầu đang tự mở khoá (quay về từ đăng nhập / nạp Sao) thì không tải bản xem trước.
  const khoaTuMo = tuMo ? JSON.stringify(than ?? laSo) : "";
  const lanDauTuMo = useRef(true);
  useEffect(() => {
    if (!khoaTuMo) return;
    const boQua = lanDauTuMo.current && daTuMo.current;
    lanDauTuMo.current = false;
    if (!boQua) void tai(false, false, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ theo khoá đầu vào
  }, [khoaTuMo]);

  // Bản lưu: bỏ khối phí/ví (không thuộc nội dung bài). Cùng đối tượng cho mỗi báo cáo → tự lưu đúng một lần.
  const banLuu = useMemo(() => (bc ? { ...bc, phi: undefined } : null), [bc]);

  // CD-C · tải thẻ khi mở: một lượt gọi cho cả bài (máy chủ kiểm quyền chương), nhớ theo báo cáo đang hiện — mở khoá
  // xong (báo cáo mới) thì gọi lại; lỗi thì lượt sau thử lại. Chỉ Tử vi / Bát tự có khối này.
  const coTaiThe = /\/api\/(tuvi|battu)\/luan-giai$/.test(duongDan);
  const theRef = useRef<{ bc: BaoCao | null; p: Promise<Record<string, CachDocT>> | null; ac?: AbortController }>({ bc: null, p: null });
  // Thẻ đã tải + danh sách chương khoá gắn ĐÚNG báo cáo đã xin — báo cáo đổi thì thẻ và trạng thái khoá cũ tự bỏ.
  const [theBai, setTheBai] = useState<{ bc: BaoCao | null; m: Record<string, CachDocT>; khoa: Set<string> } | null>(null);
  const [dangIn, setDangIn] = useState(false);
  useEffect(() => () => {
    taiAcRef.current?.abort();
    theRef.current.ac?.abort();
  }, []);
  const taiTatCaThe = useCallback((): Promise<Record<string, CachDocT>> => {
    const hien = bcRef.current;
    if (theRef.current.bc === hien && theRef.current.p) return theRef.current.p;
    theRef.current.ac?.abort();
    const ac = new AbortController();
    const laSoDung = bcLaSoRef.current.bc === hien ? bcLaSoRef.current.laSo : laSo;
    let khoaMoi = new Set<string>();
    const p = postJson<{ chuong?: { ma: string; cach_doc: CachDocT }[]; khoa?: string[] }>(`${duongDan}/cach-doc`, { la_so: laSoDung }, {}, ac.signal)
      .then((d) => {
        khoaMoi = new Set(d.khoa ?? []);
        return Object.fromEntries((d.chuong ?? []).map((c) => [c.ma, c.cach_doc]));
      });
    theRef.current = { bc: hien, p, ac };
    p.then(
      (m) => { if (theRef.current.p === p) setTheBai({ bc: hien, m, khoa: khoaMoi }); },
      () => { if (theRef.current.p === p) theRef.current.p = null; },
    );
    return p;
  }, [duongDan, laSo]);
  const taiMotChuong = useCallback(async (ma: string) => (await taiTatCaThe())[ma] ?? null, [taiTatCaThe]);
  const ctxThe = useMemo(() => (coTaiThe ? {
    tai: taiMotChuong,
    the: theBai && theBai.bc === bc ? theBai.m : null,
    khoa: (ma: string) => Boolean(theBai && theBai.bc === bc && theBai.khoa.has(ma)),
  } : null), [coTaiThe, taiMotChuong, theBai, bc]);
  // In / lưu PDF: thẻ "Các cách đọc khác" chỉ tải khi mở → tải đủ trước rồi mới in (lỗi thì vẫn in phần đã có).
  const inBai = useCallback(async () => {
    if (dangIn) return;
    setDangIn(true);
    try {
      if (coTaiThe) {
        await taiTatCaThe().catch(() => null);
        await new Promise((r) => setTimeout(r, 60));   // chờ React vẽ thẻ vừa về
      }
      window.print();
    } finally {
      setDangIn(false);
    }
  }, [coTaiThe, dangIn, taiTatCaThe]);
  // Bản lưu cần thẻ đầy đủ (bài lưu không có lá số để tải lại): lỗi mạng thử thêm một lần; vẫn lỗi hoặc qua 0 giờ VN
  // máy chủ trả thiếu chương mở (`conThieuThe`) → vẫn lưu bài + gộp phần có, đồng thời bật `thieu` để báo người dùng.
  const chuanBiLuu = useCallback(async () => {
    if (!banLuu) return { noiDung: banLuu };
    let the: Record<string, CachDocT> | null = null;
    for (let lan = 0; lan < 2 && !the; lan++) the = await taiTatCaThe().catch(() => null);
    const thieu = conThieuThe(banLuu, the);
    return the
      ? { noiDung: gopTheVaoBai(banLuu, the), ...(thieu ? { thieu: true } : {}) }
      : { noiDung: banLuu, thieu: true };
  }, [banLuu, taiTatCaThe]);

  if (!bc) {
    return (
      <div className="glass flex flex-col items-start gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <BookOpenText className="size-7 shrink-0 text-gold" aria-hidden />
        <div className="flex-1">
          <p className="font-serif text-xl">{cg("lg.tieu_de", { ten })}</p>
          <p className="text-sm text-fg-muted" data-testid="gia-luan-giai">
            {cg("lg.mo_ta")}{" "}
            {phi?.thu ? <>các chương đầu miễn phí, toàn bộ <b className="text-gold">{phi.gia} Sao</b> <span className="whitespace-nowrap text-fg-faint">(≈ {giaVnd(phi.gia)})</span>{phi.uu_dai && <> <s className="text-fg-faint">{phi.uu_dai.gia_goc} Sao</s> <span className="text-gold/90">({loiTietKiem(phi.uu_dai).toLowerCase()})</span></>}, mở một lần đọc lại mãi</> : cg("lg.mien_phi")}{cg("lg.khong_luu")}
          </p>
          {!en && phi?.thu && phi.uu_dai && <span className="mt-2 block"><DemNguoc hetLuc={phi.uu_dai.het_luc} /></span>}
          {/* Trục 1 (báo cáo UX mục 9): đang miễn phí thì nói trước, trung tính, Sao là gì + giá dự kiến (lấy từ API phí,
              không ghi cứng). Không đếm ngược, không doạ. */}
          {!en && phi && !phi.thu && phi.gia > 0 && (
            <p className="mt-1.5 text-xs leading-relaxed text-fg-faint" data-testid="gia-du-kien">
              Sao là điểm dùng trong ứng dụng để mở các bài đọc sâu, không đổi ra tiền. Sau giai đoạn ra mắt, chương đầu vẫn
              miễn phí, mở cả bài dự kiến {phi.gia} Sao.{" "}
              <Link href="/dieu-khoan#sao" className="whitespace-nowrap text-fg-muted underline underline-offset-4 hover:text-fg">Sao là gì?</Link>
            </p>
          )}
        </div>
        <Button onClick={() => void tai()} disabled={dang}><Sparkles aria-hidden /> {dang ? cg("lg.dang_soan") : phi?.thu ? "Đọc miễn phí các chương đầu" : cg("lg.nut_xem")}</Button>
        {dang && <div className="w-full"><KhungTai dong={3} nhan={cg("lg.dang_soan")} /></div>}
        {loi && (
          <div className="w-full space-y-2">
            <BaoLoi loi={loi} thuLai={() => void tai()} />
            {phi?.thu && (
              <p className="text-sm"><Link href="/tai-khoan" className="text-gold underline">Đăng nhập · nhận thêm Sao ở trang Tài khoản</Link></p>
            )}
          </div>
        )}
      </div>
    );
  }
  const mangQua = mangLuanGiai(bc.mo_dun) ?? mangLuanGiai(maCua);
  // EN-ALL mục 6.1: bản Anh chưa có tài khoản / Sao → không tặng chương, không lưu bài vào tài khoản.
  const tang = !en && DA_MO_BANG_SAO.has(bc.phi?.ly_do) && mangQua ? <TangChuong moDun={mangQua} /> : null;
  const chuongQua = bc.phi?.chuong_tang ? bc.phi.chuong_tang_ma : undefined;
  if (laBaoCaoDoiSong(bc)) {
    const coAi = bc.chuong.some((c) => !c.khoa && c.van_ai);
    // KC-1: một khuôn cho mọi mảng — Tử vi, Bát tự, Bản đồ con số cùng component; chỉ Tử vi lưu bài (LG-ĐS).
    const tenLuu = { tuvi: "Luận giải Tử vi", battu: "Luận giải Bát tự", thanso: "Bản đồ con số" }[bc.mo_dun] ?? "Luận giải";
    const ud = (bc as unknown as BaoCao).phi?.uu_dai;
    return (<TenHienProvider ten={[bc.ten_hien]}><TaiCachDoc.Provider value={ctxThe}>
      {dau?.(bc)}
      {/* CRO-1: không có đợt ưu đãi thì vẫn có lối mở sớm — thanh nhỏ dính đáy màn hình sau khi đọc qua đầu bài
          (trước đây nút mua chỉ hiện ở cuối, ~màn thứ 11 trên điện thoại). */}
      {!en && (bc.so_khoa ?? 0) > 0 && ((bc as unknown as BaoCao).phi?.li_xi ?? 0) > 0 && (
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-gold/40 bg-gold/[0.06] p-4 sm:flex-row sm:items-center" data-testid="dung-li-xi">
          <Gift className="size-6 shrink-0 text-gold" aria-hidden />
          <p className="flex-1 text-sm text-fg">
            Bạn có <b>{(bc as unknown as BaoCao).phi!.li_xi} bao lì xì Tết {(bc as unknown as BaoCao).phi!.li_xi_nam}</b>. Mở trọn báo cáo này bằng một bao, không tốn Sao.
            <span className="block text-xs text-fg-muted">Một bao dùng cho một người: người có ngày sinh đang xem. Mở rồi thì đọc lại cả năm không mất thêm.</span>
          </p>
          <Button onClick={() => { ghi("gift_used", { mo_dun: bc.mo_dun }); void tai(true); }} disabled={dang} data-testid="nut-dung-li-xi">
            <Gift aria-hidden /> Mở bằng bao lì xì
          </Button>
        </div>
      )}
      {!en && (bc.so_khoa ?? 0) > 0 && !ud && !((bc as unknown as BaoCao).phi?.li_xi) && (bc as unknown as BaoCao).phi && (
        <ThanhMoDay sao={(bc as unknown as BaoCao).phi!.sao} khoa={bc.so_khoa ?? 0} dang={dang}
          moKhoa={() => { ghi("sao_cta_clicked", { tu: "thanh_day", mo_dun: bc.mo_dun, so_chuong: bc.so_khoa }); void tai(true); }} />
      )}
      {/* UD-3: ưu đãi là thẻ nổi trượt xuống khi người đọc tới chỗ khoá (mốc `MocUuDai`), không chen vào bài. */}
      {!en && (bc.so_khoa ?? 0) > 0 && ud && (
        <UuDaiTroi u={ud} khoa={bc.so_khoa ?? 0} dang={dang} lamMoi={() => void tai()}
          moKhoa={(nguon) => { ghi("sao_cta_clicked", { tu: `ud_${nguon}`, mo_dun: bc.mo_dun, so_chuong: bc.so_khoa }); void tai(true); }} />
      )}
      <BaoCaoDoiSongView bc={bc} ten={ten} goc={goc} khaiHoanCanh chuong1Truoc={bc.mo_dun === "tuvi" || bc.mo_dun === "battu"} nhan={en ? cbc("nhan_mac_dinh") : bc.mo_dun === "thanso" ? "Bản đồ con số" : bc.mo_dun === "chan_dung" ? "Chân dung tổng hợp" : "Luận giải toàn bộ"} chuongQua={chuongQua}
        hanhDong={<>
          {coAi && (
            <Button variant="ghost" size="sm" aria-pressed={goc} onClick={() => setGoc((v) => !v)}>
              {goc ? cg("lg.xem_dien_dat") : cg("lg.xem_goc")}
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => void inBai()} disabled={dangIn}>
            <Printer aria-hidden /> {dangIn ? cg("lg.dang_chuan_bi_in") : cg("lg.in")}
          </Button>
        </>}
        moKhoaNgay={(nguon) => (!en && bc.so_khoa && (bc as unknown as BaoCao).phi?.uu_dai ? <MocUuDai nguon={nguon} /> : null)}
        phanKhoa={bc.so_khoa ? <PhanKhoa en={en} hoiVien={phi?.hoi_vien} bc={bc as unknown as BaoCao} dang={dang} loi={loi} moKhoa={() => void tai(true)} lamMoi={() => void tai()} /> : null}
        chanTrang={!en && !bc.so_khoa && banLuu ? (
          <div className="mt-6">
            <LuuBaiLuan moDun={bc.mo_dun} tieuDe={`${tenLuu} — ${hs?.ho_ten ?? "hồ sơ của bạn"}`} noiDung={banLuu}
              chuanBi={coTaiThe ? chuanBiLuu : undefined} dangNhap={bc.phi?.dang_nhap} />
            {tang}
          </div>
        ) : tang}
      />
    </TaiCachDoc.Provider></TenHienProvider>);
  }
  return (
    <article className="glass rounded-2xl p-5 sm:p-8 print:bg-white print:text-black" data-testid="luan-giai-toan-bo">
      {!en && (bc.so_khoa ?? 0) > 0 && bc.phi && !bc.phi.uu_dai && (
        <ThanhMoDay sao={bc.phi.sao} khoa={bc.so_khoa ?? 0} dang={dang}
          moKhoa={() => { ghi("sao_cta_clicked", { tu: "thanh_day", mo_dun: bc.mo_dun, so_chuong: bc.so_khoa }); void tai(true); }} />
      )}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{en ? D("Full reading") : "Luận giải toàn bộ"}</p>
          {bc.dien_dat && bc.dien_dat !== "mau" && (
            <p className="mt-1 text-xs text-fg-faint" data-testid="dien-dat-ai">
              {en
                ? D("Automatically phrased from computed data · each chapter is checked so no extra stars, palaces, numbers, or verdicts are added.")
                : <>Diễn đạt tự động từ dữ liệu đã tính · mỗi chương đã kiểm: không thêm sao, cung, con số hay lời phán ngoài dữ liệu{bc.dien_dat === "tron" && " (chương nào không đạt kiểm tra giữ bản gốc)"}.</>}
            </p>
          )}
          <h2 className="mt-1 text-3xl">{en ? D("{0} reading", ten) : `Luận giải ${ten}`}</h2>
        </div>
        <div className="-ml-3 flex w-full flex-wrap gap-1 sm:ml-0 sm:w-auto sm:justify-end sm:gap-2 print:hidden">
          {bc.chuong.some((c) => !c.khoa && c.van_ai) && (
            <Button variant="ghost" size="sm" aria-pressed={goc} onClick={() => setGoc((v) => !v)}>
              {goc ? cg("lg.xem_dien_dat") : cg("lg.xem_goc")}
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => window.print()}><Printer aria-hidden /> {cg("lg.in")}</Button>
        </div>
      </header>
      <nav aria-label={en ? D("Contents") : "Mục lục"} className="mt-4 print:hidden">
        <ol className="flex flex-wrap gap-2 text-sm">
          {bc.chuong.map((c, i) => (
            <li key={c.ma}><a href={c.khoa ? "#lg-khoa" : `#lg-${c.ma}`} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-fg-muted hover:border-gold/60 hover:text-fg">
              {c.khoa && <LockKeyhole className="size-3 text-gold" aria-label={en ? D("locked") : "đang khoá"} />}{i + 1}. {c.tieu_de}</a></li>
          ))}
        </ol>
      </nav>
      <div className="mt-6 space-y-8">
        {bc.chuong.map((c0, i) => { if (c0.khoa) return null;
          // RS-5 PR 3: chương mang mã thuật ngữ → mở rộng theo từ điển của bài (`thuat_ngu_bai`).
          const c = { ...c0, thuat_ngu: moRongThuatNgu(c0.thuat_ngu, (bc as { thuat_ngu_bai?: Record<string, ThuatNgu> }).thuat_ngu_bai) };
          return (
          <section key={c.ma} id={`lg-${c.ma}`} className="neo-chuong">
            <h3 className="font-serif text-2xl"><span className="text-gold">{i + 1}.</span> {c.tieu_de}</h3>
            {c.ma === chuongQua && <ChuQua />}
            <div className="prose-vn mt-3 space-y-3 text-[0.97rem] leading-relaxed text-fg-muted">
              {c.van_ai && !goc
                ? doanCoThuatNgu(c.van_ai.replace(/\n\s*\n/g, "\n\n"), c.thuat_ngu)
                : doanCoThuatNgu(c.doan.join("\n\n"), c.thuat_ngu,
                  (d) => (/^(Câu hỏi để tự soi|Question to reflect on|A question to reflect on|Ask yourself|Self-reflection)/i.test(d) ? "rounded-xl bg-moon/10 px-4 py-2 text-moon" : ""))}
            </div>
            <div className="mt-3 print:hidden"><KhungGiaiNghia ds={c.thuat_ngu} /></div>
          </section>
        ); })}
      </div>
      {bc.so_khoa ? <PhanKhoa en={en} hoiVien={phi?.hoi_vien} bc={bc} dang={dang} loi={loi} moKhoa={() => void tai(true)} lamMoi={() => void tai()} /> : null}
      <p className="mt-8 border-t border-line pt-4 text-sm text-fg-faint">{bc.ket}</p>
      {tang}
    </article>
  );
}

/** Phần chương bị khoá: tiến độ đọc, mỗi chương một thẻ (điểm nhấn đã tính + câu hỏi mở), nút mở dính đáy màn hình. */
function PhanKhoa({ bc, dang, loi, moKhoa, lamMoi, hoiVien, en = false }: { en?: boolean; hoiVien?: HoiVienBan; bc: BaoCao; dang: boolean; loi: string | null; moKhoa: () => void;
  /** UD-1: đồng hồ ưu đãi về 0 → tải lại bản xem trước để giá về giá thường. */ lamMoi: () => void }) {
  const d = useDuong();
  const khoa = bc.chuong.filter((c): c is ChuongKhoa => c.khoa === true);
  const daDoc = bc.chuong.length - khoa.length;
  const phut = khoa.reduce((t, c) => t + c.moi_xem.phut_doc, 0);
  const soCau = khoa.reduce((t, c) => t + (c.moi_xem.cau_tra_loi?.length ?? 0), 0);
  const { sao, so_du, dang_nhap, thuong_chao_mung, uu_dai: ud } = bc.phi;
  const muc = useMucSao();
  // Cửa Sao v2: giá trị trước ("Đọc tiếp N chương"), rồi lối rẻ nhất — gồm lối miễn phí (quà + mời bạn) khi đủ.
  const goiY = goiYThanhKhoa({ sao, dangNhap: Boolean(dang_nhap), soDu: so_du, thuongChaoMung: thuong_chao_mung, moiBan: muc?.moi_ban ?? 0 });
  return (
    <section aria-labelledby="lg-khoa" className="mt-10 print:hidden" data-testid="lg-phan-khoa">
      <div className="flex items-center gap-3 text-sm text-fg-muted">
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
          <span className="block h-full rounded-full bg-gold" style={{ width: `${(daDoc / bc.chuong.length) * 100}%` }} />
        </span>
        <span>{en ? D("Read {0}/{1} chapters", daDoc, bc.chuong.length) : `Đã đọc ${daDoc}/${bc.chuong.length} chương`}</span>
      </div>
      <h3 id="lg-khoa" className="mt-5 font-serif text-2xl">
        {en ? D("{0} more {1} written for your chart", khoa.length, khoa.length === 1 ? D("chapter") : D("chapters")) : `Còn ${khoa.length} chương viết riêng cho lá số của bạn`}
      </h3>
      <p className="mt-1 text-sm text-fg-muted" data-testid="lg-khoa-dan">
        {en
          ? (soCau > 0 ? D("About {0} min read · direct answers to {1} common questions with practical guidance per area.", phut, soCau) : D("About {0} min read · each chapter stays grounded in your computed data with a self-reflection prompt.", phut))
          : <>Khoảng {phut} phút đọc · {soCau > 0 ? `trả lời thẳng ${soCau} câu bạn hay hỏi, kèm hướng hoá giải từng mảng` : "mỗi chương bám đúng dữ liệu đã tính, có câu hỏi để bạn tự soi"}.</>}
      </p>
      <ol className="mt-5 space-y-3">
        {khoa.map((c) => (
          <li key={c.ma} id={`lg-${c.ma}`} className="neo-chuong relative overflow-hidden rounded-2xl border border-line/70 p-4 sm:p-5" data-testid="lg-chuong-khoa">
            <div className="flex items-center gap-2 text-xs text-fg-faint">
              <LockKeyhole className="size-3.5 text-gold" aria-hidden /> {en ? D("Chapter {0}", bc.chuong.indexOf(c) + 1) : `Chương ${bc.chuong.indexOf(c) + 1}`}
              <span className="ml-auto inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />~{c.moi_xem.phut_doc} {en ? D("min") : "phút"}</span>
            </div>
            <p className="mt-1 font-serif text-xl">{c.tieu_de}</p>
            {c.moi_xem.diem_nhan && <p className="mt-2 text-sm text-gold/90">{c.moi_xem.diem_nhan}</p>}
            <p className="mt-2 text-[0.95rem] italic text-fg">{c.moi_xem.cau_hoi}</p>
            {c.moi_xem.cau_tra_loi && c.moi_xem.cau_tra_loi.length > 0 && (
              <div className="mt-3" data-testid="lg-khoa-cau">
                <p className="text-xs font-semibold uppercase tracking-wider text-fg-faint">{en ? D("This chapter answers") : "Chương này trả lời"}</p>
                <ul className="mt-1.5 grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-fg-muted sm:grid-cols-2">
                  {c.moi_xem.cau_tra_loi.map((q) => (
                    <li key={q.ma}>
                      {/* Bấm một câu = mở đúng luồng "Mở toàn bộ" (SAO-2); đo câu nào khiến người đọc muốn mở (chỉ mã câu). */}
                      <button type="button" disabled={dang} data-testid="lg-khoa-cau-nut" data-ma={q.ma}
                        onClick={() => { ghi("sao_cta_clicked", { tu: "cau_khoa", mo_dun: bc.mo_dun, chuong: c.ma, cau: q.ma }); moKhoa(); }}
                        className="flex min-h-9 w-full items-start gap-2 rounded-lg text-left underline-offset-4 hover:text-fg hover:underline">
                        <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-gold/70" /><span>{q.cau}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {(c.moi_xem.so_nguoi ?? 0) > 0 && (
                  <p className="mt-1.5 text-xs text-fg-faint">
                    {en ? D("Includes profiles of {0} key people and tailored guidance for this area.", c.moi_xem.so_nguoi) : `Kèm chân dung ${c.moi_xem.so_nguoi} người liên quan và hướng hoá giải cho mảng này.`}
                  </p>
                )}
              </div>
            )}
            <div className="mt-3 space-y-2 blur-[3px] select-none" aria-hidden>
              <div className="h-2.5 w-11/12 rounded bg-fg-faint/20" /><div className="h-2.5 w-4/5 rounded bg-fg-faint/20" /><div className="h-2.5 w-2/3 rounded bg-fg-faint/15" />
            </div>
          </li>
        ))}
      </ol>
      {/* Dính đáy, nền ĐẶC (không để chữ bên dưới lộ qua). Điện thoại: tựa sát thanh tab dưới (h-16 + viền 1px) — khe hở
          giữa hai thanh từng lộ một dòng chữ đang cuộn bên dưới. */}
      <div className="sticky bottom-[calc(4rem+1px+env(safe-area-inset-bottom))] z-10 mt-6 lg:bottom-4">
        <div className="glass hop-sao rounded-2xl border border-gold/50 bg-surface px-3 py-2.5 sm:p-4" data-testid="lg-hop-mo" data-che-noi>
          {ud && (
            <div className="ud-hien mb-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-gold/20 pb-2 sm:mb-3 sm:pb-3" data-testid="lg-uu-dai">
              <span className="text-xs font-semibold uppercase tracking-wider text-cinnabar">{ud.ten}</span>
              <DemNguoc hetLuc={ud.het_luc} khiHet={lamMoi} />
              <ConSuat u={ud} className="min-w-40 flex-1 sm:max-w-56" />
            </div>
          )}
          {/* Điện thoại: một hàng (chữ trái, nút phải) — hộp dính đáy chỉ còn ~2 dòng, không che nửa bài. */}
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium leading-snug text-fg">
                {en ? D("Read {0} more {1}", khoa.length, khoa.length === 1 ? D("chapter") : D("chapters")) : <>Đọc tiếp {khoa.length} chương<span className="hidden sm:inline"> còn lại</span></>}{" "}
                {ud ? <span className="whitespace-nowrap">
                  <span className="font-semibold text-gold">{sao} {en ? D("Stars") : "Sao"}</span>{" "}
                  <s className="font-normal text-fg-faint" aria-label={en ? D("Regular price {0} Stars", ud.gia_goc) : `Giá thường ${ud.gia_goc} Sao`}>{ud.gia_goc} {en ? D("Stars") : "Sao"}</s>{" "}
                  <span className="ud-nhan inline-block rounded-full bg-cinnabar/15 px-1.5 py-0.5 text-xs font-semibold text-cinnabar">−{ud.giam_pt}%</span>
                </span> : <span className="whitespace-nowrap font-normal text-fg-muted">· {sao} {en ? D("Stars") : "Sao"}</span>}
                {!en && <>{" "}<span className="whitespace-nowrap text-xs font-normal text-fg-faint" data-testid="lg-gia-vnd">≈ {giaVnd(sao)}</span></>}
              </p>
              {!en && ud && <p className="mt-0.5 hidden text-xs text-gold/90 sm:block" data-testid="lg-tiet-kiem">{loiTietKiem(ud)}</p>}
              {!en && <p className="mt-0.5 flex items-start gap-1.5 text-xs leading-snug text-fg-muted sm:text-sm" data-testid="lg-goi-y">{!dang_nhap && <Gift className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />}{goiY}</p>}
            </div>
            <Button onClick={moKhoa} disabled={dang} data-testid="lg-mo-khoa" className="nut-sang shrink-0 px-4">
              <Sparkles aria-hidden /> {dang ? (en ? D("Unlocking…") : "Đang mở…") : en ? <>Unlock<span className="hidden sm:inline"> all · {sao} Stars</span></> : <>Mở<span className="hidden sm:inline"> toàn bộ · {sao} Sao</span></>}
            </Button>
          </div>
          {loi && <p role="alert" className="mt-2 text-sm text-cinnabar">{loi}</p>}
          {!en && <NeoHoiVien hv={hoiVien} sao={sao} moDun={bc.mo_dun} tu="hop_mo_khoa" className="mt-2 hidden sm:flex" />}
          {!en && (
            <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 border-t border-line/50 pt-1.5 text-[11px] leading-snug text-fg-faint sm:mt-3 sm:pt-2.5" data-testid="lg-tin-cay">
              <span className="inline-flex items-center gap-1"><ShieldCheck className="size-3.5 text-jade" aria-hidden />QR ngân hàng<span className="hidden sm:inline">, không lưu thẻ</span></span>
              <Link href={d("/dieu-khoan#sao")} className="hover:text-fg">Hoàn tiền 7 ngày<span className="hidden sm:inline"> nếu nạp nhầm, chưa dùng Sao</span></Link>
              <Link href={d("/lien-he")} className="underline underline-offset-4 hover:text-fg">Hỗ trợ</Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/** CRO-1 — thanh mở khoá dính đáy màn hình: hiện khi người đọc đã cuộn qua đầu bài hơn một màn hình, ẩn khi hộp mở khoá
 *  cuối báo cáo (`lg-hop-mo`) đã trong màn hình (không nói hai lần) và khi cuộn ngược lên đầu. Một dòng, không che bài:
 *  bản điện thoại nằm trên tab dưới. Nút là cùng hàm mở khoá của báo cáo. Không đếm ngược, không doạ. */
function ThanhMoDay({ sao, khoa, dang, moKhoa }: { sao: number; khoa: number; dang: boolean; moKhoa: () => void }) {
  const [hien, setHien] = useState(false);
  const moc = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let khung = 0;
    const xet = () => {
      khung = 0;
      const h = window.innerHeight;
      const dau = moc.current?.getBoundingClientRect();
      const hop = document.querySelector<HTMLElement>('[data-testid="lg-phan-khoa"]')?.getBoundingClientRect();
      const hopHien = hop ? hop.top < h : false;
      setHien(Boolean(dau && dau.top < -h) && !hopHien);
    };
    const len = () => { if (!khung) khung = requestAnimationFrame(xet); };
    xet();
    window.addEventListener("scroll", len, { passive: true });
    window.addEventListener("resize", len);
    return () => { window.removeEventListener("scroll", len); window.removeEventListener("resize", len); if (khung) cancelAnimationFrame(khung); };
  }, []);
  // Gắn vào body: cha có backdrop-filter (khung kính) làm `position: fixed` bám theo cha thay vì màn hình.
  const [goc, setGoc] = useState<HTMLElement | null>(null);
  useEffect(() => { setGoc(document.body); }, []);
  const thanh = (
      <div data-testid="lg-thanh-day" data-hien={hien ? "1" : "0"} aria-hidden={!hien}
        className={`fixed inset-x-0 bottom-[calc(4rem+1px+env(safe-area-inset-bottom))] z-20 flex justify-center transition-[transform,opacity] duration-300 motion-reduce:transition-none md:bottom-20 md:px-3 lg:bottom-4 print:hidden ${hien ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}>
        {/* Điện thoại: thanh tựa sát thanh tab dưới, trải hết bề ngang, nền đặc (khe hở cũ lộ chữ bên dưới). Từ md: thẻ nổi (dưới lg vẫn chừa thanh tab dưới). */}
        <div className="glass-chrome flex w-full max-w-xl items-center gap-3 rounded-none rounded-t-2xl border-x-0 border-b-0 border-jade/50 px-4 py-2.5 shadow-lg md:rounded-2xl md:border md:px-4">
          <p className="min-w-0 flex-1 text-xs leading-snug text-fg-muted sm:text-sm">
            <span className="font-medium text-fg">Đọc tiếp {khoa} chương</span> · <span className="text-gold">{sao} Sao</span>{" "}
            <span className="whitespace-nowrap text-fg-faint">(≈ {giaVnd(sao)})</span>
          </p>
          <Button size="sm" onClick={moKhoa} disabled={dang} tabIndex={hien ? 0 : -1} data-testid="lg-thanh-day-nut" className="nut-sang shrink-0">
            <Sparkles aria-hidden /> {dang ? "Đang mở…" : "Mở toàn bộ"}
          </Button>
        </div>
      </div>
  );
  return (
    <>
      <span ref={moc} aria-hidden className="block h-0" />
      {goc && createPortal(thanh, goc)}
    </>
  );
}
