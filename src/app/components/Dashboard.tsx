"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { loadGeneration, type State } from "@/lib/generation";
import Chart from "./Chart";
import CsvLoader, { type CsvData } from "./CsvLoader";
import { PlaygroundSections } from "../playground/Playground";
import { summarizeRegions } from "@/lib/playground.mjs";
import styles from "../playground/playground.module.css";

export default function Dashboard() {
  const params = useSearchParams();
  const requestedDate = params.get("date") ?? "";
  const requestedRegion = params.get("region") ?? "";
  const [state, setState] = useState<State | null>(null);

  // CSV 파일을 고르면 서버 데이터 대신 파일 내용을 보여 준다.
  const [file, setFile] = useState<CsvData | null>(null);
  const [fileDate, setFileDate] = useState("");
  const [fileRegion, setFileRegion] = useState("");
  const openFile = (next: CsvData | null) => {
    setFile(next);
    setFileDate("");
    setFileRegion("");
  };

  useEffect(() => {
    let stale = false;
    loadGeneration(requestedDate).then((next) => { if (!stale) setState(next); });
    return () => { stale = true; };
  }, [requestedDate]);

  // 데이터가 늦게 그려지므로, #playground 주소로 들어오면 로딩 뒤에 이동한다.
  useEffect(() => {
    if (state && location.hash === "#playground") document.getElementById("playground")?.scrollIntoView();
  }, [state]);

  const loader = <CsvLoader file={file} onChange={openFile} />;
  if (!state && !file) return <p className="card">불러오는 중…</p>;
  if (!file && state && "notice" in state) return <><p className="card">{state.notice}</p>{loader}</>;

  const dates = file ? [...new Set(file.rows.map((r) => r.trade_date))].sort() : [];
  const date = file ? (dates.includes(fileDate) ? fileDate : dates[dates.length - 1])
    : state && "date" in state ? state.date : "";
  const data = file ? file.rows.filter((r) => r.trade_date === date)
    : state && "data" in state ? state.data : [];

  const regions = [...new Set(data.map((r) => r.region as string))].sort();
  const wanted = file ? fileRegion : requestedRegion;
  const region = regions.includes(wanted) ? wanted : regions[0];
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

  const playRanking = summarizeRegions(data);
  const playChoice = playRanking.find((r) => r.region === region);

  return (
    <>
        <form className="card filters" key={file ? "file" : "server"} onSubmit={file ? (e) => e.preventDefault() : undefined}>
          {file ? (
            <>
              <label>날짜
                <select value={date} onChange={(e) => setFileDate(e.target.value)}>
                  {dates.map((d) => <option key={d}>{d}</option>)}
                </select>
              </label>
              <label>지역
                <select value={region} onChange={(e) => setFileRegion(e.target.value)}>
                  {regions.map((r) => <option key={r}>{r}</option>)}
                </select>
              </label>
            </>
          ) : (
            <>
              <label>날짜<input type="date" name="date" defaultValue={date} /></label>
              <label>지역
                <select name="region" defaultValue={region} key={region}>
                  {regions.map((r) => <option key={r}>{r}</option>)}
                </select>
              </label>
              <button>조회</button>
            </>
          )}
        </form>
        {loader}
        {region ? (
          <>
            <section className="stats">
              <Stat label={`${region} 하루 발전량`} value={fmt(total)} unit="MWh" />
              <Stat label="최대 발전 시간" value={peak > 0 ? String(peakHour) : "-"} unit="시" />
              <Stat label="시간 최대 발전량" value={fmt(peak)} unit="MWh" />
              <Stat label="지역 순위" value={String(rank)} unit={`위 / ${ranking.length}곳`} />
            </section>
            <a className="playground-entry" href="#playground">
              <span>🌞 햇빛 놀이터</span><span>{region}의 발전량으로 무엇을 할 수 있을까요? ↓</span>
            </a>
            <section className="card">
              <h2>시간별 발전량 <small>{date} · {region}</small></h2>
              <Chart series={[{ name: "발전량(MWh)", color: "#f59e0b", values }]} />
            </section>
            <section className="card">
              <h2>지역별 비교 <small>전체 {fmt(all)} MWh</small></h2>
              <ol className="ranking">
                {ranking.map(([name, sum]) => (
                  <li key={name} className={name === region ? "on" : undefined}>
                    <a href={`?date=${date}&region=${encodeURIComponent(name)}`}
                      onClick={file ? (e) => { e.preventDefault(); setFileRegion(name); } : undefined}>
                      <span>{name}</span>
                      <span className="track"><i style={{ width: `${Math.max(0, (sum / top) * 100)}%` }} /></span>
                      <b>{fmt(sum)}</b>
                    </a>
                  </li>
                ))}
              </ol>
            </section>
            {playChoice && (
              <div id="playground" className={`playground-block ${styles.embedded}`}>
                <PlaygroundSections key={`${date}:${region}`} date={date} choice={playChoice} ranking={playRanking} />
              </div>
            )}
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
