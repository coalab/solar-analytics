import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "태양광 발전량 분석",
  description: "지역별·시간별 태양광 발전량 분석",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
