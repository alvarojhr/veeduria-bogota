import { useState, type ReactNode } from "react";
import { useMeasure } from "../lib/useMeasure";
import { fmtMillonesCorto, fmtInt, fmtMes } from "../lib/format";

// ---------------------------------------------------------------------------
// utilidades
// ---------------------------------------------------------------------------
function niceMax(max: number): number {
  if (max <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  const n = max / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

function ticks(max: number, count = 4): number[] {
  const nm = niceMax(max);
  return Array.from({ length: count + 1 }, (_, i) => (nm / count) * i);
}

// ---------------------------------------------------------------------------
// Columnas agrupadas por año (una serie por localidad)
// ---------------------------------------------------------------------------
export interface Serie {
  name: string;
  color: string;
  values: number[];
}

export function GroupedColumns({
  categories,
  series,
  formatValue,
  height = 260,
  unit = "",
}: {
  categories: (string | number)[];
  series: Serie[];
  formatValue: (n: number) => string;
  height?: number;
  unit?: string;
}) {
  const { ref, width } = useMeasure();
  const [hover, setHover] = useState<{ ci: number; si: number } | null>(null);
  const padL = 52;
  const padR = 12;
  const padT = 14;
  const padB = 28;
  const w = Math.max(width, 280);
  const innerW = w - padL - padR;
  const innerH = height - padT - padB;
  const maxV = Math.max(1, ...series.flatMap((s) => s.values));
  const nm = niceMax(maxV);
  const groupW = innerW / categories.length;
  const barGap = 4;
  const barW = Math.min(
    34,
    (groupW * 0.62 - barGap * (series.length - 1)) / series.length,
  );
  const y = (v: number) => padT + innerH - (v / nm) * innerH;

  const ariaLabel =
    "Columnas agrupadas. " +
    series
      .map(
        (s) =>
          `${s.name}: ` +
          categories.map((c, i) => `${c}, ${formatValue(s.values[i] ?? 0)}`).join("; "),
      )
      .join(". ") +
    ".";

  return (
    <div ref={ref} className="w-full">
      <svg width={w} height={height} role="img" aria-label={ariaLabel} className="overflow-visible">
        <title>{ariaLabel}</title>
        {ticks(maxV).map((t, i) => (
          <g key={i}>
            <line
              x1={padL}
              x2={w - padR}
              y1={y(t)}
              y2={y(t)}
              stroke="var(--color-line)"
              strokeWidth={1}
              strokeDasharray={i === 0 ? "0" : "2 4"}
            />
            <text
              x={padL - 8}
              y={y(t) + 3}
              textAnchor="end"
              className="num"
              fontSize={10}
              fill="var(--color-muted)"
            >
              {t === 0 ? "0" : compact(t, unit)}
            </text>
          </g>
        ))}
        {categories.map((cat, ci) => {
          const gx = padL + groupW * ci + groupW / 2;
          const totalW = barW * series.length + barGap * (series.length - 1);
          const startX = gx - totalW / 2;
          return (
            <g key={ci}>
              {series.map((s, si) => {
                const v = s.values[ci] ?? 0;
                const bh = (v / nm) * innerH;
                const bx = startX + si * (barW + barGap);
                const isHover = hover?.ci === ci && hover?.si === si;
                return (
                  <g
                    key={si}
                    onMouseEnter={() => setHover({ ci, si })}
                    onMouseLeave={() => setHover(null)}
                  >
                    <rect
                      x={bx}
                      y={padT + innerH - bh}
                      width={barW}
                      height={Math.max(0, bh)}
                      rx={1.5}
                      fill={s.color}
                      opacity={isHover ? 1 : 0.82}
                      style={{
                        transformOrigin: `center ${padT + innerH}px`,
                        animation: `grow-bar 0.7s cubic-bezier(.2,.7,.3,1) ${ci * 70 + si * 35}ms backwards`,
                      }}
                    />
                    {isHover && (
                      <text
                        x={bx + barW / 2}
                        y={padT + innerH - bh - 6}
                        textAnchor="middle"
                        className="num"
                        fontSize={10.5}
                        fill="var(--color-paper)"
                      >
                        {formatValue(v)}
                      </text>
                    )}
                  </g>
                );
              })}
              <text
                x={gx}
                y={height - 9}
                textAnchor="middle"
                className="num"
                fontSize={11}
                fill="var(--color-paper-2)"
              >
                {cat}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );

  function compact(t: number, u: string) {
    return u === "$" ? fmtMillonesCorto(t) : fmtInt(t);
  }
}

// ---------------------------------------------------------------------------
// Serie temporal (área + línea) con tooltip
// ---------------------------------------------------------------------------
export function TimeArea({
  points,
  color = "var(--color-gold)",
  metric,
  formatValue,
  height = 240,
}: {
  points: { mes: string; contratos: number; valor: number }[];
  color?: string;
  metric: "contratos" | "valor";
  formatValue: (n: number) => string;
  height?: number;
}) {
  const { ref, width } = useMeasure();
  const [hi, setHi] = useState<number | null>(null);
  const padL = 48;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const w = Math.max(width, 280);
  const innerW = w - padL - padR;
  const innerH = height - padT - padB;
  const vals = points.map((p) => p[metric]);
  const maxV = Math.max(1, ...vals);
  const nm = niceMax(maxV);
  const x = (i: number) =>
    padL + (points.length <= 1 ? innerW / 2 : (innerW * i) / (points.length - 1));
  const y = (v: number) => padT + innerH - (v / nm) * innerH;

  const linePts = points.map((p, i) => `${x(i)},${y(p[metric])}`).join(" ");
  const areaPts = `${padL},${padT + innerH} ${linePts} ${x(points.length - 1)},${padT + innerH}`;
  const gid = `ta-${metric}`;
  const maxV2 = points.reduce((m, p) => Math.max(m, p[metric]), 0);
  const maxP = points.find((p) => p[metric] === maxV2);
  const ariaLabel =
    `Serie temporal de ${points.length} meses` +
    (points.length
      ? `, de ${fmtMes(points[0].mes)} a ${fmtMes(points[points.length - 1].mes)}. Máximo en ${maxP ? fmtMes(maxP.mes) : ""}: ${formatValue(maxV2)}.`
      : ".");

  return (
    <div ref={ref} className="w-full relative">
      <svg
        width={w}
        height={height}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHi(null)}
        onMouseMove={(e) => {
          const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const i = Math.round(((mx - padL) / innerW) * (points.length - 1));
          if (i >= 0 && i < points.length) setHi(i);
        }}
      >
        <title>{ariaLabel}</title>
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.32} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {ticks(maxV).map((t, i) => (
          <g key={i}>
            <line
              x1={padL}
              x2={w - padR}
              y1={y(t)}
              y2={y(t)}
              stroke="var(--color-line)"
              strokeDasharray={i === 0 ? "0" : "2 4"}
            />
            <text
              x={padL - 8}
              y={y(t) + 3}
              textAnchor="end"
              className="num"
              fontSize={10}
              fill="var(--color-muted)"
            >
              {metric === "valor" ? fmtMillonesCorto(t) : fmtInt(t)}
            </text>
          </g>
        ))}
        <polygon points={areaPts} fill={`url(#${gid})`} />
        <polyline
          points={linePts}
          fill="none"
          stroke={color}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {points.map((p, i) =>
          i % Math.ceil(points.length / 8) === 0 ? (
            <text
              key={i}
              x={x(i)}
              y={height - 8}
              textAnchor="middle"
              className="num"
              fontSize={9.5}
              fill="var(--color-muted)"
            >
              {fmtMes(p.mes)}
            </text>
          ) : null,
        )}
        {hi != null && (
          <g>
            <line
              x1={x(hi)}
              x2={x(hi)}
              y1={padT}
              y2={padT + innerH}
              stroke="var(--color-line-2)"
            />
            <circle cx={x(hi)} cy={y(points[hi][metric])} r={3.5} fill={color} />
          </g>
        )}
      </svg>
      {hi != null && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded border border-line-2 bg-ink-800 px-2.5 py-1.5 text-[11px] shadow-lg"
          style={{ left: x(hi), top: y(points[hi][metric]) - 8 }}
        >
          <div className="num text-paper-2">{fmtMes(points[hi].mes)}</div>
          <div className="num text-paper font-medium">{formatValue(points[hi][metric])}</div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Barras horizontales ordenadas (rankings)
// ---------------------------------------------------------------------------
export interface RankItem {
  label: string;
  value: number;
  sub?: ReactNode;
  color?: string;
  onClick?: () => void;
}

export function RankBars({
  items,
  formatValue,
  defaultColor = "var(--color-gold)",
}: {
  items: RankItem[];
  formatValue: (n: number) => string;
  defaultColor?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="flex flex-col">
      {items.map((it, i) => {
        const frac = it.value / max;
        const Wrapper = it.onClick ? "button" : "div";
        return (
          <Wrapper
            key={i}
            onClick={it.onClick}
            className={`group grid grid-cols-[20px_1fr_auto] items-center gap-3 px-1 py-2 text-left ${
              i > 0 ? "border-t border-line" : ""
            } ${it.onClick ? "cursor-pointer hover:bg-ink-850/60" : ""}`}
          >
            <span className="num text-[11px] text-muted-2 tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13.5px] text-paper">{it.label}</span>
              <span className="mt-1 block h-[5px] w-full rounded-full bg-ink-750 overflow-hidden">
                <span
                  className="block h-full rounded-full transition-all"
                  style={{
                    width: `${Math.max(3, frac * 100)}%`,
                    background: it.color ?? defaultColor,
                  }}
                />
              </span>
              {it.sub && <span className="mt-1 block text-[11.5px] text-muted">{it.sub}</span>}
            </span>
            <span className="num text-[13px] text-paper-2 tabular-nums whitespace-nowrap">
              {formatValue(it.value)}
            </span>
          </Wrapper>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dona de participación
// ---------------------------------------------------------------------------
export function Donut({
  slices,
  centerTop,
  centerBottom,
  size = 168,
}: {
  slices: { label: string; value: number; color: string }[];
  centerTop?: string;
  centerBottom?: string;
  size?: number;
}) {
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const r = size / 2;
  const stroke = 20;
  const radius = r - stroke / 2 - 2;
  const circ = 2 * Math.PI * radius;
  let acc = 0;
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} aria-hidden="true" className="shrink-0 -rotate-90">
        <circle cx={r} cy={r} r={radius} fill="none" stroke="var(--color-ink-750)" strokeWidth={stroke} />
        {slices.map((s, i) => {
          const frac = s.value / total;
          const dash = frac * circ;
          const el = (
            <circle
              key={i}
              cx={r}
              cy={r}
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-acc * circ}
              style={{ transition: "stroke-dasharray .6s ease" }}
            />
          );
          acc += frac;
          return el;
        })}
        {(centerTop || centerBottom) && (
          <g className="rotate-90" style={{ transformOrigin: "center" }}>
            {centerTop && (
              <text x={r} y={r - 2} textAnchor="middle" className="num" fontSize={20} fill="var(--color-paper)">
                {centerTop}
              </text>
            )}
            {centerBottom && (
              <text x={r} y={r + 15} textAnchor="middle" className="eyebrow" fontSize={10} fill="var(--color-muted)">
                {centerBottom}
              </text>
            )}
          </g>
        )}
      </svg>
      <ul className="flex flex-col gap-2 min-w-0">
        {slices.map((s, i) => (
          <li key={i} className="flex items-center gap-2 text-[12.5px]">
            <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ background: s.color }} />
            <span className="truncate text-paper-2">{s.label}</span>
            <span className="num ml-auto text-muted">
              {((s.value / total) * 100).toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Histograma vertical (distribución de valores)
// ---------------------------------------------------------------------------
export function Histogram({
  bins,
  color = "var(--color-gold)",
  height = 200,
}: {
  bins: { rango: string; contratos: number }[];
  color?: string;
  height?: number;
}) {
  const max = Math.max(1, ...bins.map((b) => b.contratos));
  const ariaLabel =
    "Distribución por rango de valor. " +
    bins.map((b) => `${b.rango}: ${fmtInt(b.contratos)} contratos`).join("; ") + ".";
  return (
    <div className="flex items-end gap-2" style={{ height }} role="img" aria-label={ariaLabel}>
      {bins.map((b, i) => (
        <div key={i} className="flex flex-1 flex-col items-center justify-end gap-2 group">
          <span className="num text-[11px] text-muted">
            {fmtInt(b.contratos)}
          </span>
          <div
            className="w-full rounded-t-sm"
            style={{
              height: `${(b.contratos / max) * (height - 44)}px`,
              background: color,
              opacity: 0.85,
              animation: `grow-bar .6s ease ${i * 50}ms backwards`,
              transformOrigin: "bottom",
            }}
          />
          <span className="text-[10px] leading-tight text-muted text-center h-7">{b.rango}</span>
        </div>
      ))}
    </div>
  );
}
