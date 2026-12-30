import test from "node:test";
import assert from "node:assert/strict";
import {evaluate,unavailable,koreanDate} from "../public/monitoring/checks.mjs";
import {demo} from "../public/monitoring/demo.mjs";
import {readService,validateConnection} from "../public/monitoring/source.mjs";
const now=new Date("2026-12-30T08:00:00Z");
const statuses=r=>r.map(x=>x.status);
const normal=()=>demo(false,now);
test("normal service: all three pass incl. nighttime zero",()=>assert.deepEqual(statuses(evaluate(normal())),["ok","ok","ok"]));
test("abnormal demo: all three warn incl. whole region missing",()=>{
  const checks=evaluate(demo(true,now));
  assert.deepEqual(statuses(checks),["warning","warning","warning"]);
  assert.match(checks[1].details.join(" "),/제주/);
});
test("freshness exact 35 day boundary and expired next day",()=>{
  const data=normal();
  assert.equal(evaluate({...data,now:new Date(now.getTime()+14*86400000)})[0].status,"ok");
  assert.equal(evaluate({...data,now:new Date(now.getTime()+15*86400000)})[0].status,"warning");
});
test("future date warnings",()=>assert.equal(evaluate({...normal(),now:new Date("2026-12-01")})[0].status,"warning"));
test("empty database does not report normal",()=>assert.deepEqual(statuses(evaluate({latestDate:null,rows:[],now})),["warning","unknown","unknown"]));
test("empty latest date rows warns even if date is fresh",()=>assert.equal(evaluate({...normal(),rows:[]})[0].status,"warning"));
test("insufficient history warns",()=>assert.equal(evaluate({...normal(),history:[]})[1].status,"warning"));
test("one missing hour warns while valid zero remains valid",()=>{
  const data=normal();data.rows.pop();
  assert.deepEqual(statuses(evaluate(data)),["ok","warning","ok"]);
});
test("invalid values and time and duplicate warn",()=>{
  const d=normal();d.rows[0].mwh=null;d.rows[1].mwh="";d.rows[2].mwh=-1;d.rows[3].mwh="NaN";
  d.rows[4].hour=0;d.rows.push({...d.rows[6]});
  assert.match(evaluate(d)[2].value,/형식 5 \/ 중복 1/);
});
test("KST midnight",()=>assert.equal(koreanDate(new Date("2026-12-29T15:00:00Z")),"2026-12-30"));
test("connection failures never become healthy",()=>assert.deepEqual(statuses(unavailable()),["unknown","unknown","unknown"]));
const url="https://example.supabase.co",key="sb_publishable_test";
test("secret, user JWT and arbitrary host rejected",()=>{
  for(const [u,k] of [[url,"sb_secret_test"],[url,"x."+btoa('{"role":"service_role"}').replaceAll("=","")+".y"],["https://example.com",key]]) assert.throws(()=>validateConnection(u,k));
});
test("legacy anon accepted",()=>assert.equal(validateConnection(url,"x."+btoa('{"role":"anon"}').replaceAll("=","")+".y"),url));
test("REST adapter reads actual schema, paginates, uses GET only and evaluates",async()=>{
  const data=normal();const byDate=new Map([[data.latestDate,data.rows],...data.history.map(x=>[x.date,x.rows])]);
  const dates=[...byDate.keys()].sort().reverse();let count=0;
  const adapter=async (input,opts)=>{
    assert.equal(opts.method,"GET");assert.equal(opts.headers.apikey,key);assert.equal(opts.headers.Authorization,undefined);
    const u=new URL(input);assert.equal(u.pathname,"/rest/v1/regional_generation");const q=u.searchParams;
    const filter=q.get("trade_date");
    if(q.get("select")==="trade_date"){
      const date=dates.find(d=>!filter||d<filter.slice(3));return Response.json(date?[{trade_date:date}]:[]);
    }
    count++;
    const offset=Number(q.get("offset"));
    // simulate server cap smaller than requested
    return Response.json(byDate.get(filter.slice(3)).slice(offset,offset+20));
  };
  const result=await readService(url,key,adapter);
  assert.equal(result.rows.length,72);assert.equal(result.history.length,7);assert.ok(count>8);
  assert.deepEqual(statuses(evaluate({...result,now})),["ok","ok","ok"]);
});
test("REST HTTP failure propagates",async()=>assert.rejects(()=>readService(url,key,async()=>new Response("",{status:403})),/403/));
test("REST empty result",async()=>assert.deepEqual(await readService(url,key,async()=>Response.json([])),{latestDate:null,rows:[],history:[]}));
