"use client";
// BA-11 (2026-12-29, chủ dự án yêu cầu) — MỘT ô nơi sinh cho mọi form của trang: gõ là ra cả tỉnh Việt Nam lẫn thành phố nước ngoài, không phải
// chọn "trong nước / nước ngoài" trước, không còn danh sách 63 tỉnh thả xuống. Engine gợi ý (`/api/dia-ly/tim`, `vn`): hiểu tên quen ("sài gòn",
// "đà lạt", "vinh"), tên bằng chữ Hàn / Hán. Chạm vào ô khi chưa gõ → vài nơi hay chọn. Gõ trúng hẳn một nơi rồi rời ô → tự nhận nơi ấy.
// Trả MÃ: tỉnh → (mã tỉnh, ""); nước ngoài → ("nuoc_ngoai", "gn-5392171" | mã cũ "us-san_jose" | mã vùng IANA). Múi giờ, giờ mùa hè do engine
// tính. Chữ gõ chỉ đi trong thân POST tới máy chủ của mình, không ghi lại, không đo lường (chỉ mã nước khi chọn).
// Combobox theo mẫu WAI-ARIA 1.2: ↑ ↓ chọn, Enter lấy, Esc đóng; mỗi gợi ý cao ≥ 44px.
import { Check, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/input";
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import { cacVungIana, nhanUtc, vungMay } from "@/lib/mui-gio";
import { urlTheoNgonNgu } from "@/lib/ngon-ngu";
import { ghi } from "@/lib/do-luong";
import { maHien } from "@/components/khung/cau";
import { localeCua } from "@/lib/dinh-dang";
import { NUOC_NGOAI } from "@/lib/hoso";

/** Một nơi engine trả (`/v1/dia-ly/tim`, `/v1/dia-ly/noi/{mã}`). */
export interface NoiSinh {
  ma: string; ten: string; nuoc: string; phu: string; bang?: string | null; ten_nuoc_en?: string; vi_do: number | null; kinh_do: number | null; zone: string;
  utc_chuan?: number; canh_bao_mat_troi?: boolean; nam_ban_cau_kha_dung?: boolean;
  /** Tỉnh Việt Nam: mã tỉnh + phía nào của vĩ tuyến 17 (null = vắt ngang, form hỏi thêm khi sinh trước 1975). */ tinh?: boolean; vung?: "north" | "south" | null;
  /** Tên trùng hẳn chữ gõ. */ khop?: boolean;
  /** NS-VN: tên đã khớp khi khác tên tỉnh (huyện, thành phố trong tỉnh, "… (tỉnh cũ)") · gợi ý đoán khi gõ sai. */ qua?: string; doan?: boolean;
}

const laIana = (s: string) => s.includes("/");

/** "37,34°B 121,89°T" (bản Việt) · "37.34°N 121.89°W" (bản Anh). */
export function nhanToaDo(vi: number | null, kinh: number | null, en: boolean): string {
  if (vi == null || kinh == null) return "";
  const so = (x: number) => (en ? Math.abs(x).toFixed(2) : Math.abs(x).toFixed(2).replace(".", ","));
  const [b, n, d, t] = en ? ["N", "S", "E", "W"] : ["B", "N", "Đ", "T"];
  return `${so(vi)}°${vi >= 0 ? b : n} ${so(kinh)}°${kinh >= 0 ? d : t}`;
}

/** Tên nước theo tiếng của trang ở ba bản Hán / Hàn (engine chỉ có tên Việt và Anh); bang chỉ giữ khi khác tên nước và tên thành phố. */
function phuBan(n: NoiSinh): string {
  const ma = maHien();
  if (ma === "vi" || ma === "en" || !/^[A-Z]{2}$/.test(n.nuoc)) return n.phu;
  const nuoc = new Intl.DisplayNames([localeCua(ma)], { type: "region" }).of(n.nuoc) ?? n.phu;
  return [n.bang && n.bang !== n.ten && n.bang !== n.ten_nuoc_en ? n.bang : "", nuoc].filter(Boolean).join(", ");
}

export function dongPhu(n: NoiSinh, en: boolean): string {
  if (n.tinh) return n.phu;
  return [phuBan(n), nhanToaDo(n.vi_do, n.kinh_do, en), n.utc_chuan != null ? nhanUtc(n.utc_chuan) : ""].filter(Boolean).join(" · ");
}

export function ONoiSinh({ id, oId, nhan, tinh, ngoai, doi, onNoi, tenDau = "", lopNhan, lopO = "h-11" }: {
  id: string; /** id của ô nhập (nhãn trỏ tới). */ oId?: string; nhan?: string;
  /** Mã tỉnh, "nuoc_ngoai" hoặc "". */ tinh: string; /** Mã nơi nước ngoài. */ ngoai: string;
  doi: (tinh: string, ngoai: string) => void; onNoi?: (n: NoiSinh | null) => void;
  /** Tên hiện ngay khi mã đã có sẵn (chưa kịp hỏi engine). */ tenDau?: string; lopNhan?: string; lopO?: string;
}) {
  const { c: g, en } = useChuGiaoDien();
  const ds = useId();
  const [chu, setChu] = useState(tenDau);
  const [goiY, setGoiY] = useState<NoiSinh[]>([]);
  const [mo, setMo] = useState(false);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [chon, setChon] = useState(-1);
  const [noi, setNoi] = useState<NoiSinh | null>(null);
  const ma = tinh === NUOC_NGOAI ? ngoai : tinh;
  const [vungTay, setVungTay] = useState(laIana(ma));
  const o = useRef<HTMLInputElement>(null);
  const lanGo = useRef(0);
  /** Chữ mà danh sách gợi ý đang hiện thuộc về (gợi ý của chữ gõ trước không được dùng để tự nhận). */
  const qCua = useRef("");
  const coTieuDiem = useRef(false);
  const oNhap = oId ?? `${id}-noi-sinh`;

  // Mã đổi từ ngoài (hồ sơ đã lưu, xoá form) → lấy lại tên + dòng phụ; mã IANA thì hiện ô chọn múi giờ.
  useEffect(() => {
    if (!ma) { if (noi) { setNoi(null); setChu(""); } return; }
    if (laIana(ma)) { setVungTay(true); return; }
    if (noi?.ma === ma) return;
    let huy = false;
    fetch(urlTheoNgonNgu(`/api/dia-ly/noi/${encodeURIComponent(ma)}`))
      .then((r) => (r.ok ? (r.json() as Promise<NoiSinh>) : null))
      .then((n) => { if (!huy && n) { setNoi(n); setChu(n.ten); setVungTay(false); onNoi?.(n); } })
      .catch(() => { /* engine bận: ô vẫn giữ mã, lá số vẫn tính đúng */ });
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ma]);

  // Gõ → chờ 180 ms rồi hỏi engine (ô trống → nơi hay chọn); lượt gõ cũ trả về muộn thì bỏ.
  const q = chu.trim();
  const daChon = !!noi && q === noi.ten;
  useEffect(() => {
    if (!mo || daChon || q.length === 1) { setGoiY([]); return; }
    const lan = ++lanGo.current;
    const t = setTimeout(() => {
      setDang(true); setLoi(null);
      fetch(urlTheoNgonNgu("/api/dia-ly/tim"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q, vn: true, gh: 6 }) })
        .then(async (r) => { if (!r.ok) throw new Error(); return ((await r.json()) as { ket_qua: NoiSinh[] }).ket_qua ?? []; })
        .then((kq) => {
          if (lan !== lanGo.current) return;
          qCua.current = q;
          setGoiY(kq); setChon(q && kq.length ? 0 : -1);
          if (!coTieuDiem.current) tuNhan(kq);
        })
        .catch(() => { if (lan === lanGo.current && q) setLoi(g("ns.loi")); })
        .finally(() => { if (lan === lanGo.current) setDang(false); });
    }, q ? 180 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, mo, daChon, g]);

  function lay(n: NoiSinh) {
    setNoi(n); setChu(n.ten); setMo(false); setGoiY([]); setVungTay(false); setLoi(null);
    if (n.tinh) doi(n.ma, ""); else doi(NUOC_NGOAI, n.ma);
    onNoi?.(n);
    ghi("chart_interacted", { kind: "noi_sinh_chon", nuoc: n.nuoc.toLowerCase(), gn: n.ma.startsWith("gn-") ? 1 : 0 });
  }
  /** Rời ô mà chữ gõ trúng hẳn đúng một nơi → nhận luôn, khỏi bấm chọn. */
  function tuNhan(kq: NoiSinh[]) {
    const trung = kq.filter((x) => x.khop);
    if (trung.length === 1) lay(trung[0]!); else setMo(false);
  }
  function xoa() {
    setNoi(null); setChu(""); setVungTay(false); doi("", ""); onNoi?.(null);
    setMo(true); o.current?.focus();
  }

  function phim(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") { e.preventDefault(); setMo(true); setChon((i) => Math.min(goiY.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setChon((i) => Math.max(0, i - 1)); }
    else if (e.key === "Enter" && mo && goiY[chon]) { e.preventDefault(); lay(goiY[chon]!); }
    else if (e.key === "Escape") { setMo(false); }
  }

  const hienDs = mo && !daChon && (q.length >= 2 || (!q && goiY.length > 0));
  const idMuc = (i: number) => `${ds}-${i}`;
  return (
    <div className="space-y-1.5" data-testid={`${id}-noi-sinh`}>
      <Label htmlFor={oNhap} className={lopNhan}>{nhan ?? g("ns.nhan")}</Label>
      <div className="relative">
        <input id={oNhap} ref={o} type="text" role="combobox" inputMode="search" autoComplete="off" spellCheck={false}
          aria-autocomplete="list" aria-expanded={hienDs} aria-controls={ds} aria-activedescendant={hienDs && chon >= 0 ? idMuc(chon) : undefined}
          value={chu} placeholder={g("ns.goi_y")} maxLength={40} data-testid={`${id}-chon-noi`} data-ma={ma || undefined}
          onChange={(e) => { setChu(e.target.value); setMo(true); if (ma && e.target.value !== noi?.ten) { setNoi(null); doi("", ""); onNoi?.(null); } }}
          onFocus={(e) => { coTieuDiem.current = true; setMo(true); if (daChon) e.target.select(); }}
          onBlur={() => {
            coTieuDiem.current = false;
            // Gợi ý đang có là của ĐÚNG chữ đang gõ → nhận luôn. Chưa có (gõ nhanh rồi Tab trước khi kịp hỏi engine) → để ô mở: lượt hỏi
            // đang chờ sẽ tự nhận hoặc tự đóng khi về (đóng ngay thì lượt hỏi bị huỷ, ô còn chữ mà không có nơi nào được chọn).
            if (!daChon && q.length >= 2) { if (!dang && qCua.current === q) tuNhan(goiY); }
            else setTimeout(() => { if (!coTieuDiem.current) setMo(false); }, 150);
          }}
          onKeyDown={phim}
          className={`${lopO} flex w-full rounded-xl border border-line bg-bg/60 pl-3 pr-11 text-base text-fg placeholder:text-sm placeholder:text-fg-faint focus-visible:border-gold/60 focus-visible:outline-none`} />
        {chu && (
          <button type="button" onClick={xoa} aria-label={g("ns.xoa")} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-fg-faint hover:text-fg">
            <X className="size-4" aria-hidden />
          </button>
        )}
        {hienDs && (
          <div className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 min-w-[15rem] overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-card">
            {!q && <p className="px-3 pb-1 pt-2 text-xs text-fg-faint">{g("ns.hay_chon")}</p>}
            <ul id={ds} role="listbox" aria-label={g("ns.goi_y")} data-testid={`${id}-goi-y`} className={q ? undefined : "flex flex-wrap gap-1.5 px-2 pb-2"}>
              {goiY.map((n, i) => (
                <li key={n.ma} id={idMuc(i)} role="option" aria-selected={i === chon} data-ma={n.ma}
                  onMouseDown={(e) => { e.preventDefault(); lay(n); }} onMouseEnter={() => setChon(i)}
                  className={q ? `flex min-h-11 cursor-pointer flex-col justify-center rounded-lg px-3 py-1 ${i === chon ? "bg-surface-2" : ""}`
                    : `flex min-h-10 cursor-pointer items-center rounded-full border px-3 ${i === chon ? "border-gold bg-gold/10" : "border-line"}`}>
                  <span className="text-sm text-fg">{n.ten}</span>
                  {q && <span className="text-xs tabular-nums text-fg-muted">{n.tinh ? n.phu : phuBan(n)}</span>}
                </li>
              ))}
            </ul>
            {q && !dang && !goiY.length && !loi && <p className="px-3 py-2 text-sm text-fg-muted">{g("ns.khong_thay")}</p>}
            {q && dang && !goiY.length && <p className="px-3 py-2 text-sm text-fg-muted">{g("hs.dang_tai")}</p>}
            {loi && <p className="px-3 py-2 text-sm text-cinnabar">{loi}</p>}
            {q && !goiY.some((n) => n.khop) && (
              <button type="button" data-testid={`${id}-chon-mui-gio`} className="min-h-9 w-full border-t border-line/60 px-3 py-2 text-left text-xs text-gold underline"
                onMouseDown={(e) => { e.preventDefault(); setChu(""); setVungTay(true); setMo(false); o.current?.blur(); doi(NUOC_NGOAI, ""); onNoi?.(null); }}>{g("ns.chon_mui_gio")}</button>
            )}
          </div>
        )}
      </div>
      {daChon && (
        <p className="flex items-start gap-1 text-xs tabular-nums text-fg-muted" data-testid={`${id}-noi-da-chon`}>
          <Check className="mt-0.5 size-3.5 shrink-0 text-jade" aria-hidden />{dongPhu(noi!, en)}
        </p>
      )}
      {vungTay && (
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-vung-iana`}>{g("hs.mui_gio_noi_sinh")}</Label>
          <Select id={`${id}-vung-iana`} value={laIana(ma) ? ma : ""} onChange={(e) => { setNoi(null); setChu(""); doi(NUOC_NGOAI, e.target.value); onNoi?.(null); }}>
            <option value="">{g("hs.chon_mui_gio")}</option>
            {/* múi giờ của máy đang dùng lên đầu cho dễ chọn — KHÔNG tự điền: nơi sinh có thể khác nơi đang ở */}
            {vungMay() && <option value={vungMay()!}>{vungMay()!.replace(/_/g, " ")}{g("hs.may_ban")}</option>}
            {cacVungIana().filter((z) => z !== vungMay()).map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
          </Select>
        </div>
      )}
    </div>
  );
}
