"use client";
// HCS-1 — MỘT giao diện chia sẻ cho mọi thẻ và mọi trang (docs/HOP-CHIA-SE.md):
//  · `BangGui` — phần gửi: ảnh xem trước · chọn lời nhắn soạn sẵn · kênh gửi · ô link + Chép.
//  · `HopGui` — `BangGui` trong hộp trượt (Sheet).
//  · `NutRuBan` — nút mời chia sẻ chung.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Download, ImageUp, Loader2, MessageCircle, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { ChepTay, chepLink } from "@/components/chia-se/GuiLink";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_HOP_CHIA_SE, TEN_KENH, TEN_KENH_RIENG } from "@/lib/chu/hop-chia-se";
import { ghi } from "@/lib/do-luong";
import { appNhung, type AppNhung } from "@/lib/trinh-duyet-nhung";
import { ghepLoiNhan, laDienThoai, thuTuKenh, urlFacebook, urlLine, urlMessenger, urlThreads, urlWhatsApp, urlX, type Kenh, type ThiTruong } from "@/lib/kenh-chia-se";
import type { LoiNhan } from "@/lib/loi-nhan-chia-se";

export interface BangGuiProps {
  kind: string;
  url: string;
  tu?: string | null;
  anh?: string | null;
  anhDoc?: string | null;
  tenTep?: string;
  tieuDe: string;
  loiNhan: LoiNhan[];
  testIdLink?: string;
  testIdAnh?: string;
  onLuuAnh?: () => void;
  onGuiDau?: () => void;
  /** CS-BAN — thẻ vẽ tại máy: tệp ảnh có sẵn (không tải lại từ `anh`), ảnh xem trước khổ dọc, chú thích riêng. */
  tepAnh?: File | null;
  xemTruocDoc?: boolean;
  chuThichAnh?: string;
  children?: ReactNode;
}

const KHOA_NHAN: Partial<Record<Kenh, "cs.k_anh" | "cs.k_chep" | "cs.k_luu_anh" | "cs.k_khac">> = { anh: "cs.k_anh", chep: "cs.k_chep", luu_anh: "cs.k_luu_anh", khac: "cs.k_khac" };
/** Màu nhận diện của app (vòng tròn biểu tượng) — chữ trong vòng là chữ viết tắt, tên đầy đủ nằm cạnh. */
const MAU_APP: Partial<Record<Kenh, [string, string, string]>> = {      // [nền, chữ, chữ viết tắt] — style nội dòng: không thêm lớp vào CSS mọi trang
  kakao: ["#FEE500", "#191600", "K"], line: ["#06C755", "#fff", "L"], whatsapp: ["#25D366", "#fff", "W"],
  x: ["#000", "#fff", "X"], threads: ["#000", "#fff", "@"], wechat: ["#07C160", "#fff", "W"],
};

function BieuTuong({ k }: { k: Kenh }) {
  const vong = "flex size-8 shrink-0 items-center justify-center rounded-full";
  switch (k) {
    case "zalo": return <span className={`${vong} bg-[#0068FF] text-[0.62rem] font-bold tracking-tight text-white`} aria-hidden>Zalo</span>;
    case "messenger": return <span className={`${vong} bg-gradient-to-br from-[#0099FF] via-[#A033FF] to-[#FF5280] text-white`} aria-hidden><MessageCircle className="size-4" /></span>;
    case "facebook": return (
      <span className={`${vong} bg-white`} aria-hidden>
        <svg viewBox="0 0 24 24" className="size-8" fill="#1877F2"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" /></svg>
      </span>
    );
    case "anh": return <span className={`${vong} btn-primary-v2`} aria-hidden><ImageUp className="size-4" /></span>;
    case "chep": return <span className={`${vong} border border-jade/40 bg-jade/15 text-jade`} aria-hidden><Copy className="size-4" /></span>;
    case "luu_anh": return <span className={`${vong} border border-gold/45 bg-gold/15 text-gold`} aria-hidden><Download className="size-4" /></span>;
    case "khac": return <span className={`${vong} border border-moon/45 bg-moon/15 text-moon`} aria-hidden><Share2 className="size-4" /></span>;
    default: { const m = MAU_APP[k]; return <span className={`${vong} text-sm font-bold`} style={m && { background: m[0], color: m[1] }} aria-hidden>{m?.[2]}</span>; }
  }
}

