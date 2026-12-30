# Solar Analytics 독립 서비스 운영 모니터링

## 설치
이 ZIP을 기존 프로젝트 루트에 풀면 `public/monitoring/`, `monitoring/`, `src/app/monitoring/config.json/`이 추가됩니다. 기존 파일(fn, DB, 수집 workflow, UI)은 변경하지 않습니다. 기존 서비스의 Next.js 정적 빌드가 public 디렉터리를 배포할 때 `/monitoring/index.html`을 직접 열 수 있습니다.
예: https://solar.coalab.co.kr/monitoring/index.html (배포 후 확인)

별도 실행 (의존성 불필요):
```sh
python -m http.server 8080 --directory public
```
브라우저에서 http://localhost:8080/monitoring/index.html 접속.
페이지를 열면 자동으로 점검합니다. 연결 정보는 빌드할 때 대시보드와 같은 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`로 만드는 `/monitoring/config.json`에서 읽습니다(공개 키만 담김). 서비스 데이터는 기존 regional_generation에 GET 조회만 시행합니다. 관리자 인증은 없습니다. 운영 접근 통제가 필요하면 호스팅 측 인증으로 제한하세요. `python -m http.server`로 따로 실행하면 config.json이 없어 테스트 시나리오만 동작합니다.

## 선정 근거 및 기준
- 데이터 최신성: KST 현재 날짜에서 최신 trade_date까지 0~35일 정상, >35일·미래·데이터 없음 경고. 원본 공개 지연이 수 주라는 문서에 따라 잠정 설정했으며 SLA에 맞춰 조정합니다.
- 완전성: 최근 이전 7개 저장 거래일의 지역 합집합과 최신 지역을 기준으로 1~24시 조합이 모두 존재하면 정상. 최소 비교일 3일 미만 또는 한 조합이라도 빠지면 경고. 0 MWh는 누락으로 계산하지 않습니다. 전체 기간에서 누락된 지역은 알 수 없으며 지역 체계 변경 시 기준을 재검토해야 합니다.
- 유효성: 최신 거래일·비어 있지 않은 지역·정수 1~24시·유한한 0 이상 MWh·중복 지역/시간 키 검사. 오류 0건 정상, 1건 이상 경고. 야간 발전량은 원본에 존재할 수 있으므로 경고로 분류하지 않았습니다. 실제 물리적 정확도나 모델 성능 지표는 아닙니다.
- 조회 실패는 모든 상태를 확인 불가로 처리합니다. 최신 데이터가 없으면 최신성 경고, 나머지 확인 불가입니다. 점검은 수동 실행 방식이며 자동 알림·Cron 추가는 하지 않았습니다.
- 경고 원인은 가능성을 표시하며 확정 진단이 아닙니다. 데이터 수정은 자동 실행하지 않습니다.

## 테스트
```sh
node --test monitoring/*.test.mjs
npm test
```
정상/비정상 시나리오 버튼은 실제 서비스와 분리된 가상 데이터입니다.
최신성 경계, 지역 전체 누락, 한 시간 누락, 비교일 부족, 잘못된 수치·시각·중복, 빈 DB, HTTP 오류, 페이지네이션, 키 검증, 화면 이벤트/렌더 로직 등을 테스트했습니다. test-results.txt 참조.

## 파일
- public/monitoring/index.html: 관리자 점검 페이지
- public/monitoring/monitor.css: 독립 스타일
- public/monitoring/app.mjs: 모드, 상태 카드, 경고 원인/대응, JSON 결과 저장
- public/monitoring/source.mjs: Supabase REST 읽기·페이지네이션·키 검증
- public/monitoring/checks.mjs: 3개 기준 및 판정
- public/monitoring/demo.mjs: 정상·비정상 테스트용 가상 데이터
- monitoring/monitoring.test.mjs: 모니터링 단위/REST 테스트
- monitoring/screen.test.mjs: 화면 로직 테스트
- monitoring/test-results.txt: 기존 및 신규 테스트 실행 결과
- monitoring/README.md: 설치 및 운영 안내
