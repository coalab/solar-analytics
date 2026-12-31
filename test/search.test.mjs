import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { search } from "../src/lib/search.mjs";

const docs = JSON.parse(readFileSync(new URL("../rag/knowledge.json", import.meta.url), "utf8"));
const top = (q) => search(q, docs)[0]?.doc.id;

test("준비된 질문은 자기 답을 찾는다", () => {
  for (const d of docs) assert.equal(top(d.question), d.id, d.question);
});

test("다르게 물어도 찾는다", () => {
  assert.equal(top("출처가 어디야?"), "source");
  assert.equal(top("CSV 형식 알려줘"), "csv");
  assert.equal(top("밤에도 발전이 돼?"), "night");
  assert.equal(top("업데이트 주기"), "update");
});

test("관련 없는 질문에는 답하지 않는다", () => {
  for (const q of ["오늘 점심 메뉴 추천", "주식 전망", "", "?"]) assert.deepEqual(search(q, docs), [], q);
});
