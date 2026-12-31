import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "태양광 발전량 분석",
  description: "지역별·시간별 태양광 발전량 분석",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        {children}
        <footer className="wrap">
          <nav>
            <Link href="/">발전량</Link>
            <Link href="/#playground">햇빛 놀이터</Link>
            <a href="/ask/">질문하기</a>
            <a href="/guide/">데이터 안내</a>
            <a href="/about/">소개</a>
            <a href="/privacy/">개인정보처리방침</a>
          </nav>
        </footer>
      </body>
    </html>
  );
}
