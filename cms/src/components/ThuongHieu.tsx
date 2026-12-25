// Logo + biểu tượng trong admin (SVG nội dòng, không tải ảnh ngoài). Dấu "Cửu Tinh Nhãn" chép nét từ web/components/khung/Logo.tsx.
const Dau = ({ cao, ten }: { cao: number; ten: string }) => (
  <svg width={(cao * 184) / 112} height={cao} viewBox="8 44 184 112" aria-hidden>
    <defs>
      <linearGradient id={`${ten}-v`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#E9C46A" /><stop offset="1" stopColor="#A87412" />
      </linearGradient>
    </defs>
    <path d="M19.1 100 A90.45 90.45 0 0 1 180.9 100 A90.45 90.45 0 0 1 19.1 100 Z" fill="none" stroke={`url(#${ten}-v)`} strokeWidth="6.2" strokeLinejoin="round" />
    <path d="M13.2 100 L19.1 97.0 L19.1 103.0 Z M186.8 100 L180.9 97.0 L180.9 103.0 Z" fill={`url(#${ten}-v)`} />
    <circle cx="100" cy="100" r="30.9" fill="none" stroke="#5B95F5" strokeWidth="5.4" strokeLinecap="round" strokeDasharray="10.00 11.5723" transform="rotate(-90 100 100)" />
    <path d="M100 80.9 C101.6 95.8 104.2 98.4 119.1 100 C104.2 101.6 101.6 104.2 100 119.1 C98.4 104.2 95.8 101.6 80.9 100 C95.8 98.4 98.4 95.8 100 80.9 Z" fill={`url(#${ten}-v)`} />
  </svg>
);

export function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Dau cao={40} ten="logo" />
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 0.2 }}>Hiểu Bản Thân</div>
        <div style={{ fontSize: 13, opacity: 0.7 }}>Phòng biên tập · CMS</div>
      </div>
    </div>
  );
}

export function Icon() {
  return <Dau cao={18} ten="icon" />;
}
