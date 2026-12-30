import test from "node:test";
import assert from "node:assert/strict";
import { activities, summarizeRegions, mwhToKwh, countActivity, cartEnergy } from "../src/lib/playground.mjs";
test("MWh를 kWh로 변환하고 라면 수를 계산한다",()=>{
  assert.equal(mwhToKwh(1.25),1250);
  assert.equal(countActivity(1250,activities[0]),6250);
});
test("지역별 시간 합계, 순위와 미수집 구분",()=>{
  const rows=[{region:"A",hour:1,mwh:2},{region:"B",hour:1,mwh:"3"},{region:"B",hour:2,mwh:0},{region:"A",hour:2,mwh:1.5},{region:"A",hour:1,mwh:2},{region:"B",hour:3,mwh:-4},{region:"B",hour:4,mwh:null},{region:"B",hour:0,mwh:100}];
  const sorted=summarizeRegions(rows);
  assert.equal(sorted[0].region,"A");assert.equal(sorted[0].total,3.5);assert.equal(sorted[0].hours,2);
  assert.equal(sorted[0].values[2],null);assert.equal(sorted[1].total,3);assert.equal(sorted[1].values[1],0);assert.equal(sorted[1].hours,2);
});
test("자료가 없으면 빈 결과를 반환하고 음수 발전량은 거부한다",()=>{
  assert.deepEqual(summarizeRegions([]),[]);
  assert.throws(()=>mwhToKwh(-1));
});
test("에너지 장바구니 실제 소비량",()=>{
  assert.equal(cartEnergy({ramen:10,coffee:10}),3);
  assert.equal(cartEnergy({forest:10,unknown:1,ramen:-3}),0);
});
