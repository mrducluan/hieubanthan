"use client";
import { useEffect, useState } from "react";
import Link from "@/components/khung/Lien";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TAI_KHOAN, loiDangNhapTheo } from "@/lib/chu/tai-khoan";
import { coTaiKhoan, supabase } from "@/lib/supabase/trinh-duyet";
import { cachDangNhap, type NhaCungCap } from "@/lib/dang-nhap";
import { laEmailZalo } from "@/lib/zalo-email";
import { loiDangNhap } from "@/lib/loi-dang-nhap";
import { appNhung, xepNhaCungCap, type AppNhung } from "@/lib/trinh-duyet-nhung";

/** 0912345678 / 84912345678 / +84912345678 → +84912345678; sai định dạng → null. */
function chuanHoaSdt(s: string): string | null {
  const so = s.replace(/[\s.-]/g, "");
  const m = so.match(/^(?:\+?84|0)(\d{9})$/);
  return m ? `+84${m[1]}` : null;
}

const TEN: Record<NhaCungCap, string> = { google: "Google", zalo: "Zalo", apple: "Apple", facebook: "Facebook" };

function BieuTuong({ p }: { p: NhaCungCap }) {
  if (p === "google") return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"/></svg>
  );
  if (p === "zalo") return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden><rect width="24" height="24" rx="6" fill="#0068FF"/><text x="12" y="15.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" fontFamily="Arial, sans-serif">Zalo</text></svg>
  );
  if (p === "facebook") return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>
  );
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>
  );
}

