export const metadata = { title: "개인정보처리방침 | 태양광 발전량 분석" };

export default function Privacy() {
  return (
    <main>
      <article className="card">
        <h1>개인정보처리방침</h1>
        <p>코아랩평생교육원(이하 코아랩)은 「개인정보 보호법」에 따라 이용자의 개인정보를 보호하기 위해 다음과 같이 처리방침을 공개합니다. 이 방침은 「태양광 발전량 분석」 사이트에 적용됩니다.</p>

        <h2>1. 처리하는 개인정보와 목적</h2>
        <p>이 사이트는 회원가입을 받지 않으며 이름, 연락처 등을 입력받지 않습니다. 이용 과정에서 IP 주소, 브라우저·기기 정보, 접속 시각, 요청한 페이지가 자동으로 생성·기록될 수 있으며, 사이트 제공, 장애 대응, 부정 이용 방지에 사용합니다.</p>
        <p>발전량 비교에 선택한 CSV 파일은 이용자의 브라우저에서만 읽으며 서버로 전송하거나 저장하지 않습니다.</p>

        <h2>2. 보유 기간과 파기</h2>
        <p>코아랩은 접속 기록을 별도로 내려받아 보관하지 않습니다. 아래 업체가 기록하는 정보는 각 업체의 정책에 따른 기간 동안 보관된 뒤 삭제됩니다.</p>

        <h2>3. 처리 위탁 및 국외 이전</h2>
        <p>사이트 운영을 위해 다음 업체의 서비스를 이용하며, 이 과정에서 접속 정보가 국외에서 처리될 수 있습니다. 정보는 이용 시점에 정보통신망을 통해 전송됩니다.</p>
        <ul>
          <li>Cloudflare, Inc. (웹 호스팅·전송, 미국 및 전 세계 서버): <a href="https://www.cloudflare.com/privacypolicy/">개인정보 정책</a></li>
          <li>Supabase, Inc. (데이터베이스, 싱가포르 리전): <a href="https://supabase.com/privacy">개인정보 정책</a></li>
        </ul>
        <p>전송을 원하지 않으면 사이트 이용을 중단할 수 있으며, 이 경우 서비스를 이용할 수 없습니다.</p>

        <h2>4. 제3자 제공</h2>
        <p>코아랩은 법령에 근거가 있는 경우를 제외하고 개인정보를 제3자에게 제공하지 않습니다. 광고 쿠키에 관한 사항은 5번을 확인해 주세요.</p>

        <h2>5. 쿠키와 광고</h2>
        <p>이 사이트는 Google 애드센스 광고를 게재할 수 있습니다. 광고를 게재하는 경우 다음이 적용됩니다.</p>
        <ul>
          <li>Google을 포함한 제3자 광고 사업자는 쿠키를 사용해 이용자의 이 사이트 및 다른 사이트 방문 기록을 바탕으로 광고를 게재할 수 있습니다.</li>
          <li>맞춤 광고는 <a href="https://adssettings.google.com">Google 광고 설정</a>에서 끌 수 있고, 다른 사업자의 맞춤 광고 쿠키는 <a href="https://www.aboutads.info">aboutads.info</a>에서 거부할 수 있습니다.</li>
          <li>자세한 내용: <a href="https://policies.google.com/technologies/ads">Google 광고 정책</a>, <a href="https://policies.google.com/technologies/partner-sites">Google 파트너 사이트의 정보 이용</a></li>
        </ul>
        <p>브라우저 설정에서 쿠키 저장을 거부하거나 삭제할 수 있습니다.</p>

        <h2>6. 이용자의 권리</h2>
        <p>이용자는 본인의 개인정보에 대해 열람, 정정, 삭제, 처리정지를 요청할 수 있습니다. 아래 담당자에게 연락하면 지체 없이 처리합니다.</p>

        <h2>7. 안전성 확보 조치</h2>
        <p>통신 구간 암호화(HTTPS), 데이터베이스 접근 권한 제한, 관리자 키의 비공개 관리를 적용합니다.</p>

        <h2>8. 개인정보 보호책임자</h2>
        <p>이수현 (코아랩 대표) · 전화 031-948-9913 · <a href="https://coalab.co.kr">coalab.co.kr</a></p>

        <h2>9. 권익침해 구제</h2>
        <ul>
          <li>개인정보분쟁조정위원회: 1833-6972 (<a href="https://www.kopico.go.kr">kopico.go.kr</a>)</li>
          <li>개인정보침해신고센터: 118 (<a href="https://privacy.kisa.or.kr">privacy.kisa.or.kr</a>)</li>
          <li>대검찰청: 1301 · 경찰청: 182</li>
        </ul>

        <h2>10. 방침의 변경</h2>
        <p>내용이 바뀌면 이 페이지를 통해 알립니다.</p>
        <p className="muted">시행일: 공개일에 기재 예정 (초안)</p>
      </article>
    </main>
  );
}
