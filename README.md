# solar-analytics

지역별·시간별 태양광 발전량 분석 웹 (Next.js + TypeScript + Supabase)

## 설정
1. Supabase 프로젝트를 만들고 SQL Editor에서 `supabase/migrations/0001_regional_generation.sql` 실행
2. 공공데이터포털에서 [지역별 시간별 태양광 발전량](https://www.data.go.kr/data/15103243/openapi.do) 활용신청
3. `.env.example`을 `.env.local`로 복사해 값 입력 (인증키는 **Decoding** 키)
4. 실행

```bash
npm install
npm run collect -- 20261101   # 하루치로 먼저 확인
npm run collect               # 최근 70일 중 저장되지 않은 날짜 (일일 한도에 걸리면 다음 실행에서 이어짐)
npm run dev
```

## 배포
`npm run build`가 `out/`에 정적 파일을 만듭니다. `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`는 빌드할 때 환경변수로 넣어야 합니다.

## 자동 수집
`.github/workflows/collect.yml`이 매일 05:00(KST)에 실행됩니다.
저장소 Settings → Secrets and variables → Actions에 `NEXT_PUBLIC_SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `DATA_GO_KR_SERVICE_KEY`를 등록하세요.

## 확인 필요
- API 응답 필드명은 실제 호출로 아직 확인하지 못했습니다. 다르면 `npm run collect`가 실제 필드명을 출력하니
  `src/lib/kpx.mjs`의 `FIELDS`를 고치면 됩니다.
- 시간은 1~24시로 가정했습니다.
- 자료는 몇 주 늦게 올라올 수 있습니다.

## 햇빛 놀이터 (지역별 실제 발전량 체험)

- 홈 화면 그래프 아래에서 같은 날짜·지역으로 바로 체험합니다. `/playground/` 주소도 그대로 열립니다.
- 기존 한국전력거래소 수집 API, GitHub Actions, Supabase `regional_generation` 테이블, 환경변수는 그대로 사용합니다.
- 새 페이지는 기존 대시보드와 같은 Supabase 조회 함수에서 날짜별 실제 API 수집 자료를 읽습니다. 새 API 키, DB 마이그레이션 또는 데이터 중복 수집이 필요하지 않습니다.
- 단위: 공공데이터 MWh × 1,000 = kWh. 지역별 순위와 시간별 발전량, 10가지 체험, 두 지역 비교, 에너지 장바구니를 제공합니다. 미수집 시간은 0과 다르게 표시하고, 순위는 수집된 값의 합계 기준입니다.
- 데이터가 없거나 조회 오류가 발생하면 안내만 표시하며 가상 데이터로 대체하지 않습니다.
- 실제 발전량을 각 체험으로 환산하는 비용 값은 교육용 가정치입니다.
- 기존 `.env.local` 또는 배포 서비스의 기존 환경변수 설정을 유지하세요. ZIP에는 실제 비밀키가 포함되어 있지 않습니다.

### 적용 확인
```bash
npm ci
npm test
npm run lint
npm run build
```
배포 후 기존 홈 및 날짜·지역 조회, 새 메뉴 `/playground/`, 지역별 순위 클릭, 날짜 변경, 데이터 없는 날짜, 비교 및 장바구니를 확인하세요. 실제 DB 환경변수가 있어야 수집 데이터를 조회할 수 있습니다. 변경본 제작 환경에서는 의존성 설치가 제한되어 Node 단위 테스트만 수행했습니다.
