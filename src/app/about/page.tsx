export const metadata = { title: "소개 | 태양광 발전량 분석" };

export default function About() {
  return (
    <main>
      <article className="card">
        <h1>소개</h1>
        <p>지역별·시간별 태양광 발전량을 그래프로 보여 주고, CSV 파일의 데이터도 같은 화면으로 볼 수 있는 서비스입니다.</p>
        <p>데이터는 공공데이터포털의 한국전력거래소 「지역별 시간별 태양광 발전량」을 사용합니다.</p>
        <h2>운영 및 문의</h2>
        <p>운영: 코아랩 · <a href="https://coalab.co.kr">coalab.co.kr</a>에서 문의해 주세요.</p>
      </article>
    </main>
  );
}
