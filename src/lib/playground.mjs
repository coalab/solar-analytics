/** 모든 체험값은 교육용 가정치. MWh → kWh 변환은 한 번만 수행한다. */
export const activities = [
  {id:"ramen", icon:"🍜", name:"라면 끓이기", unit:"봉지", cost:.2, note:"1봉지 0.20 kWh", color:"peach"},
  {id:"phone", icon:"📱", name:"스마트폰 충전", unit:"회", cost:.02, note:"1회 0.02 kWh", color:"sky"},
  {id:"car", icon:"🚙", name:"전기차 여행", unit:"km", cost:.18, note:"1 km 0.18 kWh", color:"mint"},
  {id:"pc", icon:"🎮", name:"게이밍 PC", unit:"시간", cost:.4, note:"1시간 0.40 kWh", color:"purple"},
  {id:"coffee", icon:"☕", name:"커피 만들기", unit:"잔", cost:.1, note:"1잔 0.10 kWh", color:"pink"},
  {id:"ac", icon:"❄️", name:"에어컨 사용", unit:"시간", cost:1.2, note:"1시간 1.20 kWh", color:"sky"},
  {id:"forest", icon:"🌳", name:"나무 흡수량 비교", unit:"그루·년 상당", cost:22/.45, note:"0.45 kg/kWh, 나무 22 kg/년 가정", color:"mint", compare:true},
  {id:"home", icon:"🏡", name:"에너지 마을", unit:"가구·일", cost:10, note:"1가구 하루 10 kWh", color:"yellow"},
  {id:"robot", icon:"🤖", name:"로봇 충전", unit:"회", cost:.05, note:"1회 0.05 kWh", color:"purple"},
  {id:"park", icon:"🎡", name:"미니 놀이공원", unit:"시간", cost:25, note:"가상 소형 시설 1시간 25 kWh", color:"peach"},
];
export function mwhToKwh(mwh) {
  if (!Number.isFinite(mwh) || mwh < 0) throw new Error("발전량은 0 이상의 숫자여야 합니다.");
  return mwh * 1000;
}
/** 지역-시간 중복 행은 마지막 값으로 정리. 미수집 시간은 null. */
export function summarizeRegions(rows) {
  const byRegion = new Map();
  for (const r of rows) {
    const region = typeof r.region === "string" ? r.region.trim() : "";
    const hour = Number(r.hour);
    const amount = r.mwh === null || r.mwh === undefined || r.mwh === "" ? NaN : Number(r.mwh);
    if (!region || !Number.isInteger(hour) || hour < 1 || hour > 24 || !Number.isFinite(amount) || amount < 0) continue;
    if (!byRegion.has(region)) byRegion.set(region, Array(24).fill(null));
    byRegion.get(region)[hour - 1] = amount;
  }
  return [...byRegion].map(([region, values]) => ({
    region, values, hours: values.filter(v => v !== null).length,
    total: values.reduce((acc, v) => acc + (v ?? 0), 0),
  })).sort((a,b) => b.total - a.total || a.region.localeCompare(b.region,"ko"));
}
export function countActivity(energy, item) {
  const value = energy / item.cost;
  return item.compare ? Math.floor(value * 10 + 1e-8) / 10 : Math.floor(value + 1e-8);
}
export function cartEnergy(cart) {
  return Object.entries(cart).reduce((sum,[id, count]) => {
    const a = activities.find(x => x.id === id && !x.compare);
    return sum + (a && Number.isSafeInteger(count) && count > 0 ? a.cost * count : 0);
  },0);
}
