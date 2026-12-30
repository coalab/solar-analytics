"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { loadGeneration, type State } from "@/lib/generation";
import { activities, summarizeRegions, mwhToKwh, countActivity, cartEnergy } from "@/lib/playground.mjs";
import styles from "./playground.module.css";

const fmt = (n: number, digits = 1) => n.toLocaleString("ko-KR", {maximumFractionDigits:digits});
const playgroundHref = (date: string, region: string) => `/playground/?date=${encodeURIComponent(date)}&region=${encodeURIComponent(region)}`;

export default function Playground() {
  const params = useSearchParams();
  const requestedDate = params.get("date") ?? "";
  const requestedRegion = params.get("region") ?? "";
  const [loaded, setLoaded] = useState<{requested: string; state: State} | null>(null);

  useEffect(() => {
    let stale = false;
    loadGeneration(requestedDate)
      .then(state => { if (!stale) setLoaded({requested:requestedDate, state}); })
      .catch(() => { if (!stale) setLoaded({requested:requestedDate, state:{notice:"발전량 조회에 실패했습니다. 잠시 후 다시 시도해 주세요."}}); });
    return () => { stale = true; };
  }, [requestedDate]);

  if (!loaded || loaded.requested !== requestedDate) return <p className={styles.panel} role="status">☀️ 실제 발전량을 불러오는 중…</p>;
  const state = loaded.state;
  if ("notice" in state) return <section className={styles.panel}><p role="status">{state.notice}</p><Link href="/playground/">최신 수집 자료 조회</Link></section>;
  const ranking = summarizeRegions(state.data);
  const choice = ranking.find(r => r.region === requestedRegion) ?? ranking[0];
  return (
    <>
      <form className={`${styles.panel} ${styles.filters}`} action="/playground/" key={`${state.date}:${choice?.region ?? ""}`}>
        <label>발전 날짜<input name="date" type="date" defaultValue={state.date} required /></label>
        <label>지역<select name="region" defaultValue={choice?.region ?? ""} disabled={!choice}>
          {ranking.length ? ranking.map(r => <option key={r.region}>{r.region}</option>) : <option value="">자료 없음</option>}
        </select></label>
        <button type="submit">🔍 햇빛 조회</button>
        <Link href="/playground/">최신 수집일</Link>
      </form>
      {choice ? <Experience key={`${state.date}:${choice.region}`} date={state.date} choice={choice} ranking={ranking} /> : <section className={styles.panel}><h2>해당 날짜의 자료가 없습니다.</h2><p>공공데이터 공개가 늦을 수 있습니다. 다른 날짜 또는 최신 수집일을 선택하세요.</p></section>}
    </>
  );
}

type Region = ReturnType<typeof summarizeRegions>[number];

