// Uses the same public SELECT policy as the existing Dashboard. No writes.
export function validateConnection(url, key) {
  const endpoint = new URL(url);
  if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password ||
      endpoint.search || endpoint.hash || endpoint.pathname !== "/" ||
      !/^[a-z0-9-]+\.supabase\.co$/i.test(endpoint.hostname)) {
    throw new Error("https://프로젝트.supabase.co 형식의 프로젝트 URL만 입력하세요.");
  }
  // Reject secret/service-role credentials. Legacy anon JWT payload is inspected.
  let publicKey = /^sb_publishable_[A-Za-z0-9_-]+$/.test(key);
  if (!publicKey && /^[\w-]+\.[\w-]+\.[\w-]+$/.test(key)) {
    try { publicKey = JSON.parse(atob(key.split(".")[1].replaceAll("-", "+").replaceAll("_", "/"))).role === "anon"; }
    catch { publicKey = false; }
  }
  if (!publicKey) throw new Error("공개 anon 또는 publishable 키만 사용할 수 있습니다.");
  return endpoint.origin;
}
export async function readService(url, key, fetcher = fetch) {
  const origin = validateConnection(url, key);
  const headers = { apikey: key, Accept: "application/json" };
  if (!key.startsWith("sb_publishable_")) headers.Authorization = "Bearer " + key;
  async function query(params) {
    const response = await fetcher(origin + "/rest/v1/regional_generation?" + new URLSearchParams(params),
      {method:"GET", headers, cache:"no-store", signal:AbortSignal.timeout(12000), redirect:"error"});
    if (!response.ok) throw new Error("Supabase 조회 실패 (HTTP " + response.status + ")");
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("데이터 응답 형식 오류");
    return data;
  }
  const dates = [];
  for (let i=0; i<8; i++) {
    const data = await query({ select:"trade_date", order:"trade_date.desc", limit:"1",
      ...(dates.length ? {trade_date:"lt."+dates.at(-1)} : {}) });
    if (!data.length) break;
    const date = data[0].trade_date;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || (dates.length && date >= dates.at(-1))) throw new Error("거래일 응답 오류");
    dates.push(date);
  }
  if (!dates.length) return {latestDate:null,rows:[],history:[]};
  async function readDay(date) {
    const rows = [];
    for (let offset=0; offset<10000;) {
      const page = await query({select:"trade_date,region,hour,mwh",trade_date:"eq."+date,
        order:"region.asc,hour.asc",limit:"100",offset:String(offset)});
      if (!page.length) return rows;
      rows.push(...page); offset += page.length; // don't assume server page size
    }
    throw new Error("일별 조회 상한 초과: 부분 데이터를 평가하지 않습니다.");
  }
  const [rows, ...historyRows] = await Promise.all(dates.map(readDay));
  return {latestDate:dates[0],rows,history:dates.slice(1).map((date,i)=>({date,rows:historyRows[i]}))};
}
