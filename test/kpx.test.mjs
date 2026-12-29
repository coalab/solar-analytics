import test from "node:test";
import assert from "node:assert/strict";
import { fetchDay, toRow } from "../src/lib/kpx.mjs";

const item = { tradeYmd: "20261101", tradeNo: "13", regionNm: "경기도", amgo: "12.5" };

test("항목을 행으로 변환", () => {
  assert.deepEqual(toRow(item), { trade_date: "2026-11-01", hour: 13, region: "경기도", mwh: 12.5 });
});

test("모르는 필드면 실제 필드명을 알려준다", () => {
  assert.throws(() => toRow({ foo: 1 }), /실제 필드: foo/);
});

test("여러 페이지를 모두 읽는다", async () => {
  let calls = 0;
  const fetcher = async () => {
    calls++;
    const body = { totalCount: 2, items: { item: [item] } };
    return new Response(JSON.stringify({ response: { header: { resultCode: "00" }, body } }));
  };
  assert.equal((await fetchDay("k", "20261101", fetcher)).length, 2);
  assert.equal(calls, 2);
});

test("XML 오류 응답은 실패 처리", async () => {
  await assert.rejects(fetchDay("k", "20261101", async () => new Response("<error/>")), /호출 실패/);
});
