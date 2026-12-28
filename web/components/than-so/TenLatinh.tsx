"use client";
// BA-9 — hồ sơ của ba bản Hán / Hàn ghi tên bằng chữ của họ; con số theo tên cần tên viết bằng chữ cái (như trên hộ chiếu). Xin một lần, lưu cùng hồ sơ trên máy.
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { D } from "@/components/khung/cau";
import { luuHoSo, type HoSo } from "@/lib/hoso";
import { coChuCai } from "@/lib/chu-cai";
import { goiYLatinh } from "@/lib/ten-latinh";

export function TenLatinh({ hoSo, onXong }: { hoSo: HoSo; onXong: () => void }) {
  const [ten, setTen] = useState(() => hoSo.ten_latinh ?? goiYLatinh(hoSo.ho_ten));
  const [loi, setLoi] = useState(false);
  return (
    <form data-testid="ten-latinh" className="mx-auto max-w-xl space-y-4 rounded-3xl border border-gold/45 bg-surface/70 p-5 sm:p-7"
      onSubmit={(e) => {
        e.preventDefault();
        const t = ten.replace(/[,\s]+/g, " ").trim();
        if (!coChuCai(t)) { setLoi(true); return; }
        luuHoSo({ ...hoSo, ten_latinh: t });
        onXong();
      }}>
      <h2 className="font-serif text-2xl leading-tight">{D("One more thing: your name in English letters")}</h2>
      <p className="text-sm leading-relaxed text-fg-muted">{D("The name numbers give each letter A–Z a value, so write your name the way it appears on your passport, family name first. Your birth-date numbers do not change with it.")}</p>
      <div>
        <Label htmlFor="ten-latinh">{D("Name in English letters")}</Label>
        <Input id="ten-latinh" value={ten} maxLength={80} autoComplete="off" autoCapitalize="words" spellCheck={false} placeholder={D("e.g. Kim Minji")}
          aria-invalid={loi} aria-describedby="ten-latinh-ghi" onChange={(e) => { setTen(e.target.value); setLoi(false); }} />
        <p id="ten-latinh-ghi" role={loi ? "alert" : undefined} className={`mt-1.5 text-xs ${loi ? "text-cinnabar" : "text-fg-faint"}`}>
          {loi ? D("Please use English letters, A to Z.") : D("Saved only on this device, together with your profile.")}</p>
      </div>
      <Button type="submit" size="lg" className="w-full">{D("Show my numbers")}</Button>
    </form>
  );
}
