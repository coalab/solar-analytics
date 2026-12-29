"use client";

import { useState } from "react";
import { hourlyFromCsv, share } from "@/lib/compare.mjs";
import Chart from "./Chart";

export default function Compare({ date, region, values }: { date: string; region: string; values: number[] }) {
  const [csv, setCsv] = useState("");
  const mine = csv ? hourlyFromCsv(csv, date) : null;
  return (
    <section className="card">
      <h2>내 발전량과 비교</h2>
      <p className="muted">
        CSV 형식: <code>날짜,시간,kWh</code> (예: {date},12,2.4). 파일은 서버로 보내지 않고 브라우저에서만 읽습니다.
      </p>
      <input type="file" accept=".csv,text/csv"
        onChange={async (e) => setCsv((await e.target.files?.[0]?.text()) ?? "")} />
      {csv && !mine && <p>{date} 자료가 파일에 없습니다.</p>}
      {mine && (
        <>
          <p className="muted">하루 합계 대비 시간별 비중(%)</p>
          <Chart series={[
            { name: region, color: "#94a3b8", values: share(values) },
            { name: "내 발전소", color: "#f59e0b", values: share(mine) },
          ]} />
        </>
      )}
    </section>
  );
}
