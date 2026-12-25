import type { Metadata } from "next";
import type { ReactNode } from "react";
import { gocCms } from "@/lib/csp";
import { DieuHuongQT } from "@/components/quan-tri/DieuHuongQT";

// QT-0: không bao giờ index (proxy.ts còn gắn X-Robots-Tag + no-store cho cả /quan-tri).
export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s · Quản trị" },
  robots: { index: false, follow: false, nocache: true },
};

export default function Layout({ children }: { children: ReactNode }) {
  const cms = gocCms();
  return <div className="mx-auto max-w-6xl"><DieuHuongQT cms={cms ? `${cms}/admin` : null} />{children}</div>;
}
