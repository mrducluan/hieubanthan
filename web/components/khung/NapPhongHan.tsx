"use client";
// "use client": next/dynamic gọi từ component máy chủ bị Next gom CSS vào CSS cả trang (dù không vẽ); gọi từ component
// client thì chỉ chèn <link> khi thật sự vẽ.
// Đặt `<NapPhongHan />` trong component có chữ Hán (ở chỗ HTML, không đặt trong <svg>). next/dynamic đưa CSS phông
// của PhongHanCss vào trang CHỈ khi component này được vẽ (máy chủ chèn <link> lúc dựng), nhiều chỗ thì nạp một lần.
import dynamic from "next/dynamic";

export const NapPhongHan = dynamic(() => import("./PhongHanCss"));
