import { Suspense } from "react";
import Link from "next/link";
import Dashboard from "./components/Dashboard";

export default function Home() {
  return (
    <>
      <header className="hero">
        <div className="wrap">
          <h1>태양광 발전량 분석</h1>
          <p>지역별 · 시간별 발전량을 확인하고 내 발전소와 비교해 보세요.</p>
          <Link href="/playground/" className="playground-hero-link">🌞 햇빛 놀이터</Link>
        </div>
      </header>
      <main>
        <Suspense fallback={<p className="card">불러오는 중…</p>}>
          <Dashboard />
        </Suspense>
        <p className="muted">출처: 한국전력거래소(공공데이터포털). 전력시장에 참여하는 발전기 기준입니다.</p>
      </main>
    </>
  );
}
