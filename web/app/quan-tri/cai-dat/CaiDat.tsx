"use client";
// CMS-12 — cài đặt site: một ô tìm, nhóm gập sẵn làm mục lục, và MỘT nút Lưu cho mỗi nhóm (trước: mỗi con số một nút, 67 nút). Mỗi khoá vẫn lưu
// riêng ở máy chủ (nhật ký ghi cũ → mới từng khoá); khoá nào lỗi thì chỉ khoá đó báo lỗi, các khoá khác vẫn được lưu.
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { CaiDat as KieuCaiDat } from "@/lib/cau-hinh";
import { goiQT } from "@/lib/goi-quan-tri";
import { giaTriForm, giaTriGui, khacNhau, khopTim, neoNhom, type GiaTriForm } from "@/lib/cai-dat-qt";

/** thieu = migration chưa chạy mà khoá này cần (lib/migration-qt) — còn thiếu thì không cho bật. */
export interface DongCaiDat { c: KieuCaiDat; daLuu: boolean; hieuLuc: unknown; luc: string | null; thieu: string[] }
type Bao = { loi?: string; ok?: string };

const ngayGio = (s: string) =>
  new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(s));

function Muc({ d, v, dat, veMacDinh, bao, dang, duocSua }: {
  d: DongCaiDat; v: GiaTriForm; dat: (v: GiaTriForm) => void; veMacDinh: () => void; bao?: Bao; dang: boolean; duocSua: boolean;
}) {
  const { c } = d;
  const id = `cd-${c.khoa}`, doi = khacNhau(c, v, d.hieuLuc);
  return (
    <div className="space-y-2 border-b border-line/60 py-4 last:border-0">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="font-medium text-fg">{c.ten}</label>
        {doi ? <Badge tone="jade">Chưa lưu</Badge> : d.daLuu ? <Badge tone="gold">Đã chỉnh</Badge> : <Badge>Mặc định</Badge>}
        {d.thieu.length > 0 && <Badge tone="cinnabar" data-testid="can-migration">Cần migration {d.thieu.join(", ")}</Badge>}
      </div>
      <p className="text-sm text-fg-muted">{c.moTa}</p>
      <div className="flex flex-wrap items-center gap-2">
        {c.loai === "bat_tat" ? (
          <label className="inline-flex min-h-8 items-center gap-2 text-sm">
            <input id={id} type="checkbox" checked={v === true} disabled={!duocSua || (d.thieu.length > 0 && v !== true)}
              onChange={(e) => dat(e.target.checked)} className="size-5 accent-gold" />
            {v === true ? "Bật" : "Tắt"}
          </label>
        ) : (
          <Input id={id} value={String(v)} disabled={!duocSua} onChange={(e) => dat(e.target.value)}
            inputMode={c.loai === "so" ? "numeric" : undefined} className={c.loai === "so" ? "w-28" : "min-w-0 flex-1"}
            maxLength={c.loai === "chu" ? c.toiDa : 200} placeholder={c.loai === "duong_dan" ? "/tai-khoan" : undefined} />
        )}
        {duocSua && d.daLuu && <Button size="sm" variant="ghost" onClick={veMacDinh} disabled={dang}>Về mặc định</Button>}
        {c.loai === "so" && <span className="text-xs text-fg-faint">{String(v).trim() === "" ? `Để trống: bấm Lưu sẽ về mặc định ${c.macDinh}` : `Từ ${c.min} tới ${c.max}, mặc định ${c.macDinh}`}</span>}
      </div>
      <p className="text-xs text-fg-faint"><span className="font-mono">{c.khoa}</span>{d.luc && <> · sửa lần cuối {ngayGio(d.luc)}</>}</p>
      {bao?.loi && <p role="alert" className="text-sm text-cinnabar">{bao.loi}</p>}
      {bao?.ok && <p role="status" className="text-sm text-jade">{bao.ok}</p>}
    </div>
  );
}

