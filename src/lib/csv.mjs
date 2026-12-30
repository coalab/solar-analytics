/** 따옴표("1,234")를 지원하는 한 줄 분리 */
function cells(line) {
  return (line.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map((c) =>
    c.replace(/,$/, "").trim().replace(/^"|"$/g, "").trim());
}

/** 2026-11-10, 2026/11/10, 2026.11.10, 20261110 → 2026-11-10 */
function toDate(text = "") {
  const m = text.match(/^(\d{4})[-/. ]?\s*(\d{1,2})[-/. ]?\s*(\d{1,2})/);
  return m ? `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` : "";
}

/**
 * 공공데이터 CSV를 화면에서 쓰는 행(trade_date, hour, region, mwh)으로 바꾼다.
 * 열은 제목 줄의 이름으로 찾는다. 읽을 수 없으면 null.
 */
export function rowsFromCsv(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return null;
  const head = cells(lines[0]).map((h) => h.toLowerCase());
  const find = (re) => head.findIndex((h) => re.test(h));
  const di = find(/date|ymd|날짜|일자|년월일/);
  const hi = find(/hour|tradeno|시간|시각/);
  const vi = find(/mwh|kwh|amgo|발전량|거래량/);
  const ri = find(/region|지역/);
  const fi = find(/fuel|연료|발전원|에너지원/);
  if (di < 0 || hi < 0 || vi < 0) return null;
  const toMwh = /kwh/.test(head[vi]) && !/mwh/.test(head[vi]) ? 0.001 : 1;

  const sums = new Map();
  for (let i = 1; i < lines.length; i++) {
    const row = cells(lines[i]);
    if (fi >= 0 && !/태양|solar|pv/i.test(row[fi] ?? "")) continue;
    const trade_date = toDate(row[di]);
    const hour = Number.parseInt(row[hi], 10);
    const raw = (row[vi] ?? "").replace(/,/g, "");
    if (!trade_date || !(hour >= 1 && hour <= 24) || !raw || !Number.isFinite(Number(raw))) continue;
    const region = (ri < 0 ? "" : row[ri]) || "전체";
    const key = `${trade_date}|${hour}|${region}`;
    const found = sums.get(key);
    if (found) found.mwh += Number(raw) * toMwh;
    else sums.set(key, { trade_date, hour, region, mwh: Number(raw) * toMwh });
  }
  return sums.size ? [...sums.values()] : null;
}
