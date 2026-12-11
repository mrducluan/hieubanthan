"use client";
// Module DUY NHẤT gọi next/font cho Noto Serif TC — chỉ được nạp qua `NapPhongHan` (next/dynamic), để CSS phông
// (~100 lát unicode-range) chỉ đi theo trang thật sự vẽ chữ Hán. Phông biến thiên (không khai `weight`), không preload.
import { Noto_Serif_TC } from "next/font/google";

const han = Noto_Serif_TC({ subsets: ["latin"], display: "swap", preload: false });

/** Không vẽ gì: chỉ để module (và CSS phông của nó) được nạp. */
export default function PhongHanCss() {
  return <span hidden data-phong-han={han.style.fontFamily} />;
}
