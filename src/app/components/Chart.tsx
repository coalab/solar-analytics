export type Series = { name: string; color: string; values: number[] };

// values[i]는 i+1시 값
export default function Chart({ series }: { series: Series[] }) {
  const max = Math.max(...series.flatMap((s) => s.values), 0) || 1;
  const x = (i: number) => 40 + (i * 660) / 23;
  const y = (v: number) => 220 - (v / max) * 200;
  const line = (values: number[]) => values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox="0 0 720 245" role="img" aria-label="시간별 발전량 그래프">
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1="40" y1={y(max * t)} x2="700" y2={y(max * t)} stroke="#e5e7eb" />
            <text x="32" y={y(max * t) + 4} fontSize="11" fill="#6b7280" textAnchor="end">
              {(max * t).toFixed(max < 100 && t ? 1 : 0)}
            </text>
          </g>
        ))}
        {[1, 6, 12, 18, 24].map((h) => (
          <text key={h} x={x(h - 1)} y="238" fontSize="12" textAnchor="middle">{h}시</text>
        ))}
        {series.map((s) => (
          <g key={s.name}>
            {series.length === 1 && (
              <polygon fill={s.color} fillOpacity="0.18" points={`40,220 ${line(s.values)} 700,220`} />
            )}
            <polyline fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round"
              points={line(s.values)} />
            {s.values.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={s.color}>
                <title>{`${i + 1}시 · ${v.toFixed(1)}`}</title>
              </circle>
            ))}
          </g>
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
