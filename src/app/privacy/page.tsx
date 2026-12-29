export const metadata = { title: "개인정보처리방침 | 태양광 발전량 분석" };

export default function Privacy() {
  return (
    <main>
      <article className="card">
        <h1>개인정보처리방침</h1>
        <p>코아랩(이하 운영자)은 이 사이트에서 회원가입을 받지 않으며, 이름·연락처 같은 개인정보를 직접 입력받지 않습니다.</p>
        <h2>업로드 파일</h2>
        <p>발전량 비교에 선택한 CSV 파일은 이용자의 브라우저에서만 읽으며 서버로 전송하거나 저장하지 않습니다.</p>
        <h2>접속 기록</h2>
        <p>사이트 제공 과정에서 호스팅 업체(Cloudflare)와 데이터베이스 업체(Supabase)가 IP 주소, 브라우저 정보, 접속 시각 등을 기록할 수 있습니다.</p>
        <h2>광고와 쿠키</h2>
        <p>이 사이트는 Google 애드센스 광고를 게재할 수 있습니다. 이 경우 Google을 포함한 제3자 광고 사업자는 쿠키를 사용해 이용자의 이전 방문 기록을 바탕으로 광고를 게재할 수 있습니다. 맞춤 광고는 <a href="https://adssettings.google.com">Google 광고 설정</a>에서 끌 수 있습니다. 브라우저 설정에서 쿠키 저장을 거부할 수도 있습니다.</p>
        <h2>문의</h2>
        <p><a href="https://coalab.co.kr">coalab.co.kr</a>의 문의 창구로 연락해 주세요.</p>
        <p className="muted">시행일: 공개일에 기재 예정 (초안)</p>
      </article>
    </main>
  );
}
