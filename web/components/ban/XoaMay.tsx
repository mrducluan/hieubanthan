"use client";
// BA-7 — ba bản Hán / Hàn không có trang tài khoản: nút xoá mọi thứ trang đã ghi trên MÁY người đọc đặt ngay ở trang riêng tư.
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { xoaHoSo } from "@/lib/hoso";
import { KHOA_DONG_Y } from "@/lib/ma-google";

/** Giữ lại lựa chọn giao diện và lựa chọn cookie: không phải dữ liệu về người đọc, xoá đi thì trang lại hỏi. */
const GIU = /^hbt[.:](theme|thanh_ben|goi_y_ngon_ngu)/;
/** Khoá cũ không mang tiền tố "hbt" mà vẫn giữ dữ kiện của người đọc (câu đã hỏi quẻ trong ngày). */
const KHAC = ["kd-da-hoi"];
export function XoaMay({ nut, xong }: { nut: string; xong: string }) {
  const [da, setDa] = useState(false);
  const xoa = () => {
    xoaHoSo();
    try { for (const k of Object.keys(localStorage)) if ((k.startsWith("hbt") && k !== KHOA_DONG_Y && !GIU.test(k)) || KHAC.includes(k)) localStorage.removeItem(k); } catch { /* máy chặn bộ nhớ: không có gì để xoá */ }
    setDa(true);
  };
  return <p className="flex flex-wrap items-center gap-3"><Button variant="secondary" onClick={xoa} data-testid="xoa-may">{nut}</Button>{da && <span role="status" className="text-sm text-jade">{xong}</span>}</p>;
}