export function DangNhap({ googleQuaSite = false }: { googleQuaSite?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();
  const c = taoChu(CHU_TAI_KHOAN, null, ngonNgu);

  const cach = cachDangNhap();
  // EN-ALL GĐ 9: bản Anh ẩn đăng nhập Zalo và SĐT +84 Việt Nam; giữ Email OTP + Google OAuth.
  const coSdt = !en && cach.sdt;
  const oauth = en ? cach.oauth.filter((p) => p !== "zalo") : cach.oauth;

  const [kenh, setKenh] = useState<"email" | "sdt">(cach.email || !coSdt ? "email" : "sdt");
  const [email, setEmail] = useState("");
  const [sdt, setSdt] = useState("");
  const [ma, setMa] = useState("");
  const [daGui, setDaGui] = useState(false);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(() => {
    if (!params.get("loi")) return null;
    if (params.get("loi") !== "zalo") return loiDangNhapTheo(params.get("b"), en, loiDangNhap);
    // Zalo: kèm tên bước lỗi (chỉ chữ thường + gạch dưới) để chủ dự án / hỗ trợ biết lỗi ở đâu.
    const buoc = (params.get("b") ?? "").replace(/[^a-z_]/g, "").slice(0, 20);
    if (en) return buoc ? `Sign-in didn't go through. Please try again. (Code: ${buoc})` : "Sign-in didn't go through. Please try again.";
    if (buoc === "mat_cookie" || buoc === "state")
      return "Đăng nhập Zalo chưa xong vì trang quay về mở ở trình duyệt khác. Hãy mở hieuban.com bằng Chrome / Safari rồi bấm lại Zalo.";
    if (buoc === "zalo_tu_choi") return "Bạn chưa cho phép đăng nhập bằng Zalo. Bấm lại nếu muốn thử tiếp.";
    return buoc ? `Đăng nhập Zalo chưa thành công, thử lại. (Mã: ${buoc})` : "Đăng nhập chưa thành công, thử lại.";
  });

  // CRO-1: đang trong app Facebook / Instagram / Zalo → xếp nút đi được ngay lên đầu (đọc UA sau khi gắn trang).
  const [app, setApp] = useState<AppNhung>(null);
  useEffect(() => { setApp(appNhung(navigator.userAgent)); }, []);
  // Đi từ cuối một trang dài (vd nút "Mở toàn bộ" dưới báo cáo) → trình duyệt giữ vị trí cuộn cũ, kẹp về đáy trang
  // ngắn này nên người dùng thấy chân trang thay vì nút đăng nhập. Luôn mở ở đầu trang.
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, []);

  if (!coTaiKhoan()) {
    return (
      <Card className="mx-auto max-w-md text-center">
        <Lock className="mx-auto size-6 text-gold" aria-hidden />
        <h1 className="mt-3 text-2xl">{c("dn.chua_bat_td")}</h1>
        <p className="mt-2 text-sm text-fg-muted">{c("dn.chua_bat_mo")}</p>
        <Button asChild variant="secondary" className="mt-5"><Link href={d(en ? "/hom-nay" : "/hom-nay#ve-toi")}>{c("dn.ve_ho_so")}</Link></Button>
      </Card>
    );
  }
  const sb = async () => (await supabase())!;
  // ?tiep= (vd /quan-tri): chỉ nhận đường dẫn nội bộ — "//evil.com", "/\\evil.com" bị bỏ (callback cũng kiểm lại).
  // SEC-2: cấm cả khoảng trắng / tab / xuống dòng — trình duyệt bỏ tab nên "/\t/evil.com" thành "//evil.com".
  const tiepXin = params.get("tiep");
  const tiepMacDinh = en ? "/en/account" : "/tai-khoan";
  const tiep = tiepXin && /^\/(?![/\\])[^\s\\]*$/.test(tiepXin) ? tiepXin : tiepMacDinh;
  // Đi thẳng từ nút "Mở toàn bộ" của báo cáo (lib/sao-client): nói rõ đăng nhập xong quay về đâu + quà chào mừng.
  const tuBaoCao = params.get("tu") === "bao_cao";
  const quaXin = Number(params.get("qua"));
  const qua = Number.isInteger(quaXin) && quaXin > 0 && quaXin <= 500 ? quaXin : 0;
  const veLai = () => `${window.location.origin}/auth/callback?tiep=${encodeURIComponent(tiep)}${en ? "&lang=en" : ""}`;

  async function gui(e: React.FormEvent) {
    e.preventDefault();
    setLoi(null); setDang(true);
    try {
      if (kenh === "email") {
        if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error(c("dn.loi_email"));
        if (laEmailZalo(email)) throw new Error(c("dn.loi_zalo_email"));
        const { error } = await (await sb()).auth.signInWithOtp({
          email,
          options: en ? { emailRedirectTo: veLai(), data: { lang: "en" } } : { emailRedirectTo: veLai() },
        });
        if (error) throw error;
      } else {
        const p = chuanHoaSdt(sdt);
        if (!p) throw new Error(c("dn.loi_sdt"));
        const { error } = await (await sb()).auth.signInWithOtp({ phone: p });
        if (error) throw error;
      }
      setDaGui(true);
    } catch (e2) {
      setLoi(e2 instanceof Error ? e2.message : c("dn.loi_gui"));
    } finally {
      setDang(false);
    }
  }

  async function xacNhan(e: React.FormEvent) {
    e.preventDefault();
    setLoi(null); setDang(true);
    const { error } = kenh === "email"
      ? await (await sb()).auth.verifyOtp({ email, token: ma.trim(), type: "email" })
      : await (await sb()).auth.verifyOtp({ phone: chuanHoaSdt(sdt) ?? "", token: ma.trim(), type: "sms" });
    setDang(false);
    if (error) setLoi(c("dn.loi_ma"));
    else router.push(tiep);
  }

  const tenApp = app === "instagram" ? "Instagram" : "Facebook";
  return (
    <div className="mx-auto max-w-md">
      <p className="eyebrow">{c("dn.eyebrow")}</p>
      {tuBaoCao ? (<>
        <h1 className="mt-2 text-3xl">{c("dn.tu_bc_td")}</h1>
        <p className="mt-3 text-fg-muted" data-testid="dang-nhap-tu-bao-cao">
          {qua > 0 ? <>{c("dn.tu_bc_qua", { qua: String(qua) })} </> : null}
          {c("dn.tu_bc_mo")}
        </p>
      </>) : (<>
        <h1 className="mt-2 text-4xl">{c("dn.td")}</h1>
        <p className="mt-3 text-fg-muted">{c("dn.mo")}</p>
      </>)}

      <Card className="mt-6 space-y-5">
        {app && app !== "zalo" && oauth.includes("google") && (
          <p className="rounded-xl border border-gold/30 bg-gold/5 px-3 py-2 text-xs text-fg-muted" data-testid="dang-nhap-trong-app">
            {c("dn.trong_app", { app: tenApp })}
            {oauth.includes("facebook") ? c("dn.trong_app_fb") : c("dn.trong_app_mo")}
          </p>
        )}
        {xepNhaCungCap(oauth, app).map((p) => p === "zalo" || (p === "google" && googleQuaSite) ? (
          // DN-2 Zalo / DN-3 Google: đi qua máy chủ web (Zalo: Supabase không có sẵn; Google: không lộ tên miền Supabase)
          // — điều hướng trang thật, không fetch.
          <Button key={p} asChild variant="secondary" className="w-full" data-testid={`dang-nhap-${p}`}>
            <a href={`/auth/${p}?tiep=${encodeURIComponent(tiep)}${en ? "&lang=en" : ""}`}><BieuTuong p={p} />{c("dn.tiep_tuc_voi", { ten: TEN[p] })}</a>
          </Button>
        ) : (
          <Button key={p} variant="secondary" className="w-full" data-testid={`dang-nhap-${p}`}
            onClick={() => void sb().then((cl) => cl.auth.signInWithOAuth({ provider: p, options: { redirectTo: veLai() } }))
              .then((r) => { if (r.error) setLoi(c("dn.loi_oauth")); })}>
            <BieuTuong p={p} />
            {c("dn.tiep_tuc_voi", { ten: TEN[p] })}
          </Button>
        ))}
        {(cach.email || coSdt) && (<>
        <div className="flex items-center gap-3 text-xs text-fg-faint">
          <span className="h-px flex-1 bg-line" />
          {(oauth.length ? c("dn.hoac") : "") + (cach.email ? c("dn.nhan_ma_email") : c("dn.nhan_ma_sms"))}
          <span className="h-px flex-1 bg-line" />
        </div>

        <Tabs value={kenh} onValueChange={(v) => { setKenh(v as "email" | "sdt"); setDaGui(false); setMa(""); }}>
          {coSdt && cach.email && (
            <TabsList className="w-full">
              <TabsTrigger value="email" className="flex-1"><Mail className="mr-1.5 inline size-3.5" aria-hidden />{c("dn.tab_email")}</TabsTrigger>
              <TabsTrigger value="sdt" className="flex-1"><Phone className="mr-1.5 inline size-3.5" aria-hidden />{c("dn.tab_sdt")}</TabsTrigger>
            </TabsList>
          )}
          {!daGui ? (
            <form onSubmit={gui} className="mt-5 space-y-4">
              {cach.email && (
                <TabsContent value="email" className="mt-0 space-y-2">
                  <Label htmlFor="email">{c("dn.tab_email")}</Label>
                  <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={c("dn.email_ph")} />
                </TabsContent>
              )}
              {coSdt && (
                <TabsContent value="sdt" className="mt-0 space-y-2">
                  <Label htmlFor="sdt">{c("dn.tab_sdt")}</Label>
                  <Input id="sdt" type="tel" autoComplete="tel" inputMode="tel" value={sdt} onChange={(e) => setSdt(e.target.value)} placeholder="0912 345 678" />
                </TabsContent>
              )}
              <Button type="submit" className="w-full" disabled={dang}>{dang ? c("dn.dang_gui") : c("dn.gui_ma")}</Button>
            </form>
          ) : (
            <form onSubmit={xacNhan} className="mt-5 space-y-4">
              <p className="text-sm text-fg-muted">
                {kenh === "email" ? c("dn.da_gui_email", { email }) : c("dn.da_gui_sms", { sdt })}
              </p>
              <Input aria-label={c("dn.ma_aria")} inputMode="numeric" autoComplete="one-time-code" value={ma} maxLength={8}
                onChange={(e) => setMa(e.target.value.replace(/\D/g, ""))} className="text-center text-xl tracking-[0.5em]" />
              <Button type="submit" className="w-full" disabled={dang || ma.length < 6}>{dang ? c("dn.dang_kiem") : c("dn.xac_nhan")}</Button>
              <button type="button" className="w-full text-sm text-fg-faint hover:text-fg" onClick={() => setDaGui(false)}>
                {kenh === "email" ? c("dn.gui_lai_email") : c("dn.gui_lai_sdt")}
              </button>
            </form>
          )}
        </Tabs>
        </>)}
        {loi && <p role="alert" className="text-sm text-cinnabar">{loi}</p>}
      </Card>
      <p className="mt-4 flex gap-1.5 text-xs text-fg-faint"><Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>
          {c("dn.cam_ket")}{" "}
          <Link href={d("/chinh-sach-rieng-tu")} className="underline hover:text-fg">{c("dn.chinh_sach")}</Link>
          {" · "}
          <Link href={d("/dieu-khoan")} className="underline hover:text-fg">{c("dn.dieu_khoan")}</Link>
        </span>
      </p>
    </div>
  );
}
