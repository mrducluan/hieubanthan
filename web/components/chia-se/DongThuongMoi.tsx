"use client";
// SAO-V — dòng nhỏ dưới nút chia sẻ nói rõ điều kiện thưởng mời (và hoa hồng nạp Sao khi bật).
import Link from "@/components/khung/Lien";
import { D } from "@/components/khung/cau";
import { usePathname } from "next/navigation";
import { Gift } from "lucide-react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { coTaiKhoan } from "@/lib/supabase/trinh-duyet";
import { DONG_KHACH, dongThuongMoi, useMucSao } from "@/lib/muc-sao";

export function DongThuongMoi({ dangNhap }: { dangNhap: boolean | undefined }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const muc = useMucSao();
  const duong = usePathname() ?? "/";
  if (!coTaiKhoan() || dangNhap === undefined || !muc) return null;
  const chu = en
    ? (muc.moi_ban > 0 ? `Your invite link is attached — when a friend signs in and saves a profile, you get ${muc.moi_ban} Stars and they get ${muc.duoc_moi} Stars.` : null)
    : dongThuongMoi(muc);
  if (!chu) return null;
  const signInHref = `${en ? "/en/sign-in" : "/dang-nhap"}?tiep=${encodeURIComponent(duong)}`;
  return (
    <p className="flex gap-1.5 text-xs text-fg-faint" data-testid="dong-thuong-moi" data-dang-nhap={dangNhap ? "1" : "0"}>
      <Gift className="mt-px size-3.5 shrink-0 text-gold" aria-hidden />
      {dangNhap ? <span>{chu}</span> : (
        <Link href={signInHref} className="text-gold underline">{en ? D("Sign in so your share link rewards both you and your friend with Stars") : DONG_KHACH}</Link>
      )}
    </p>
  );
}
