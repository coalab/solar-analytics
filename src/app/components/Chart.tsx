export type Series = { name: string; color: string; values: number[] };

// values[i]는 i+1시 값
export default function Chart({ series }: { series: Series[] }) {
  const max = Math.max(...series.flatMap((s) => s.values), 0) || 1;
  const x = (i: number) => 40 + (i * 660) / 23;
  const y = (v: number) => 220 - (v / max) * 200;
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox="0 0 710 245" role="img" aria-label="시간별 발전량 그래프">
        <line x1="40" y1="220" x2="700" y2="220" stroke="#d1d5db" />
        <text x="0" y="24" fontSize="12">{max.toFixed(max < 100 ? 1 : 0)}</text>
        {[1, 6, 12, 18, 24].map((h) => (
          <text key={h} x={x(h - 1)} y="238" fontSize="12" textAnchor="middle">{h}시</text>
        ))}
        {series.map((s) => (
          <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2.5"
            points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
        ))}
      </svg>
      <figcaption className="muted">
        {series.map((s) => (
          <span key={s.name} style={{ color: s.color, marginRight: 16 }}>● {s.name}</span>
        ))}
      </figcaption>
    </figure>
  );
}
