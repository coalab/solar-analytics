// 사용법: npm run collect            (최근 70일)
//         npm run collect -- 20261101 (특정 날짜)
import { createClient } from "@supabase/supabase-js";
import { collectDays } from "../src/lib/collect.mjs";
import { fetchDay } from "../src/lib/kpx.mjs";

const need = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`환경변수 ${name} 가 필요합니다`);
  return v;
};

const key = need("DATA_GO_KR_SERVICE_KEY");
const db = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), need("SUPABASE_SERVICE_ROLE_KEY"));

const ymd = (d) => d.toISOString().slice(0, 10).replaceAll("-", "");
// COLLECT_DATE(또는 인자)가 있으면 그날만, COLLECT_LIMIT이 있으면 앞에서 그 건수만 저장한다.
const only = process.env.COLLECT_DATE || process.argv[2];
const limit = Number(process.env.COLLECT_LIMIT) || 0;
// 자료가 몇 주 늦게 올라온다. 요청 한도를 빈 날짜에 쓰지 않도록 오래된 날짜부터 확인한다.
const days = only
  ? [only]
  : Array.from({ length: 70 }, (_, i) => ymd(new Date(Date.now() - (70 - i) * 86400000)));

await collectDays({
  days,
  force: Boolean(only),
  hasDay: async (day) => {
    const date = `${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6)}`;
    const { count, error } = await db.from("regional_generation")
      .select("*", { count: "exact", head: true }).eq("trade_date", date);
    if (error) throw new Error(error.message);
    return count > 0;
  },
  fetchDay: (day) => fetchDay(key, day),
  save: async (all) => {
    const rows = limit ? all.slice(0, limit) : all;
    if (only) rows.forEach((row) => console.log(JSON.stringify(row)));
    const { error } = await db.from("regional_generation").upsert(rows);
    if (error) throw new Error(error.message);
    console.log(`${rows[0].trade_date}: ${rows.length}건 저장`);
  },
});
