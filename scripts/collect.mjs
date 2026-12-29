// 사용법: npm run collect            (최근 70일)
//         npm run collect -- 20261101 (특정 날짜)
import { createClient } from "@supabase/supabase-js";
import { fetchDay } from "../src/lib/kpx.mjs";

const need = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`환경변수 ${name} 가 필요합니다`);
  return v;
};

const key = need("DATA_GO_KR_SERVICE_KEY");
const db = createClient(need("NEXT_PUBLIC_SUPABASE_URL"), need("SUPABASE_SERVICE_ROLE_KEY"));

const ymd = (d) => d.toISOString().slice(0, 10).replaceAll("-", "");
// 자료가 몇 주 늦게 올라올 수 있어 넉넉히 다시 확인한다.
const days = process.argv[2]
  ? [process.argv[2]]
  : Array.from({ length: 70 }, (_, i) => ymd(new Date(Date.now() - (i + 1) * 86400000)));

for (const day of days) {
  const rows = await fetchDay(key, day);
  if (rows.length) {
    const { error } = await db.from("regional_generation").upsert(rows);
    if (error) throw new Error(error.message);
  }
  console.log(`${day}: ${rows.length}건`);
}
