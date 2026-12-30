import test from "node:test";
import assert from "node:assert/strict";
import { rowsFromCsv } from "../src/lib/csv.mjs";

test("공공데이터 형식을 읽고 태양광만 남긴다", () => {
  const rows = rowsFromCsv('\uFEFF거래일자,거래시간,지역,연료원,전력거래량(MWh)\n20261101,12,강원도,태양광,"1,200"\n20261101,12,강원도,풍력,9');
  assert.deepEqual(rows, [{ trade_date: "2026-11-01", hour: 12, region: "강원도", mwh: 1200 }]);
});

test("kWh는 MWh로 바꾸고 지역 열이 없으면 전체로 묶는다", () => {
  const rows = rowsFromCsv("날짜,시간,kWh\n2026/11/1,12시,2000\n2026/11/1,12,1000");
  assert.deepEqual(rows, [{ trade_date: "2026-11-01", hour: 12, region: "전체", mwh: 3 }]);
});

test("필요한 열이 없으면 null", () => {
  assert.equal(rowsFromCsv("a,b\n1,2"), null);
});
