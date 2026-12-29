/** "날짜,시간,kWh" CSV에서 해당 날짜의 24시간 값을 만든다. 없으면 null. */
export function hourlyFromCsv(text, date) {
  const values = Array(24).fill(0);
  let found = false;
  for (const line of text.split(/\r?\n/)) {
    const [d, h, kwh] = line.split(",").map((c) => c.trim());
    const hour = Number(h);
    if (d !== date || !Number.isInteger(hour) || hour < 1 || hour > 24) continue;
    if (!kwh || !Number.isFinite(Number(kwh))) continue;
    values[hour - 1] += Number(kwh);
    found = true;
  }
  return found ? values : null;
}

/** 하루 합계 대비 시간별 비중(%). 규모가 달라도 모양을 비교할 수 있다. */
export function share(values) {
  const total = values.reduce((a, b) => a + b, 0);
  return values.map((v) => (total ? (v / total) * 100 : 0));
}
