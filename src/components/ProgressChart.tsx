type Point = { number: number; indexBefore: number; indexAfter: number; sudsAfter: number };

export default function ProgressChart({
  baseline,
  sessions,
  total = 16,
  height = 280,
}: {
  baseline: number;
  sessions: Point[];
  total?: number;
  height?: number;
}) {
  const W = 640;
  const H = height;
  const pad = { l: 40, r: 16, t: 16, b: 32 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const maxX = Math.max(total, sessions.length, 4);
  const x = (n: number) => pad.l + (n / maxX) * iw;
  const y = (v: number) => pad.t + ih - (v / 100) * ih;

  const after = [{ n: 0, v: baseline }, ...sessions.map((s) => ({ n: s.number, v: s.indexAfter }))];
  const path = after.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.n).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ");
  const area = `${path} L${x(after[after.length - 1].n).toFixed(1)},${y(0)} L${x(0)},${y(0)} Z`;
  const before = sessions.map((s, i) => `${i === 0 ? "M" : "L"}${x(s.number).toFixed(1)},${y(s.indexBefore).toFixed(1)}`).join(" ");
  const sudsLine = sessions.map((s, i) => `${i === 0 ? "M" : "L"}${x(s.number).toFixed(1)},${y(s.sudsAfter * 10).toFixed(1)}`).join(" ");
  const ticks = [0, 25, 50, 75, 100];

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Narahatlıq indeksinin seanslar üzrə dinamikası">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth="1" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#64748b">
              {t}%
            </text>
          </g>
        ))}
        {Array.from({ length: maxX + 1 }, (_, n) => n)
          .filter((n) => n === 0 || n % (maxX > 12 ? 2 : 1) === 0)
          .map((n) => (
            <text key={n} x={x(n)} y={H - 10} textAnchor="middle" fontSize="11" fill="#64748b">
              {n === 0 ? "Giriş" : n}
            </text>
          ))}
        <line x1={pad.l} x2={W - pad.r} y1={y(baseline * 0.2)} y2={y(baseline * 0.2)} stroke="#10b981" strokeDasharray="4 4" />
        <text x={W - pad.r} y={y(baseline * 0.2) - 4} textAnchor="end" fontSize="10" fill="#059669">
          Hədəf zonası (ilkin göstəricinin 20%-i)
        </text>
        <path d={area} fill="url(#areaGrad)" />
        {before && <path d={before} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />}
        {sudsLine && <path d={sudsLine} fill="none" stroke="#f59e0b" strokeWidth="1.5" />}
        <path d={path} fill="none" stroke="#0d9488" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {after.map((p) => (
          <g key={p.n}>
            <circle cx={x(p.n)} cy={y(p.v)} r="5" fill="#fff" stroke="#0d9488" strokeWidth="2.5" />
            <text x={x(p.n)} y={y(p.v) - 10} textAnchor="middle" fontSize="10" fontWeight="600" fill="#0f766e">
              {p.v}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-0.5 w-5 bg-teal-600" /> Seans sonu indeks
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-0.5 w-5 border-t-2 border-dashed border-slate-400" /> Seans əvvəli indeks
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-0.5 w-5 bg-amber-500" /> SUDS (×10)
        </span>
      </div>
    </div>
  );
}
