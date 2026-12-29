import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Chart from "./components/Chart";
import Compare from "./components/Compare";

type Props = { searchParams: Promise<{ date?: string; region?: string }> };

export default async function Home({ searchParams }: Props) {
  await connection();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return <Notice text="Supabase 설정이 필요합니다. README를 확인하세요." />;

  const db = createClient(url, key);
  const table = () => db.from("regional_generation");

  const params = await searchParams;
  let date = /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? "") ? params.date! : "";
  if (!date) {
    const latest = await table().select("trade_date").order("trade_date", { ascending: false }).limit(1);
    if (latest.error) return <Notice text="데이터를 불러오지 못했습니다." />;
    date = latest.data[0]?.trade_date ?? "";
  }
  if (!date) return <Notice text="아직 수집된 데이터가 없습니다." />;

  const { data, error } = await table().select("region,hour,mwh").eq("trade_date", date);
  if (error) return <Notice text="데이터를 불러오지 못했습니다." />;

  const regions = [...new Set(data.map((r) => r.region as string))].sort();
  const region = regions.includes(params.region ?? "") ? params.region! : regions[0];
  const values = Array<number>(24).fill(0);
  for (const r of data) {
    if (r.region === region && r.hour >= 1 && r.hour <= 24) values[r.hour - 1] = Number(r.mwh);
  }
  const total = values.reduce((a, b) => a + b, 0);

  return (
    <main>
      <h1>태양광 발전량 분석</h1>
      <form>
        <input type="date" name="date" defaultValue={date} />
        <select name="region" defaultValue={region} key={region}>
          {regions.map((r) => <option key={r}>{r}</option>)}
        </select>
        <button>조회</button>
      </form>
      {region ? (
        <>
          <h2>{date} {region} · 합계 {total.toLocaleString("ko-KR", { maximumFractionDigits: 1 })} MWh</h2>
          <Chart series={[{ name: "발전량(MWh)", color: "#ea580c", values }]} />
          <Compare date={date} region={region} values={values} />
        </>
      ) : <p>해당 날짜의 데이터가 없습니다.</p>}
      <p className="muted">출처: 한국전력거래소(공공데이터포털). 전력시장에 참여하는 발전기 기준입니다.</p>
    </main>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <main>
      <h1>태양광 발전량 분석</h1>
      <p>{text}</p>
    </main>
  );
}
