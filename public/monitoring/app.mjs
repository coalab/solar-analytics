import {evaluate,unavailable} from "./checks.mjs";
import {readService} from "./source.mjs";
import {demo} from "./demo.mjs";
const $ = id => document.getElementById(id);
const make = (tag, text, cls) => {const element=document.createElement(tag);element.textContent=text;if(cls)element.className=cls;return element;};
const labels={ok:"정상",warning:"경고",unknown:"확인 불가"};
let report=null, serial=0;
function draw(checks, data, mode) {
  const now = new Date();
  const overall = checks.some(c=>c.status==="warning")?"경고":checks.some(c=>c.status==="unknown")?"확인 불가":"정상";
  $("overall").textContent=overall;
  $("latest").textContent=data?.latestDate??"—";
  $("count").textContent=data?data.rows.length+"건":"—";
  $("time").textContent=now.toLocaleString("ko-KR",{timeZone:"Asia/Seoul"});
  $("mode").textContent=mode;
  $("results").replaceChildren();
  for (const c of checks) {
    const card=make("article","","card "+c.status);
    const head=make("div","","card-head");
    head.append(make("h3",c.title),make("span",labels[c.status],"badge "+c.status));
    card.append(head,make("div",c.value,"metric"),make("p","정상: "+c.normal,"criterion"),make("p","경고: "+c.warning),make("h4","원인 / 해석"),make("p",c.cause),make("h4","개선 / 대응 방법"),make("p",c.action));
    if(c.details.length){const list=make("ul","");for(const line of c.details) list.append(make("li",line));card.append(list);}
    $("results").append(card);
  }
  report={mode,checkedAt:now.toISOString(),latestDate:data?.latestDate??null,rowCount:data?.rows.length??null,overall,checks};
  $("export").disabled=false;
}
function showDemo(abnormal) {
  serial++; $("live").disabled=false;
  const data=demo(abnormal);
  draw(evaluate(data),data,abnormal?"테스트 · 비정상":"테스트 · 정상");
  $("message").textContent="가상 데이터를 사용한 테스트입니다. 실제 운영 상태가 아닙니다.";
}
$("normal").addEventListener("click",()=>showDemo(false));
$("abnormal").addEventListener("click",()=>showDemo(true));
async function checkLive() {
  const id=++serial;
  $("live").disabled=true;$("message").textContent="실제 Supabase 데이터를 조회하고 있습니다…";
  $("results").replaceChildren(); $("overall").textContent="점검 중"; $("latest").textContent="—"; $("count").textContent="—"; $("time").textContent="—"; $("mode").textContent="실제 데이터 조회 중"; $("export").disabled=true; report=null;
  try {const {url,key}=await readConfig();const data=await readService(url,key);if(id!==serial)return;
    draw(evaluate(data),data,"실제 서비스 데이터");$("message").textContent="공개 읽기 데이터 조회가 완료되었습니다.";
  } catch(error) {if(id!==serial)return;
    // Do not show network exceptions which might include URL or key.
    const reason=error instanceof Error && /^(서비스 연결 설정이 없습니다\.|Supabase 조회 실패 \(HTTP \d+\)|공개 anon 또는 publishable 키만 사용할 수 있습니다\.|https:\/\/프로젝트\.supabase\.co 형식의 프로젝트 URL만 입력하세요\.|데이터 응답 형식 오류|거래일 응답 오류|일별 조회 상한 초과: 부분 데이터를 평가하지 않습니다\.)$/.test(error.message) ? error.message : "연결 또는 응답 오류";
    draw(unavailable(reason),null,"실제 데이터 · 조회 실패");$("message").textContent=reason;
  } finally {if(id===serial)$("live").disabled=false;}
}
async function readConfig() {
  const response=await fetch("./config.json",{cache:"no-store"});
  const config=response.ok?await response.json():{};
  if(!config.url||!config.key) throw new Error("서비스 연결 설정이 없습니다.");
  return config;
}
$("live").addEventListener("click",checkLive);
$("export").addEventListener("click",()=>{
  if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download="solar-monitoring-"+Date.now()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
checkLive();
