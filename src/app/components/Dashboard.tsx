"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import Chart from "./Chart";
import Compare from "./Compare";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const db = url && key ? createClient(url, key) : null;

type Row = { region: string; hour: number; mwh: number };
type State = { notice: string } | { date: string; data: Row[] };

async function load(requested: string): Promise<State> {
  if (!db) return { notice: "Supabase 설정이 필요합니다. README를 확인하세요." };
  const table = () => db.from("regional_generation");
  let date = /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : "";
  if (!date) {
    const latest = await table().select("trade_date").order("trade_date", { ascending: false }).limit(1);
    if (latest.error) return { notice: "데이터를 불러오지 못했습니다." };
    date = latest.data[0]?.trade_date ?? "";
  }
  if (!date) return { notice: "아직 수집된 데이터가 없습니다." };
  const { data, error } = await table().select("region,hour,mwh").eq("trade_date", date);
  return error ? { notice: "데이터를 불러오지 못했습니다." } : { date, data: data as Row[] };
}

export default function Dashboard() {
  const params = useSearchParams();
  const requestedDate = params.get("date") ?? "";
  const requestedRegion = params.get("region") ?? "";
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    let stale = false;
    load(requestedDate).then((next) => { if (!stale) setState(next); });
    return () => { stale = true; };
  }, [requestedDate]);

  if (!state) return <p className="card">불러오는 중…</p>;
  if ("notice" in state) return <p className="card">{state.notice}</p>;
  const { date, data } = state;

  const regions = [...new Set(data.map((r) => r.region as string))].sort();
  const region = regions.includes(requestedRegion) ? requestedRegion : regions[0];
  const values = Array<number>(24).fill(0);
  for (const r of data) {
    if (r.region === region && r.hour >= 1 && r.hour <= 24) values[r.hour - 1] = Number(r.mwh);
  }
  const total = values.reduce((a, b) => a + b, 0);
  const peak = Math.max(...values);
  const peakHour = values.indexOf(peak) + 1;

  const sums = new Map<string, number>(regions.map((r) => [r, 0]));
  for (const r of data) sums.set(r.region, (sums.get(r.region) ?? 0) + Number(r.mwh));
  const ranking = [...sums].sort((a, b) => b[1] - a[1]);
  const top = ranking[0]?.[1] || 1;
  const all = ranking.reduce((a, [, v]) => a + v, 0);
  const rank = ranking.findIndex(([r]) => r === region) + 1;

  return (
    <>
        <form className="card filters">
          <label>날짜<input type="date" name="date" defaultValue={date} /></label>
          <label>지역
            <select name="region" defaultValue={region} key={region}>
              {regions.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <button>조회</button>
        </form>
        {region ? (
          <>
            <section className="stats">
              <Stat label={`${region} 하루 발전량`} value={fmt(total)} unit="MWh" />
              <Stat label="최대 발전 시간" value={peak > 0 ? String(peakHour) : "-"} unit="시" />
              <Stat label="시간 최대 발전량" value={fmt(peak)} unit="MWh" />
              <Stat label="지역 순위" value={String(rank)} unit={`위 / ${ranking.length}곳`} />
            </section>
            <section className="card">
              <h2>시간별 발전량 <small>{date} · {region}</small></h2>
              <Chart series={[{ name: "발전량(MWh)", color: "#f59e0b", values }]} />
            </section>
            <section className="card">
              <h2>지역별 비교 <small>전체 {fmt(all)} MWh</small></h2>
              <ol className="ranking">
                {ranking.map(([name, sum]) => (
                  <li key={name} className={name === region ? "on" : undefined}>
                    <a href={`?date=${date}&region=${encodeURIComponent(name)}`}>
                      <span>{name}</span>
                      <span className="track"><i style={{ width: `${Math.max(0, (sum / top) * 100)}%` }} /></span>
                      <b>{fmt(sum)}</b>
                    </a>
                  </li>
                ))}
              </ol>
            </section>
            <Compare date={date} region={region} values={values} />
          </>
        ) : <p className="card">해당 날짜의 데이터가 없습니다.</p>}
    </>
  );
}

const fmt = (v: number) => v.toLocaleString("ko-KR", { maximumFractionDigits: 1 });

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="card stat">
      <span className="muted">{label}</span>
      <p><strong>{value}</strong> {unit}</p>
    </div>
  );
}