function Experience({date,choice,ranking}:{date:string;choice:Region;ranking:Region[]}) {
  const energy=mwhToKwh(choice.total);
  const rank=ranking.findIndex(r=>r.region===choice.region)+1;
  const max=Math.max(1,...choice.values.map(v=>v??0));
  const nationwide=ranking.reduce((sum,r)=>sum+r.total,0);
  return (
    <>
      <section className={styles.summary}>
        <div className={styles.energy}>
          <span>{date} · {choice.region}</span>
          <h2>수집된 하루 발전량</h2>
          <strong>{fmt(choice.total,3)} <small>MWh</small></strong>
          <p>{fmt(energy,2)} kWh · {rank}위 / {ranking.length}개 조회 지역</p>
          <span className={styles.coverage}>시간 자료 {choice.hours}/24 {choice.hours<24?"· 일부 시간 미수집":""}</span>
        </div>
        <div className={styles.panel}>
          <h2>시간별 햇빛 에너지</h2>
          <div className={styles.chart} role="img" aria-label="시간별 발전량, 수집 누락은 회색">
            {choice.values.map((v,i)=><div key={i} className={v===null?styles.missingBar:styles.bar} style={{height:`${v===null?6:Math.max(2,v/max*100)}%`}} title={`${i+1}시 · ${v===null?"미수집":fmt(v,3)+" MWh"}`} />)}
          </div>
          <div className={styles.chartAxis}><span>1시</span><span>12시</span><span>24시</span></div>
          <p className={styles.note}>회색은 미수집 시간입니다. 합계는 수집된 유효 값만 더합니다.</p>
        </div>
      </section>
      <section className={styles.panel}>
        <h2>🗺️ 지역별 햇빛 순위</h2>
        <p className={styles.note}>조회 지역 합계 {fmt(nationwide,3)} MWh · 지역을 선택하면 아래 체험 결과도 함께 변경됩니다.</p>
        <div className={styles.regions}>
          {ranking.map((r,i)=><Link href={playgroundHref(date,r.region)} key={r.region} className={`${styles.region} ${r.region===choice.region?styles.selected:""}`} aria-current={r.region===choice.region?"true":undefined}>
            <div className={styles.regionLabel}><b>{i+1}. {r.region}</b><span>{fmt(r.total,2)} MWh</span></div>
            <div className={styles.track}><i style={{width:`${ranking[0].total?100*r.total/ranking[0].total:0}%`}} /></div>
            <small>{r.hours}/24시간 수집</small>
          </Link>)}
        </div>
        <p className={styles.note}>자료가 일부 누락되면 순위가 달라질 수 있습니다. 발전량 순위는 설비 규모나 발전 효율 순위가 아닙니다.</p>
      </section>
      <PlaygroundSections date={date} choice={choice} ranking={ranking}/>
      <Link className={styles.back} href={`/?date=${encodeURIComponent(date)}&region=${encodeURIComponent(choice.region)}`}>← 같은 날짜·지역의 발전량 분석 보기</Link>
    </>
  );
}

/** 홈 화면과 놀이터 페이지가 함께 쓰는 체험 영역 */
export function PlaygroundSections({date,choice,ranking}:{date:string;choice:Region;ranking:Region[]}) {
  const energy=mwhToKwh(choice.total);
  return (
    <>
      <RegionalCompare date={date} choice={choice} ranking={ranking}/>
      <section>
        <h2 className={styles.heading}>🌈 {choice.region} 햇빛으로 즐기는 10가지 체험</h2>
        <p className={styles.note}>각 값은 같은 발전량 전체를 한 가지 활동에 사용한다고 가정한 별도 환산값입니다.</p>
        <div className={styles.cards}>
          {activities.map(a=><article key={a.id} className={`${styles.activity} ${styles[a.color]}`}>
            <div className={styles.icon} aria-hidden="true">{a.icon}</div>
            <h3>{a.name}</h3>
            <strong>{fmt(countActivity(energy,a),a.compare?1:0)}</strong>
            <b>{a.unit}</b><small>{a.note}</small>
          </article>)}
        </div>
      </section>
      <EnergyCart energy={energy}/>
      <details className={styles.panel}>
        <summary>계산 방법과 가정값</summary>
        <p><b>발전량(kWh) = 실제 발전량(MWh) × 1,000</b></p>
        <p>가능한 횟수 = 발전량(kWh) ÷ 활동 1회 소비량(kWh). 실제 소비전력 및 충전 효율에 따라 달라집니다. 나무 흡수량 비교는 가정 배출계수를 적용한 교육용 비유이며 실제 탄소 감축량을 보장하지 않습니다.</p>
      </details>
    </>
  );
}

/** 어느 지역이 몇 배 많은지 한 문장으로 */
function verdict(a:Region,b:Region) {
  const [win,lose]=a.total>=b.total?[a,b]:[b,a];
  if (win.total===lose.total) return "두 지역의 발전량이 같아요.";
  const gap=`${fmt(win.total-lose.total,1)} MWh`;
  return lose.total>0?`🏆 ${win.region} 승! ${lose.region}의 ${fmt(win.total/lose.total,1)}배 (${gap} 더 많음)`:`🏆 ${win.region} 승! ${gap} 더 많음`;
}

