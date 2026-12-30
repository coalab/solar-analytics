import { koreanDate } from "./checks.mjs";
export function demo(abnormal = false, now = new Date()) {
  const date = days => koreanDate(new Date(now.getTime()-days*86400000));
  const latestDate = date(abnormal ? 48 : 21);
  const make = d => ["경기","전남","제주"].flatMap(region => Array.from({length:24}, (_,i) =>
    ({trade_date:d,region,hour:i+1,mwh: i<6 || i>18 ? 0 : 12+i})));
  let rows = make(latestDate);
  if (abnormal) {
    rows = rows.filter(r=>r.region!=="제주" && !(r.region==="경기" && r.hour===12));
    rows[0].mwh = -20;
  }
  const history = Array.from({length:7},(_,i)=>{const d=date((abnormal?48:21)+i+1);return {date:d,rows:make(d)};});
  return {latestDate,rows,history,now};
}
