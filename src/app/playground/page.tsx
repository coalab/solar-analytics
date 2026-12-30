import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Playground from "./Playground";
import styles from "./playground.module.css";

export const metadata: Metadata = {
  title: "햇빛 놀이터 | Solar Analytics",
  description: "실제 지역별 태양광 발전량으로 즐기는 에너지 체험",
};

export default function PlaygroundPage() {
  return (
    <main className={styles.shell}>
      <header className={styles.hero}>
        <div>
          <Link href="/" className={styles.back}>‹ 발전량 분석으로</Link>
          <h1>우리 지역 햇빛으로<br/>무엇을 할 수 있을까?</h1>
          <p>실제 발전량으로 라면을 끓이고, 스마트폰을 충전하고, 전기차 여행을 떠나요.</p>
        </div>
        <div className={styles.sun} aria-hidden="true">🌞</div>
      </header>
      <Suspense fallback={<p className={styles.panel}>발전량을 불러오는 중…</p>}>
        <Playground />
      </Suspense>
      <p className={styles.source}>출처: <a href="https://www.data.go.kr/data/15103243/openapi.do" target="_blank" rel="noreferrer">한국전력거래소 · 지역별 시간별 태양광 발전량</a> · 전력시장 참여 발전기 기준 · 체험량은 교육용 소비량 가정으로 환산한 값입니다.</p>
    </main>
  );
}
