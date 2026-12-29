import { test } from "node:test";
import assert from "node:assert/strict";
import { collectDays } from "../src/lib/collect.mjs";

const run = async (options) => {
  const called = [];
  const saved = [];
  await collectDays({
    days: ["20261101", "20261102", "20261103"],
    hasDay: async (d) => d === "20261101",
    fetchDay: async (d) => { called.push(d); return [d]; },
    save: async (rows) => saved.push(...rows),
    log: () => {},
    ...options,
  });
  return { called, saved };
};

test("저장된 날짜는 건너뛴다", async () => {
  assert.deepEqual((await run()).called, ["20261102", "20261103"]);
});

test("force면 저장된 날짜도 다시 받는다", async () => {
  assert.equal((await run({ force: true })).called.length, 3);
});

test("한도 초과면 저장분을 남기고 정상 종료한다", async () => {
  const { saved } = await run({
    fetchDay: async (d) => {
      if (d === "20261103") throw new Error("LIMITED_NUMBER_OF_SERVICE_REQUESTS_EXCEEDS_ERROR");
      return [d];
    },
  });
  assert.deepEqual(saved, ["20261102"]);
});

test("다른 오류는 그대로 던진다", async () => {
  await assert.rejects(run({ fetchDay: async () => { throw new Error("boom"); } }), /boom/);
});
