"use client";
// Ô nơi sinh dùng chung cho bản đồ sao, Cố vấn (BA-11: cùng một ô gõ với mọi form); tỉnh hai miền hỏi phía nào vĩ tuyến 17. Chỉ chọn mã — engine đổi giờ, lịch âm theo nơi sinh (web không tự tính).
import { useState } from "react";
import { ONoiSinh, type NoiSinh } from "@/components/hoso/ONoiSinh";
import { D } from "@/components/khung/cau";
import { NUOC_NGOAI } from "@/lib/hoso";

export interface NoiSinhChon { tinh: string; ngoai: string; vung: "" | "north" | "south" }

export const NOI_TRONG: NoiSinhChon = { tinh: "", ngoai: "", vung: "" };

export function maNoiSinh(n: NoiSinhChon): string | null {
  if (n.tinh === NUOC_NGOAI) return n.ngoai && !n.ngoai.includes("/") ? n.ngoai : null;
  return n.tinh || null;
}

export function ONoiSinhGon({ id, nhan, giaTri, doi, en, lopO = "h-10", lopNhan = "block text-xs font-medium text-fg-muted" }: {
  id: string; nhan: string; giaTri: NoiSinhChon; doi: (n: NoiSinhChon) => void; en: boolean;
  /** Lớp chiều cao ô (form khác dùng ô cao hơn để thẳng hàng). */ lopO?: string; lopNhan?: string;
}) {
  const [noi, setNoi] = useState<NoiSinh | null>(null);
  return (
    <div className="space-y-2">
      <ONoiSinh id={id} oId={`${id}-tinh`} nhan={nhan} tinh={giaTri.tinh} ngoai={giaTri.ngoai} lopO={lopO} lopNhan={lopNhan}
        doi={(tinh, ngoai) => doi({ ...NOI_TRONG, tinh, ngoai })} onNoi={setNoi} />
      {noi?.ma === giaTri.tinh && noi.vung === null && (
        <select
          aria-label={en ? D("North or South of the 17th parallel?") : "Nơi sinh thuộc phía nào của vĩ tuyến 17"}
          value={giaTri.vung}
          onChange={(e) => doi({ ...giaTri, vung: e.target.value as NoiSinhChon["vung"] })}
          className={`${lopO} w-full rounded-xl border border-line bg-bg/70 px-3 text-sm text-fg`}
        >
          <option value="">{en ? D("North or South of 17th parallel?") : "Phía Bắc hay Nam vĩ tuyến 17?"}</option>
          <option value="north">{en ? D("North") : "Phía Bắc"}</option>
          <option value="south">{en ? D("South") : "Phía Nam"}</option>
        </select>
      )}
    </div>
  );
}
