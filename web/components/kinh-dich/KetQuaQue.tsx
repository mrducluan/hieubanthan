"use client";
// UI-KD — khung kết quả một lượt hỏi Kinh Dịch trong KhungChat: với "Máy gieo ngẫu nhiên" thì hiện nghi thức lật đồng xu
// (GieoDongXu) TRƯỚC, đủ 6 hào mới hiện quẻ + lời đọc; các cách khác hiện ngay. Lời chính (`van`) + giải nghĩa thuật ngữ
// được vẽ ở đây (thay vì KhungChat) để không lộ tên quẻ trước khi lật xong. Mọi chữ đều của engine.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { doanCoThuatNgu, KhungGiaiNghia, type ThuatNgu } from "@/components/hoi/ThuatNgu";
import { banDoKhop, useChieuSang, VungChieuSang } from "@/components/hoi/ChieuSang";
import type { KhoiTrucQuan } from "@/components/hoi/TrucQuan";
import { ViSao } from "@/components/luan-giai/HopNoiBat";
import { Info } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import type { GiaTriHao } from "@/lib/dong-xu";
import { useChuKD } from "./chu-kinh-dich";
import { GieoDongXu } from "./DongXu";

type Props = {
  giaTri: GiaTriHao[] | null; nghiThuc: boolean; cach: string;
  van?: string; thuatNgu?: ThuatNgu[]; canCu?: string[]; ghiChu?: string; canhBao?: string[];
  children: ReactNode;
  /** Gọi một lần khi quẻ + lời đọc hiện ra (sau nghi thức, hoặc ngay). */
  onHien?: () => void;
  /** HD-CS đợt 3 (ý 4): khối "hao" engine dựng — chữ "Hào Cửu Nhị…" trong lời đọc trỏ về đúng hào trên hình. */
  trucQuan?: KhoiTrucQuan[];
};

/** Đoạn đầu của lời đọc (câu trả lời: nghiêng + vì sao + việc nên làm) ↔ phần còn lại; chỉ một đoạn thì không tách. */
function tachDau(van?: string): [string | null, string | undefined] {
  const i = van?.indexOf("\n\n") ?? -1;
  return van && i > 0 ? [van.slice(0, i), van.slice(i + 2)] : [null, van];
}

export function KetQuaQue(p: Props) {
  return <VungChieuSang><Than {...p} /></VungChieuSang>;
}

function Than({ giaTri, nghiThuc, cach, van, thuatNgu, canCu, ghiChu, canhBao, children, onHien, trucQuan }: Props) {
  const { c } = useChuKD();
  const { chieu } = useChieuSang();
  const theo = banDoKhop(trucQuan);
  const coNghiThuc = nghiThuc && !!giaTri;
  const [xong, setXong] = useState(!coNghiThuc);
  const daGhiBatDau = useRef(false);               // StrictMode dev chạy effect hai lượt → chỉ ghi một lần
  useEffect(() => {
    if (coNghiThuc && !daGhiBatDau.current) { daGhiBatDau.current = true; ghi("chart_interacted", { mo_dun: "kinhdich", kind: "coin_toss_started", nguon: cach }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- một lần khi dựng
  }, []);
  useEffect(() => { if (xong) onHien?.(); // eslint-disable-next-line react-hooks/exhaustive-deps -- một lần khi hiện
  }, [xong]);
  const [dau, than] = tachDau(van);
  const bamHinh = theo.size ? { theo, bam: (id: string) => { chieu(id); ghi("chart_interacted", { mo_dun: "kinhdich", kind: "chu_sang_hinh" }); } } : undefined;
  return (
    <div className="space-y-3" aria-live="polite" data-testid="ket-qua-que" data-xong={xong ? 1 : 0}>
      {/* Bảng đồng xu GIỮ LẠI sau khi đủ 6 hào (lớp "Cách tính" — người xem đối chiếu quẻ với 6 lần gieo), lời đọc hiện bên dưới. */}
      {coNghiThuc && giaTri && (
        <GieoDongXu giaTri={giaTri} onXong={(boQua) => {
          ghi("chart_interacted", { mo_dun: "kinhdich", kind: "coin_toss_completed", nguon: cach, ket_qua: boQua ? "bo_qua" : "du_6" });
          setXong(true);
        }} />
      )}
      {xong && (
        <>
          {/* Câu trả lời đứng TRƯỚC hình quẻ, bảng và các cách đọc: người hỏi thấy ngay "nên / chưa vội, vì sao" (trước nằm cuối trang). */}
          {dau && (
            <section className="rounded-2xl border border-gold/40 bg-gold/[0.06] p-4 sm:p-5" data-testid="tra-loi-truoc">
              <p className="eyebrow">{c("dq.tra_loi_truoc")}</p>
              <div className="mt-2 text-[1.05rem] leading-[1.75] text-fg">{doanCoThuatNgu(dau, thuatNgu, undefined, bamHinh)}</div>
            </section>
          )}
          {children}
          {than && (
            <div className="prose-vn text-[1.05rem] leading-[1.75] text-fg">
              {doanCoThuatNgu(than, thuatNgu, undefined, bamHinh)}
              <ViSao canCu={canCu} thuatNgu={thuatNgu} />
            </div>
          )}
          <KhungGiaiNghia ds={thuatNgu} />
          {canhBao?.map((cb) => (
            <p key={cb} className="flex gap-2 rounded-xl bg-moon/10 px-3 py-2 text-xs text-moon"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {cb}</p>
          ))}
          {ghiChu && <p className="text-xs text-fg-faint">{ghiChu}</p>}
        </>
      )}
    </div>
  );
}
