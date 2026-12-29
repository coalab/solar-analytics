import test from "node:test";
import assert from "node:assert/strict";
import { hourlyFromCsv, share } from "../src/lib/compare.mjs";

test("CSV에서 해당 날짜만 읽는다", () => {
  const csv = "날짜,시간,kWh\n2026-11-01,12,3\n2026-11-01,13,1\n2026-11-02,12,9";
  const v = hourlyFromCsv(csv, "2026-11-01");
  assert.equal(v[11], 3);
  assert.equal(share(v)[11], 75);
  assert.equal(hourlyFromCsv(csv, "2026-10-01"), null);
});
