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
  try{
    await import("../public/monitoring/app.mjs");
    ids.get("normal").handlers.click();
    assert.equal(ids.get("overall").textContent,"정상");
    assert.equal(ids.get("results").children.filter(c=>c.className==="card ok").length,3);
    ids.get("abnormal").handlers.click();
    assert.equal(ids.get("overall").textContent,"경고");
    assert.equal(ids.get("results").children.filter(c=>c.className==="card warning").length,3);
    assert.equal(ids.get("export").disabled,false);
    ids.get("url").value="https://example.supabase.co";
    ids.get("key").value="sb_publishable_test";
    globalThis.fetch=async()=>new Response("",{status:403});
    await ids.get("connection").handlers.submit({preventDefault(){}});
    assert.equal(ids.get("overall").textContent,"확인 불가");
    assert.equal(ids.get("results").children.filter(c=>c.className==="card unknown").length,3);
    assert.match(ids.get("message").textContent,/403/);
  }finally{globalThis.fetch=oldFetch;delete globalThis.document;}
});
