"use client";

import { useState } from "react";
import { rowsFromCsv } from "@/lib/csv.mjs";

export type CsvData = { name: string; rows: NonNullable<ReturnType<typeof rowsFromCsv>> };

/** 엑셀에서 저장한 한글 CSV(EUC-KR)도 읽는다. */
async function readText(file: File) {
  const bytes = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("euc-kr").decode(bytes);
  }
}

export default function CsvLoader({ file, onChange }: { file: CsvData | null; onChange: (next: CsvData | null) => void }) {
  const [error, setError] = useState(false);
  return (
    <section className="card">
      <h2>CSV 파일로 보기</h2>
      <p className="muted">
        공공데이터에서 받은 CSV를 선택하면 화면 전체가 파일 내용으로 바뀝니다. 날짜·시간(1~24)·발전량 열이 필요하며, 파일은 브라우저에서만 읽습니다.
      </p>
      <input type="file" accept=".csv,text/csv"
        onChange={async (e) => {
          const input = e.currentTarget;
          const picked = input.files?.[0];
          if (!picked) return;
          const rows = rowsFromCsv(await readText(picked));
          setError(!rows);
          if (rows) onChange({ name: picked.name, rows });
          input.value = "";
        }} />
      {error && <p role="alert">파일을 읽지 못했습니다. 첫 줄에 날짜, 시간, 발전량 열 이름이 있는 CSV인지 확인해 주세요.</p>}
      {file && (
        <p role="status">
          <strong>{file.name}</strong> 파일을 보는 중입니다.{" "}
          <button type="button" onClick={() => onChange(null)}>원래 데이터로 돌아가기</button>
        </p>
      )}
    </section>
  );
}