export function CaiDat({ dong, duocSua }: { dong: DongCaiDat[]; duocSua: boolean }) {
  const router = useRouter();
  const [sua, setSua] = useState<Record<string, GiaTriForm>>({});
  const [bao, setBao] = useState<Record<string, Bao>>({});
  const [dang, setDang] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [chiDoi, setChiDoi] = useState(false);
  const [mo, setMo] = useState<Record<string, boolean>>({});
  const nhom = useMemo(() => [...new Set(dong.map((d) => d.c.nhom))], [dong]);
  // Link tới một nhóm (#nhom-…) hoặc một khoá (#cd-…) mở sẵn nhóm đó.
  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.slice(1));
    const n = dong.find((d) => h === neoNhom(d.c.nhom) || h === `cd-${d.c.khoa}`)?.c.nhom;
    if (n) { setMo((m) => ({ ...m, [n]: true })); setTimeout(() => document.getElementById(h)?.scrollIntoView(), 60); }
  }, [dong]);
  const gia = (d: DongCaiDat) => sua[d.c.khoa] ?? giaTriForm(d.c, d.hieuLuc);
  const hien = dong.filter((d) => khopTim(d.c, q) && (!chiDoi || d.daLuu || d.c.khoa in sua) || khacNhau(d.c, gia(d), d.hieuLuc));   // ô đang sửa dở luôn hiện, kể cả khi ô tìm không khớp
  const chuaLuu = dong.filter((d) => khacNhau(d.c, gia(d), d.hieuLuc)).length;
  useEffect(() => {
    if (!chuaLuu) return;
    const hoi = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", hoi);
    return () => window.removeEventListener("beforeunload", hoi);
  }, [chuaLuu]);

  async function luu(ds: DongCaiDat[], xoa = false) {
    setDang(ds[0]?.c.nhom ?? "");
    for (const d of ds) {
      const k = d.c.khoa, g = xoa ? { xoa: true as const } : giaTriGui(d.c, gia(d));
      if ("loi" in g) { setBao((b) => ({ ...b, [k]: { loi: g.loi } })); continue; }
      const ve = "xoa" in g;
      try {
        if (!ve || d.daLuu) await goiQT("/api/quan-tri/cai-dat", { khoa: k, ...g });   // chưa từng chỉnh thì đang là mặc định sẵn
        setBao((b) => ({ ...b, [k]: { ok: ve ? "Đã trả về mặc định." : "Đã lưu." } }));
        // Giữ giá trị vừa lưu cho tới khi trang đọc lại; về mặc định thì bỏ để hiện giá trị máy chủ trả.
        setSua((s) => { const m = { ...s }; if (ve) delete m[k]; return m; });
      } catch (e) { setBao((b) => ({ ...b, [k]: { loi: (e as Error).message } })); }
    }
    setDang(null);
    router.refresh();
  }

  return (
    <>
      {!duocSua && <p className="text-sm text-fg-muted">Chỉ chủ sở hữu được sửa cài đặt.</p>}
      <div className="space-y-3">
        <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm cài đặt: giá, thưởng mời, hội viên…" aria-label="Tìm cài đặt" data-testid="cai-dat-tim" />
        <label className="inline-flex min-h-8 items-center gap-2 text-sm"><input type="checkbox" checked={chiDoi} onChange={(e) => setChiDoi(e.target.checked)} className="size-4 accent-gold" />
          Chỉ mục đã chỉnh khác mặc định ({dong.filter((d) => d.daLuu).length})</label>
      </div>
      {!hien.length && <p className="text-sm text-fg-muted">Không có cài đặt nào khớp.</p>}
      {nhom.map((n) => {
        const ds = hien.filter((d) => d.c.nhom === n);
        if (!ds.length) return null;
        const doi = dong.filter((d) => d.c.nhom === n && khacNhau(d.c, gia(d), d.hieuLuc));
        const chinh = ds.filter((d) => d.daLuu).length, dangMo = mo[n] ?? Boolean(q.trim() || chiDoi || doi.length);
        return (
          <Card key={n} id={neoNhom(n)} className="scroll-mt-20 !py-3">
            <h2><button type="button" className="flex min-h-10 w-full flex-wrap items-center gap-x-3 gap-y-1 text-left text-lg" aria-expanded={dangMo} onClick={() => setMo((m) => ({ ...m, [n]: !dangMo }))}>
              <ChevronDown className={`size-4 shrink-0 text-fg-faint transition-transform ${dangMo ? "" : "-rotate-90"}`} aria-hidden />{n}
              <span className="text-sm text-fg-faint">{ds.length} mục{chinh ? `, ${chinh} đã chỉnh` : ""}</span></button></h2>
            {dangMo && ds.map((d) => <Muc key={d.c.khoa} d={d} v={gia(d)} bao={bao[d.c.khoa]} dang={dang !== null} duocSua={duocSua} veMacDinh={() => void luu([d], true)}
              dat={(v) => { setSua((s) => ({ ...s, [d.c.khoa]: v })); setBao((b) => ({ ...b, [d.c.khoa]: {} })); }} />)}
            {duocSua && doi.length > 0 && (
              <div className="sticky bottom-3 mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-gold/50 bg-bg p-3 shadow-lg" data-testid="cai-dat-luu">
                <Button size="sm" onClick={() => void luu(doi)} disabled={dang !== null}>{dang === n ? "Đang lưu…" : `Lưu ${doi.length} thay đổi`}</Button>
                <Button size="sm" variant="ghost" disabled={dang !== null} onClick={() => setSua((s) => Object.fromEntries(Object.entries(s).filter(([k]) => !doi.some((d) => d.c.khoa === k))))}>Bỏ thay đổi</Button>
                <span className="text-xs text-fg-muted">{doi.map((d) => d.c.ten).join(", ")}</span>
              </div>)}
          </Card>
        );
      })}
    </>
  );
}
