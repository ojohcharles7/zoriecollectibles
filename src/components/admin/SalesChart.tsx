"use client";

import { useId, useMemo, useRef, useState } from "react";
import { naira } from "@/lib/format";

export type MonthlyPoint = {
  label: string;
  full: string;
  revenue: number;
  orders: number;
};

type P = { x: number; y: number };

const W = 760;
const H = 300;
const M = { top: 22, right: 18, bottom: 34, left: 58 };
const INNER_W = W - M.left - M.right;
const INNER_H = H - M.top - M.bottom;

function smoothPath(points: P[]) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function niceCeil(value: number) {
  if (value <= 0) return 1;
  const exp = Math.floor(Math.log10(value));
  const f = value / 10 ** exp;
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nf * 10 ** exp;
}

function compactNaira(n: number) {
  if (n >= 1_000_000) return `₦${Math.round(n / 100_000) / 10}m`;
  if (n >= 1_000) return `₦${Math.round(n / 1_000)}k`;
  return `₦${Math.round(n)}`;
}

export function SalesChart({ data }: { data: MonthlyPoint[] }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const { revPoints, ordPoints, revTicks } = useMemo(() => {
    const maxRevenue = niceCeil(Math.max(1, ...data.map((d) => d.revenue)));
    const maxOrders = Math.max(1, ...data.map((d) => d.orders)) * 1.1;
    const step = Math.max(1, data.length - 1);
    const rev = data.map((d, i) => ({
      x: M.left + (i / step) * INNER_W,
      y: M.top + INNER_H - (d.revenue / maxRevenue) * INNER_H,
    }));
    const ord = data.map((d, i) => ({
      x: M.left + (i / step) * INNER_W,
      y: M.top + INNER_H - (d.orders / maxOrders) * INNER_H,
    }));
    const ticks = Array.from({ length: 5 }, (_, i) => {
      const value = maxRevenue - (maxRevenue / 4) * i;
      return { value, y: M.top + (INNER_H / 4) * i };
    });
    return { revPoints: rev, ordPoints: ord, revTicks: ticks };
  }, [data]);

  const revenueLine = smoothPath(revPoints);
  const ordersLine = smoothPath(ordPoints);
  const areaLine = revenueLine
    ? `${revenueLine} L ${revPoints[revPoints.length - 1].x} ${M.top + INNER_H} L ${revPoints[0].x} ${M.top + INNER_H} Z`
    : "";

  const activePoint =
    active !== null
      ? { rev: revPoints[active], ord: ordPoints[active], datum: data[active] }
      : null;

  function handleMove(event: React.PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W;
    const raw = ((x - M.left) / INNER_W) * (data.length - 1);
    const idx = Math.min(data.length - 1, Math.max(0, Math.round(raw)));
    setActive(idx);
  }

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto select-none touch-none"
        role="img"
        aria-label="Monthly revenue and orders chart"
        onPointerMove={handleMove}
        onPointerLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id={`rev-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b8912f" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#d2b48c" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#d2b48c" stopOpacity="0" />
          </linearGradient>
        </defs>

        {revTicks.map((tick) => (
          <g key={tick.value}>
            <line
              x1={M.left}
              x2={W - M.right}
              y1={tick.y}
              y2={tick.y}
              stroke="rgb(var(--c-edge-soft))"
              strokeDasharray="3 6"
            />
            <text
              x={M.left - 10}
              y={tick.y + 3}
              textAnchor="end"
              style={{ fill: "rgb(var(--c-muted))", fontSize: 10 }}
            >
              {compactNaira(tick.value)}
            </text>
          </g>
        ))}

        {areaLine && (
          <path d={areaLine} fill={`url(#rev-${uid})`} className="chart-area" />
        )}

        <path
          d={ordersLine}
          fill="none"
          stroke="rgb(var(--c-forest-ink))"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.55"
          pathLength={1}
          className="chart-line chart-line-alt"
        />
        <path
          d={revenueLine}
          fill="none"
          stroke="#b8912f"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={1}
          className="chart-line"
        />

        {data.map((d, i) => (
          <text
            key={`${d.label}-${i}`}
            x={revPoints[i]?.x}
            y={H - 10}
            textAnchor="middle"
            style={{ fill: "rgb(var(--c-muted))", fontSize: 10 }}
          >
            {d.label}
          </text>
        ))}

        {activePoint && (
          <>
            <line
              x1={activePoint.rev.x}
              x2={activePoint.rev.x}
              y1={M.top}
              y2={M.top + INNER_H}
              stroke="rgb(var(--c-edge))"
              strokeDasharray="4 4"
            />
            <circle
              cx={activePoint.ord.x}
              cy={activePoint.ord.y}
              r="5"
              fill="rgb(var(--c-surface))"
              stroke="rgb(var(--c-forest-ink))"
              strokeWidth="2.5"
            />
            <circle
              cx={activePoint.rev.x}
              cy={activePoint.rev.y}
              r="5.5"
              fill="rgb(var(--c-surface))"
              stroke="#b8912f"
              strokeWidth="3"
            />
          </>
        )}
      </svg>

      {activePoint && (
        <div
          className="chart-tooltip pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl bg-forest-dark px-3 py-2 text-cream shadow-xl"
          style={{
            left: `${Math.min(90, Math.max(10, (activePoint.rev.x / W) * 100))}%`,
            top: `${(Math.min(activePoint.rev.y, activePoint.ord.y) / H) * 100}%`,
            transform: "translate(-50%, -115%)",
          }}
        >
          <div className="text-[10px] uppercase tracking-[0.14em] text-cream/65">
            {activePoint.datum.full}
          </div>
          <div className="mt-0.5 text-sm font-semibold">{naira(activePoint.datum.revenue)}</div>
          <div className="text-[11px] text-cream/75">
            {activePoint.datum.orders} order{activePoint.datum.orders === 1 ? "" : "s"}
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between px-1 text-[10px] uppercase tracking-[0.12em] text-muted">
        <span>Peak revenue {compactNaira(Math.max(0, ...data.map((d) => d.revenue)))}</span>
        <span className="flex items-center gap-3 normal-case tracking-normal">
          <span className="flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-gold" /> Revenue
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-2 w-2 rounded-full bg-forest-dark/60" /> Orders
          </span>
        </span>
      </div>
    </div>
  );
}
