// Solar Analytics monitoring — read-only, zero dependencies.
export const POLICY = Object.freeze({ maxAgeDays: 35, historyDays: 7, minHistoryDays: 3, hours: 24 });
const DAY = 86400000;
export function koreanDate(now = new Date()) {
  return new Date(now.getTime() + 9 * 3600000).toISOString().slice(0, 10);
}
function dateMs(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) return NaN;
  const value = Date.parse(date + "T00:00:00Z");
  return Number.isFinite(value) && new Date(value).toISOString().slice(0, 10) === date ? value : NaN;
}
const item = (id, title, status, value, normal, warning, cause, action, details = []) =>
  ({ id, title, status, value, normal, warning, cause, action, details });
const checks = [
  ["freshness", "데이터 최신성", "최신 거래일이 0~35일 전", "35일 초과, 미래 날짜 또는 데이터 없음"],
  ["coverage", "지역·시간별 완전성", "기대 조합의 100% 존재 (비교일 3일 이상)", "100% 미만 또는 비교일 부족"],
  ["quality", "발전량 데이터 유효성", "형식 오류 및 중복 0건", "오류 또는 중복 1건 이상"],
];
export function unavailable(reason = "Supabase 조회 실패") {
  return checks.map(([id,title,normal,warning]) => item(id,title,"unknown","확인 불가",normal,warning,
    reason,"공개 URL·anon 키·RLS 읽기 정책·네트워크를 확인하고 다시 조회하세요."));
}
function validNumber(value) {
  return (typeof value === "number" || (typeof value === "string" && value.trim() !== "")) &&
    Number.isFinite(Number(value)) && Number(value) >= 0;
}
function validSlot(row) {
  return typeof row.region === "string" && row.region.trim() !== "" &&
    Number.isInteger(row.hour) && row.hour >= 1 && row.hour <= 24;
}
export function evaluate({ latestDate, rows, history = [], now = new Date() }) {
  const age = (dateMs(koreanDate(now)) - dateMs(latestDate)) / DAY;
  const ageOk = rows.length > 0 && Number.isFinite(age) && age >= 0 && age <= POLICY.maxAgeDays;
  const freshness = item(...checks[0].slice(0,2), ageOk ? "ok" : "warning",
    rows.length && Number.isFinite(age) ? age + "일" : "자료 없음", ...checks[0].slice(2),
    ageOk ? "설정된 공개 지연 허용 범위 이내입니다." : "원본 공개 지연, 수집 실패, 요청 한도 또는 날짜 설정 오류 가능성이 있습니다.",
    ageOk ? "매일 다음 수집 결과를 확인하세요." : "원본 공개일과 GitHub Actions collect 실행 로그를 비교하세요. 누락 날짜는 기존 수집 스크립트로 재수집하세요.");
  if (!latestDate || !rows.length) {
    return [freshness, ...unavailable("최신 날짜의 데이터가 없어 검사할 수 없습니다.").slice(1)];
  }
  const regions = new Set();
  const current = new Set();
  let invalid = 0, duplicates = 0;
  const seen = new Set(), defects = [];
  for (const row of rows) {
    if (typeof row.region === "string" && row.region.trim()) regions.add(row.region);
    const valid = validSlot(row) && row.trade_date === latestDate && validNumber(row.mwh);
    if (!valid) { invalid++; if (defects.length < 20) defects.push("형식·범위 오류: " + String(row.region) + " / " + String(row.hour) + "시"); }
    if (validSlot(row) && row.trade_date === latestDate) {
      const key = JSON.stringify([row.region,row.hour]);
      if (seen.has(key)) { duplicates++; if (defects.length < 20) defects.push("중복: " + row.region + " / " + row.hour + "시"); }
      seen.add(key); current.add(key);
    }
  }
  // 최근 이전 거래일의 지역 합집합 + 최신 거래일 지역. 전 지역 누락 감지.
  const usableHistory = history.filter(day => Number.isFinite(dateMs(day.date)) && day.date < latestDate && day.rows.some(validSlot));
  const distinctDays = new Set(usableHistory.map(day => day.date)).size;
  for (const day of usableHistory) for (const row of day.rows) if (validSlot(row)) regions.add(row.region);
  let expected = 0, missing = 0;
  const gaps = [];
  for (const region of [...regions].sort()) {
    const hours = [];
    for (let hour = 1; hour <= POLICY.hours; hour++) {
      expected++;
      if (!current.has(JSON.stringify([region,hour]))) { missing++; hours.push(hour); }
    }
    if (hours.length) gaps.push(region + ": " + hours.join(", ") + "시 누락");
  }
  const percent = expected ? (expected - missing) / expected * 100 : 0;
  const enough = distinctDays >= POLICY.minHistoryDays && expected > 0;
  const covOk = enough && missing === 0;
  const coverage = item(...checks[1].slice(0,2), covOk ? "ok" : "warning",
    percent.toFixed(1) + "% (" + (expected - missing) + "/" + expected + ")", ...checks[1].slice(2),
    !enough ? "비교 거래일이 부족하여 전체 지역 누락을 확정할 수 없습니다." : missing ? "일부 날짜만 저장되었거나 특정 지역·시간이 누락되었을 수 있습니다." : "기대 지역·시간 조합이 모두 존재합니다.",
    covOk ? "다음 수집에서도 완전성을 유지하세요." : "원본에서 지역 목록·시간 체계를 확인하고, 해당 날짜를 지정해 기존 수집기를 실행하세요. 자동 수집은 일부 행만 있어도 해당 날짜를 건너뜁니다.",
    ["비교 거래일: " + distinctDays + "일", ...gaps]);
  const qualityOk = invalid === 0 && duplicates === 0;
  const quality = item(...checks[2].slice(0,2), qualityOk ? "ok" : "warning",
    (invalid + duplicates) + "건 (형식 " + invalid + " / 중복 " + duplicates + ")", ...checks[2].slice(2),
    qualityOk ? "검사된 날짜·지역·시각·발전량 값과 키가 유효합니다." : "원본 값, 필드 매핑 또는 수집 과정의 오류 가능성이 있습니다.",
    qualityOk ? "원본과 정기적으로 대조하세요." : "src/lib/kpx.mjs 필드 매핑·시간 정의를 확인하세요. 음수·결측·비수치 값을 원본과 대조한 후 재수집하세요.", defects);
  return [freshness, coverage, quality];
}
