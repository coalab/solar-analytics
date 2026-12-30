import { Suspense } from "react";
import Dashboard from "./components/Dashboard";

export default function Home() {
  return (
    <>
      <header className="hero">
        <div className="wrap">
          <h1>태양광 발전량 분석</h1>
          <p>지역별 · 시간별 발전량을 확인해 보세요. CSV 파일도 열 수 있습니다.</p>
          <a href="#playground" className="playground-hero-link">🌞 햇빛 놀이터</a>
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
