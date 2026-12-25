"use client";
// CMS-11 — lối vào Bản đồ từ khoá ở menu trái (cộng tác viên không thấy).
import { useAuth } from "@payloadcms/ui";

export function MucMenu() {
  const { user } = useAuth();
  if (["cong_tac_vien", "may_doc"].includes(String((user as { vai_tro?: string } | null)?.vai_tro))) return null;
  return <a className="nav__link" href="/admin/ban-do-tu-khoa" id="nav-ban-do-tu-khoa"><span className="nav__link-label">Bản đồ từ khoá</span></a>;
}