function useTepAnh(src: string | null | undefined, ten: string): File | null {
  const [tep, setTep] = useState<File | null>(null);
  useEffect(() => {
    setTep(null);
    if (!src || typeof navigator === "undefined" || typeof navigator.canShare !== "function") return;
    const ctrl = new AbortController();
    fetch(src, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        if (!b) return;
        const f = new File([b], ten, { type: b.type || "image/png" });
        try { if (navigator.canShare({ files: [f] })) setTep(f); } catch { /* máy không gửi được tệp */ }
      })
      .catch(() => { /* bỏ: vẫn còn các kênh khác */ });
    return () => ctrl.abort();
  }, [src, ten]);
  return tep;
}

export function BangGui({ kind, url, tu, anh, anhDoc, tenTep = "hieu-ban-than.png", tieuDe, loiNhan, testIdLink = "link-chia-se",
  testIdAnh = "luu-anh-chia-se", onLuuAnh, onGuiDau, tepAnh, xemTruocDoc, chuThichAnh, children }: BangGuiProps) {
  const { ngonNgu, ban } = useNgonNgu();
  const thiTruong: ThiTruong = ban ? ban.ma : ngonNgu === "en" ? "en" : "vi";
  const c = taoChu(CHU_HOP_CHIA_SE, ban?.phu.cs, ngonNgu);

  const [chon, setChon] = useState(0);
  const [sua, setSua] = useState<string | null>(null);
  const [moLoi, setMoLoi] = useState(false);
  const [bao, setBao] = useState<string | null>(null);
  const [chepTay, setChepTay] = useState<string | null>(null);
  const [daChepLink, setDaChepLink] = useState(false);
  const [moiTruong, setMoiTruong] = useState<{ dienThoai: boolean; app: AppNhung; coShare: boolean }>({ dienThoai: false, app: null, coShare: false });
  const daDo = useRef(false);
  const daGui = useRef(false);
  const anhGui = anhDoc ?? anh ?? null;
  const tepTai = useTepAnh(tepAnh ? null : anhGui, tenTep);
  const tep = tepAnh && typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [tepAnh] }) ? tepAnh : tepTai;

  useEffect(() => {
    const ua = navigator.userAgent;
    setMoiTruong({ dienThoai: laDienThoai(ua), app: appNhung(ua), coShare: typeof navigator.share === "function" });
    if (!daDo.current) { daDo.current = true; ghi("share_sheet_opened", { kind, ma_moi: tu ?? undefined }); }
  }, [kind, tu]);

  const loi = loiNhan[Math.min(chon, loiNhan.length - 1)] ?? { ma: "chung", chu: "" };
  const chu = sua ?? loi.chu;
  // Kênh theo thị trường của trang (Zalo chỉ ở bản Việt; KakaoTalk, LINE, WhatsApp… ở bản tương ứng).
  const kenh = useMemo(() => thuTuKenh({ dienThoai: moiTruong.dienThoai, app: moiTruong.app, coGuiTep: Boolean(tep), coAnh: Boolean(anhGui), thiTruong }),
    [moiTruong, tep, anhGui, thiTruong]);
  const nhanKenh = (k: Kenh) => (KHOA_NHAN[k] ? c(KHOA_NHAN[k]!) : TEN_KENH_RIENG[thiTruong]?.[k] ?? TEN_KENH[k] ?? k);

  function baoTam(s: string) { setBao(s); window.setTimeout(() => setBao((x) => (x === s ? null : x)), 4000); }
  function doKenh(k: Kenh, ket: string) {
    if (!daGui.current) { daGui.current = true; onGuiDau?.(); }
    ghi("share_target", { kind, kenh: k, ket_qua: ket, bien_the: sua ? "sua" : loi.ma, ma_moi: tu ?? undefined });
  }

  async function chepChu(k: Kenh, thongBao: string) {
    const toanBo = ghepLoiNhan(chu, url);
    const kq = await chepLink(toanBo);
    if (kq === "da_chep") { setChepTay(null); baoTam(thongBao); } else setChepTay(toanBo);
    doKenh(k, kq);
  }

  async function chiaSeMay(k: Kenh, files?: File[]) {
    try {
      await navigator.share(files ? { files, title: tieuDe, text: ghepLoiNhan(chu, url) } : { title: tieuDe, text: chu, url });
      doKenh(k, "da_gui");
    } catch (e) {
      if ((e as { name?: string } | null)?.name === "AbortError") { doKenh(k, "huy"); return; }
      await chepChu(k, c("cs.loi_share_fallback"));
    }
  }

  async function bam(k: Kenh) {
    switch (k) {
      case "zalo":
        if (moiTruong.coShare) return chiaSeMay(k);
        return chepChu(k, c("cs.chep_zalo"));
      case "messenger":
        await chepLink(chu);
        doKenh(k, "mo_app");
        window.location.href = urlMessenger(url);
        return;
      case "facebook":
        doKenh(k, "mo_tab");
        window.open(urlFacebook(url), "_blank", "noopener,noreferrer,width=640,height=600");
        return;
      case "line": case "whatsapp": case "x": case "threads":
        doKenh(k, "mo_tab");
        window.open((k === "line" ? urlLine : k === "whatsapp" ? urlWhatsApp : k === "x" ? urlX : urlThreads)(chu, url), "_blank", "noopener,noreferrer");
        return;
      case "kakao": case "wechat":
        // Không có link chia sẻ công khai: điện thoại mở hộp chia sẻ của máy (app nằm sẵn trong đó), máy tính chép lời + link để dán.
        if (moiTruong.dienThoai && moiTruong.coShare) return chiaSeMay(k);
        return chepChu(k, c("cs.chep_dan"));
      case "anh":
        if (tep) return chiaSeMay(k, [tep]);
        return;
      case "chep":
        return chepChu(k, c("cs.da_chep_full"));
      case "khac":
        if (moiTruong.coShare) return chiaSeMay(k);
        return chepChu(k, c("cs.da_chep_full"));
      default:
        return;
    }
  }

  async function chepChiLink() {
    const kq = await chepLink(url);
    if (kq === "da_chep") { setChepTay(null); setDaChepLink(true); window.setTimeout(() => setDaChepLink(false), 2000); } else setChepTay(url);
    doKenh("chep", `link_${kq}`);
  }

  return (
    <div className="space-y-4" data-testid="bang-gui" data-kind={kind}>
      {anh && (
        <figure className="space-y-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh /og động, không qua bộ tối ưu ảnh */}
          <img src={anh} alt={xemTruocDoc ? c("cs.anh_may_alt") : c("cs.xem_truoc_alt")} width={xemTruocDoc ? 1080 : 1200} height={xemTruocDoc ? 1350 : 630} loading="eager"
            style={xemTruocDoc ? { aspectRatio: "1080 / 1350", maxWidth: "15rem" } : undefined}
            className={xemTruocDoc ? "mx-auto w-full rounded-xl border border-line bg-surface-2 object-cover"
              : "mx-auto aspect-[1200/630] w-full max-w-[22rem] rounded-xl border border-line bg-surface-2 object-cover sm:max-w-none"} data-testid="xem-truoc-chia-se" />
          <figcaption className="text-xs text-fg-faint">
            {chuThichAnh ?? c("cs.xem_truoc_cap")}
            {moiTruong.dienThoai && !tep ? c("cs.nhan_giu") : ""}
          </figcaption>
        </figure>
      )}

      {loiNhan.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="flex w-full items-center justify-between gap-2 text-sm font-medium text-fg">
            <span>{c("cs.loi_nhan_td")}</span>
            {sua === null && (
              <span className="flex gap-3 text-xs font-normal">
                {loiNhan.length > 1 && (
                  <button type="button" className="text-gold hover:underline" aria-expanded={moLoi} onClick={() => setMoLoi((x) => !x)} data-testid="doi-loi-nhan">
                    {moLoi ? c("cs.thu_gon") : c("cs.doi_loi", { so: String(loiNhan.length) })}
                  </button>
                )}
                <button type="button" className="text-gold hover:underline" onClick={() => { setSua(loi.chu); setMoLoi(false); }} data-testid="sua-loi-nhan">{c("cs.sua")}</button>
              </span>
            )}
          </legend>
          {sua !== null ? (
            <textarea value={sua} maxLength={280} rows={3} onChange={(e) => setSua(e.target.value)} aria-label={c("cs.o_loi_aria")}
              className="w-full rounded-xl border border-line bg-surface p-3 text-sm text-fg focus:border-gold focus:outline-none" data-testid="o-loi-nhan" />
          ) : (
            <div className="space-y-1.5" role="radiogroup" aria-label={c("cs.chon_loi_aria")}>
              {loiNhan.map((l, i) => (moLoi || chon === i) && (
                <label key={l.ma} className={`flex cursor-pointer gap-2 rounded-xl border px-3 py-2 text-sm transition-colors ${
                  chon === i ? "glass border-gold/60 text-fg" : "border-line text-fg-muted hover:border-gold/40"}`}>
                  <input type="radio" name={`loi-nhan-${kind}`} className="mt-1 accent-[rgb(var(--gold))]" checked={chon === i}
                    onChange={() => { setChon(i); setMoLoi(false); }} data-testid={`loi-nhan-${i}`} />
                  <span>{l.chu}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
      )}

      <div className="grid grid-cols-2 gap-2" data-testid="kenh-gui">
        {kenh.map((k) => k === "luu_anh" && anhGui ? (
          <a key={k} href={anhGui} download={tenTep} onClick={() => { doKenh(k, "tai"); onLuuAnh?.(); }} data-testid={testIdAnh}
            className="flex min-h-12 items-center gap-2.5 rounded-xl border border-line bg-surface-2/40 px-3 py-2 text-sm font-medium text-fg hover:border-gold/50">
            <BieuTuong k={k} /> {nhanKenh(k)}
          </a>
        ) : (
          <button key={k} type="button" onClick={() => void bam(k)} data-testid={`kenh-${k}`}
            className={`flex min-h-12 items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-sm font-medium text-fg hover:border-gold/50 ${
              k === kenh[0] ? "glass border-gold/55" : "border-line bg-surface-2/40"}`}>
            <BieuTuong k={k} /> {nhanKenh(k)}
          </button>
        ))}
      </div>
      {bao && <p role="status" className="flex items-center gap-1.5 text-sm text-jade" data-testid="bao-chia-se"><Check className="size-4" aria-hidden /> {bao}</p>}
      {chepTay && <ChepTay url={chepTay} />}

      <div className="flex gap-2">
        <Input readOnly value={url} aria-label={c("cs.link_aria")} onFocus={(e) => e.currentTarget.select()} className="text-sm" data-testid={testIdLink} />
        <Button variant="secondary" onClick={() => void chepChiLink()} className="shrink-0" data-testid="chep-link-chia-se">
          {daChepLink ? <Check aria-hidden /> : <Copy aria-hidden />}{daChepLink ? c("cs.da_chep") : c("cs.chep_link")}
        </Button>
      </div>
      {children}
    </div>
  );
}

export function HopGui({ mo, onMoChange, tieuDeHop, moTa, dang, loi, gui, children }: {
  mo: boolean; onMoChange: (mo: boolean) => void; tieuDeHop: string; moTa?: string; dang?: boolean; loi?: string | null;
  gui: BangGuiProps | null; children?: ReactNode;
}) {
  const { ngonNgu, ban } = useNgonNgu();
  const c = taoChu(CHU_HOP_CHIA_SE, ban?.phu.cs, ngonNgu);
  return (
    <Sheet open={mo} onOpenChange={onMoChange}>
      <SheetContent title={tieuDeHop} description={moTa} data-testid="hop-chia-se">
        {gui ? <BangGui {...gui}>{children}</BangGui> : loi ? (
          <p role="alert" className="text-sm text-cinnabar">{loi}</p>
        ) : (
          <p className="flex items-center gap-2 text-sm text-fg-muted" role="status">
            <Loader2 className={`size-4 ${dang ? "animate-spin" : ""}`} aria-hidden /> {c("cs.dang_chuan_bi")}
          </p>
        )}
      </SheetContent>
    </Sheet>
  );
}

// NutRuBan tách ra tệp riêng (ý 2 BLOG-EN: trang chỉ cần nút thì không tải cả hộp gửi) — giữ lối import cũ.
export { NutRuBan } from "@/components/chia-se/NutRuBan";
