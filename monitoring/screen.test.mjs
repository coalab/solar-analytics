// Dependency-free DOM contract test. This verifies interaction/render logic, not layout.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
class Element {
  constructor(){this.children=[];this.handlers={};this.textContent="";this.value="";this.className="";this.disabled=false;}
  addEventListener(event,fn){this.handlers[event]=fn;}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  click(){}
}
test("admin screen renders demos, then does not retain stale success on failed connection",async()=>{
  const html=readFileSync(new URL("../public/monitoring/index.html",import.meta.url),"utf8");
  const ids=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
  globalThis.document={getElementById:id=>ids.get(id),createElement:()=>new Element()};
  const oldFetch=globalThis.fetch;
  const config={url:"https://example.supabase.co",key:"sb_publishable_test"};
  const calls=[];
  globalThis.fetch=async url=>{calls.push(String(url));return String(url)==="./config.json"?Response.json(config):Response.json([]);};
  const settle=()=>new Promise(resolve=>setTimeout(resolve,20));
  try{
    await import("../public/monitoring/app.mjs");
    await settle();
    // 페이지를 열면 입력 없이 실제 데이터를 조회한다
    assert.equal(calls[0],"./config.json");
    assert.match(calls[1],/regional_generation/);
    assert.equal(ids.get("mode").textContent,"실제 서비스 데이터");
    ids.get("normal").handlers.click();
    assert.equal(ids.get("overall").textContent,"정상");
    assert.equal(ids.get("results").children.filter(c=>c.className==="card ok").length,3);
    ids.get("abnormal").handlers.click();
    assert.equal(ids.get("overall").textContent,"경고");
    assert.equal(ids.get("results").children.filter(c=>c.className==="card warning").length,3);
    assert.equal(ids.get("export").disabled,false);
    globalThis.fetch=async url=>String(url)==="./config.json"?Response.json(config):new Response("",{status:403});
    await ids.get("live").handlers.click();
    assert.equal(ids.get("overall").textContent,"확인 불가");
    assert.equal(ids.get("results").children.filter(c=>c.className==="card unknown").length,3);
    assert.match(ids.get("message").textContent,/403/);
    globalThis.fetch=async()=>Response.json({});
    await ids.get("live").handlers.click();
    assert.match(ids.get("message").textContent,/연결 설정이 없습니다/);
  }finally{globalThis.fetch=oldFetch;delete globalThis.document;}
});
