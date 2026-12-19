export function VolumeChart({ data }: { data: { label: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const w = 560, h = 160, gap = 6;
  const bw = (w - gap * (data.length - 1)) / data.length;
  return (
    <div className="mt-4 overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h + 22}`} className="min-w-[420px] w-full" role="img" aria-label={`Bar chart of new tickets per day. Busiest day had ${max} tickets.`}>
        {data.map((d, i) => {
          const bh = (d.count / max) * h;
          return (
            <g key={d.label} transform={`translate(${i * (bw + gap)},0)`}>
              <rect y={h - bh} width={bw} height={bh} rx={3} fill="#0E4B5A" />
              <text x={bw / 2} y={h - bh - 4} textAnchor="middle" fontSize="10" fill="#4A5663">{d.count}</text>
              <text x={bw / 2} y={h + 14} textAnchor="middle" fontSize="9" fill="#6B7785">{d.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
