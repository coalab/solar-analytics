// 전력거래소 "지역별 시간별 태양광 발전량" API
export const ENDPOINT = "https://apis.data.go.kr/B552115/PvAmountByLocHr/getPvAmountByLocHr";

// 응답 필드명은 공식 문서에 없어 후보를 둔다. 실제 응답으로 확인 후 정리할 것.
const FIELDS = {
  date: ["tradeYmd", "tradeDate"],
  hour: ["tradeNo", "tradeHour", "hour"],
  region: ["regionNm", "region", "locNm"],
  mwh: ["amgo", "pvAmgo", "amount", "gen"],
};

function pick(item, key) {
  const name = FIELDS[key].find((n) => item[n] !== undefined && item[n] !== "");
  if (!name) {
    throw new Error(`'${key}' 필드를 찾지 못함. 실제 필드: ${Object.keys(item).join(", ")}`);
  }
  return item[name];
}

export function toRow(item) {
  const ymd = String(pick(item, "date")).replaceAll("-", "");
  const hour = Number(pick(item, "hour"));
  const mwh = Number(pick(item, "mwh"));
  if (!/^\d{8}$/.test(ymd) || !Number.isInteger(hour) || !Number.isFinite(mwh)) {
    throw new Error(`값 형식 오류: ${JSON.stringify(item)}`);
  }
  return {
    trade_date: `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6)}`,
    hour,
    region: String(pick(item, "region")),
    mwh,
  };
}

export function parseBody(json) {
  const root = json.response ?? json;
  const code = root.header?.resultCode;
  if (code !== undefined && !["00", "0"].includes(String(code))) {
    throw new Error(`API 오류 ${code}: ${root.header.resultMsg}`);
  }
  if (!root.body) throw new Error(`알 수 없는 응답: ${JSON.stringify(json).slice(0, 300)}`);
  const items = root.body.items?.item ?? root.body.items ?? [];
  return {
    items: Array.isArray(items) ? items : items ? [items] : [],
    total: Number(root.body.totalCount ?? 0),
  };
}

// 연결이 끊기면 간격을 늘려가며 최대 3회 재시도한다.
async function request(url, fetcher, retries = 3) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetcher(url);
      return { res, text: await res.text() };
    } catch (error) {
      if (attempt >= retries) throw error;
      await new Promise((done) => setTimeout(done, (attempt + 1) * 2000));
    }
  }
}

export async function fetchDay(serviceKey, ymd, fetcher = fetch) {
  const rows = [];
  for (let pageNo = 1; ; pageNo++) {
    const query = new URLSearchParams({
      serviceKey, pageNo: String(pageNo), numOfRows: "500", dataType: "json", tradeYmd: ymd,
    });
    const { res, text } = await request(`${ENDPOINT}?${query}`, fetcher);
    if (!res.ok || text.trimStart().startsWith("<")) {
      throw new Error(`API 호출 실패 (${res.status}): ${text.slice(0, 300)}`);
    }
    const { items, total } = parseBody(JSON.parse(text));
    rows.push(...items.map(toRow));
    if (items.length === 0 || rows.length >= total) return rows;
  }
}