function RegionalCompare({date,choice,ranking}:{date:string;choice:Region;ranking:Region[]}) {
  const others=ranking.filter(r=>r.region!==choice.region);
  const [target,setTarget]=useState(others[0]?.region??"");
  const other=others.find(r=>r.region===target);
  if (!others.length) return null;
  const ramen=activities[0];
  return <section className={styles.panel}>
    <h2>⚔️ 지역 햇빛 대결</h2>
    <label className={styles.compareLabel}>{choice.region}의 대결 상대 지역<select value={target} onChange={e=>setTarget(e.target.value)}>{others.map(r=><option key={r.region}>{r.region}</option>)}</select></label>
    {other&&<>
      <p className={styles.verdict}>{verdict(choice,other)}</p>
      <div className={styles.duel}>{[choice,other].map(r=><div key={r.region} className={styles.duelItem}>
        <b>{r.region}</b><strong>{fmt(r.total,1)} MWh</strong>
        <div className={styles.duelBar} aria-hidden="true"><i style={{width:`${Math.max(0,100*r.total/(Math.max(choice.total,other.total)||1))}%`}}/></div>
        <span>🍜 라면 {fmt(countActivity(mwhToKwh(r.total),ramen),0)}개</span><small>{r.hours}/24시간 수집</small>
      </div>)}</div>
    </>}
    <p className={styles.note}>{date} 동일 날짜의 수집 발전량을 비교합니다.</p>
  </section>;
}

function EnergyCart({energy}:{energy:number}) {
  const [cart,setCart]=useState<Record<string,number>>({});
  const [activity,setActivity]=useState("ramen");
  const [qty,setQty]=useState("1");
  const [notice,setNotice]=useState("");
  const used=cartEnergy(cart);
  const left=Math.max(0,energy-used);
  function add() {
    const n=Number(qty);const item=activities.find(a=>a.id===activity&&!a.compare);
    if(!item || !Number.isSafeInteger(n)||n<=0||!Number.isSafeInteger((cart[activity]??0)+n)){setNotice("1 이상의 안전한 정수 수량을 입력하세요.");return;}
    if(n*item.cost>left+1e-8){setNotice("남은 발전량이 부족해요. 수량을 줄여 주세요.");return;}
    setCart({...cart,[activity]:(cart[activity]??0)+n});setNotice("");
  }
  return <section className={styles.panel}>
    <h2>🛒 햇빛 장바구니</h2>
    <p className={styles.note}>실제 발전량을 여러 활동에 나누어 사용해 보세요.</p>
    <div className={styles.budget}><span>남은 에너지</span><strong>{fmt(left,2)} kWh</strong><div className={styles.track}><i style={{width:`${energy?Math.min(100,100*used/energy):0}%`}} /></div><small>{fmt(used,2)} / {fmt(energy,2)} kWh 사용</small></div>
    <div className={styles.filters}>
      <label>활동<select value={activity} onChange={e=>setActivity(e.target.value)}>{activities.filter(a=>!a.compare).map(a=><option value={a.id} key={a.id}>{a.icon} {a.name} ({a.unit})</option>)}</select></label>
      <label>수량<input type="number" min="1" step="1" value={qty} onChange={e=>setQty(e.target.value)}/></label>
      <button type="button" onClick={add}>담기 +</button>
      <button type="button" className={styles.reset} onClick={()=>{setCart({});setNotice("");}}>비우기</button>
    </div>
    <p role="status" className={styles.notice}>{notice}</p>
    <ul className={styles.cartList}>{Object.entries(cart).map(([id,n])=>{const a=activities.find(x=>x.id===id)!;return <li key={id}><span>{a.icon} {a.name} × {fmt(n,0)}</span><span>{fmt(a.cost*n,2)} kWh</span><button type="button" className={styles.reset} onClick={()=>{const next={...cart};delete next[id];setCart(next);setNotice("");}}>삭제</button></li>})}</ul>
  </section>;
}
