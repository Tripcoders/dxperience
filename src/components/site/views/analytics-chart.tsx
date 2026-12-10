"use client";

/**
 * AnalyticsChart — findings as graphs. A tiny dependency-free SVG chart
 * kit (bar / grouped / line / donut) drawn in the site's register:
 * hairline grids, ink bars with the accent for the winning series, and a
 * draw-in that runs once when the chart scrolls into view. Every chart is
 * responsive through its viewBox — mobile, tablet and desktop all get the
 * same drawing at their own width.
 */

import { useEffect, useRef, useState } from "react";
import type { ChartSpec } from "@/content/projects";

/* The site's ink + accent, as chart-safe constants. */
const INK = "rgb(10 10 12)";
const INK_SOFT = "rgba(10,10,12,0.32)";
const INK_FAINT = "rgba(10,10,12,0.14)";
const ACCENT = "rgb(0 83 255)"; // dx-accent, shared with the case sheet.

/** Draw-in gate — fires once when the chart enters the viewport. */
function useInView<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return { ref, seen };
}

const ease = "cubic-bezier(0.22, 1, 0.36, 1)";

/** A number compact enough for an axis tick ("1,400", "22%"). */
function tick(n: number, unit = "") {
  const v =
    Math.abs(n) >= 1000 ? n.toLocaleString("en-US") : String(Math.round(n * 10) / 10);
  return `${v}${unit}`;
}

/* ── Bar + grouped ─────────────────────────────────────────────── */

function BarChart({ spec, grouped }: { spec: ChartSpec; grouped?: boolean }) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const series = spec.series;
  const labels = spec.labels;
  const unit = spec.unit ?? "";
  const max =
    spec.series.length && spec.series[0].values.length
      ? Math.max(...series.flatMap((s) => s.values)) * 1.15
      : 1;

  const W = 640;
  const H = 300;
  const padL = 46;
  const padB = 44;
  const padT = 16;
  const plotW = W - padL - 12;
  const plotH = H - padB - padT;
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  const groupW = plotW / labels.length;
  const barW = grouped
    ? Math.min(20, (groupW - 14) / series.length)
    : Math.min(34, groupW * 0.5);

  return (
    <div ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.title} className="w-full">
        {/* grid + axis ticks */}
        {ticks.map((t, i) => {
          const y = padT + plotH - t * plotH;
          return (
            <g key={i}>
              <line x1={padL} x2={W - 12} y1={y} y2={y} stroke={INK_FAINT} strokeWidth={1} />
              <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize={10} fill={INK_SOFT}>
                {tick(max * t, unit)}
              </text>
            </g>
          );
        })}
        {/* bars */}
        {labels.map((label, li) => {
          const cx = padL + groupW * li + groupW / 2;
          return (
            <g key={label}>
              {series.map((s, si) => {
                const v = s.values[li] ?? 0;
                const h = (v / max) * plotH;
                const x = grouped
                  ? cx - ((series.length * barW + (series.length - 1) * 5) / 2) +
                    si * (barW + 5)
                  : cx - barW / 2;
                const fill = grouped
                  ? si === series.length - 1
                    ? ACCENT
                    : INK_FAINT
                  : ACCENT;
                return (
                  <rect
                    key={s.name}
                    x={x}
                    y={padT + plotH - h}
                    width={barW}
                    height={Math.max(2, h)}
                    rx={3}
                    fill={fill}
                    style={{
                      transformOrigin: `${x}px ${padT + plotH}px`,
                      transform: seen ? "scaleY(1)" : "scaleY(0)",
                      transition: `transform 0.9s ${ease} ${li * 0.06 + si * 0.05}s`,
                    }}
                  />
                );
              })}
              {/* value over the winning bar */}
              <text
                x={cx}
                y={padT + plotH - (Math.max(...series.map((s) => s.values[li] ?? 0)) / max) * plotH - 8}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={600}
                fill={INK}
                opacity={seen ? 1 : 0}
                style={{ transition: `opacity 0.5s ${ease} ${0.5 + li * 0.06}s` }}
              >
                {tick(Math.max(...series.map((s) => s.values[li] ?? 0)), unit)}
              </text>
              {/* category label */}
              <text
                x={cx}
                y={H - padB + 20}
                textAnchor="middle"
                fontSize={10.5}
                fill={INK_SOFT}
              >
                {label.length > 14 ? label.slice(0, 13) + "…" : label}
              </text>
            </g>
          );
        })}
        <line x1={padL} x2={W - 12} y1={padT + plotH} y2={padT + plotH} stroke={INK_SOFT} strokeWidth={1} />
      </svg>
      {/* legend */}
      {series.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5">
          {series.map((s, i) => (
            <span key={s.name} className="flex items-center gap-2">
              <span
                aria-hidden
                className="h-2 w-2 rounded-[2px]"
                style={{ background: i === series.length - 1 ? ACCENT : INK_FAINT }}
              />
              <span className="dx-label !text-[9px] text-dx-mute">{s.name}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Line ──────────────────────────────────────────────────────── */

function LineChart({ spec }: { spec: ChartSpec }) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const unit = spec.unit ?? "";
  const series = spec.series;
  const labels = spec.labels;
  const max =
    series.length && series[0].values.length
      ? Math.max(...series.flatMap((s) => s.values)) * 1.15
      : 1;

  const W = 640;
  const H = 300;
  const padL = 46;
  const padB = 44;
  const padT = 16;
  const plotW = W - padL - 20;
  const plotH = H - padB - padT;
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  const px = (i: number) => padL + (i / Math.max(1, labels.length - 1)) * plotW;
  const py = (v: number) => padT + plotH - (v / max) * plotH;

  return (
    <div ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.title} className="w-full">
        {ticks.map((t, i) => {
          const y = padT + plotH - t * plotH;
          return (
            <g key={i}>
              <line x1={padL} x2={W - 20} y1={y} y2={y} stroke={INK_FAINT} strokeWidth={1} />
              <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize={10} fill={INK_SOFT}>
                {tick(max * t, unit)}
              </text>
            </g>
          );
        })}
        {series.map((s, si) => {
          const pts = s.values.map((v, i) => `${px(i)},${py(v)}`).join(" ");
          const last = s.values[s.values.length - 1] ?? 0;
          return (
            <g key={s.name}>
              <polyline
                points={pts}
                fill="none"
                stroke={si === 0 ? ACCENT : INK_SOFT}
                strokeWidth={si === 0 ? 2.4 : 1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={si === 0 ? "none" : "5 5"}
                style={{
                  strokeDasharray: si === 0 ? "1000" : "5 5",
                  strokeDashoffset: si === 0 ? (seen ? 0 : 1000) : 0,
                  transition: si === 0 ? `stroke-dashoffset 1.4s ${ease} 0.15s` : "none",
                }}
              />
              {s.values.map((v, i) => (
                <circle
                  key={i}
                  cx={px(i)}
                  cy={py(v)}
                  r={si === 0 ? 3.4 : 2.4}
                  fill="#fff"
                  stroke={si === 0 ? ACCENT : INK_SOFT}
                  strokeWidth={2}
                  opacity={seen ? 1 : 0}
                  style={{ transition: `opacity 0.4s ${ease} ${0.3 + i * 0.07}s` }}
                />
              ))}
              <text
                x={px(s.values.length - 1) + 8}
                y={py(last) + 3.5}
                fontSize={10}
                fontWeight={600}
                fill={si === 0 ? ACCENT : INK_SOFT}
              >
                {tick(last, unit)}
              </text>
            </g>
          );
        })}
        {labels.map((l, i) => (
          <text key={l + i} x={px(i)} y={H - padB + 20} textAnchor="middle" fontSize={10.5} fill={INK_SOFT}>
            {l.length > 12 ? l.slice(0, 11) + "…" : l}
          </text>
        ))}
        <line x1={padL} x2={W - 20} y1={padT + plotH} y2={padT + plotH} stroke={INK_SOFT} strokeWidth={1} />
      </svg>
      {series.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5">
          {series.map((s, i) => (
            <span key={s.name} className="flex items-center gap-2">
              <span
                aria-hidden
                className="h-0.5 w-4 rounded-full"
                style={{ background: i === 0 ? ACCENT : INK_SOFT }}
              />
              <span className="dx-label !text-[9px] text-dx-mute">{s.name}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Donut ─────────────────────────────────────────────────────── */

const DONUT_INKS = [ACCENT, "rgb(0 83 255 / 0.55)", "rgb(0 83 255 / 0.3)", "rgba(10,10,12,0.35)", "rgba(10,10,12,0.16)"];

function DonutChart({ spec }: { spec: ChartSpec }) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const s = spec.series[0];
  const total = s ? s.values.reduce((a, b) => a + b, 0) : 1;
  const R = 56;
  const C = 2 * Math.PI * R;

  /* Slice geometry, accumulated without mutation (the reducer form
   * keeps the lint rule's render-purity contract). */
  const slices = (s?.values ?? []).map((v, i) => {
    const frac = v / total;
    const dash = `${frac * C} ${C - frac * C}`;
    return { v, frac, dash, i };
  });
  const offsets = slices.map((sl, i) => ({
    ...sl,
    offset: -slices.slice(0, i).reduce((a, b) => a + b.frac, 0) * C,
    color: DONUT_INKS[i % DONUT_INKS.length],
    label: spec.labels[i],
  }));

  return (
    <div ref={ref} className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
      <svg viewBox="0 0 160 160" role="img" aria-label={spec.title} className="h-40 w-40 shrink-0">
        <g transform="rotate(-90 80 80)">
          <circle cx={80} cy={80} r={R} fill="none" stroke={INK_FAINT} strokeWidth={16} />
          {offsets.map((sl, i) => (
            <circle
              key={i}
              cx={80}
              cy={80}
              r={R}
              fill="none"
              stroke={sl.color}
              strokeWidth={16}
              strokeDasharray={sl.dash}
              strokeDashoffset={sl.offset}
              strokeLinecap="butt"
              style={{
                opacity: seen ? 1 : 0,
                transition: `opacity 0.6s ${ease} ${i * 0.12}s`,
              }}
            />
          ))}
        </g>
        <text x={80} y={76} textAnchor="middle" fontSize={22} fontWeight={600} fill={INK}>
          {slices[0] ? tick(slices[0].v, spec.unit ?? "%") : ""}
        </text>
        <text x={80} y={92} textAnchor="middle" fontSize={9} fill={INK_SOFT}>
          {spec.labels[0] ?? ""}
        </text>
      </svg>
      <ul className="flex w-full flex-col gap-2.5">
        {offsets.map((sl, i) => (
          <li key={i} className="flex items-baseline justify-between gap-4 border-b border-dx-line/60 pb-2 last:border-0">
            <span className="flex items-center gap-2.5">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: sl.color }} />
              <span className="text-sm text-dx-dim">{sl.label}</span>
            </span>
            <span className="dx-label !text-[10px] text-dx-fg">
              {tick(sl.v, spec.unit ?? "%")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── The public chart card ─────────────────────────────────────── */

export function AnalyticsChart({ spec }: { spec: ChartSpec }) {
  return (
    <figure className="dx-round flex h-full flex-col border border-dx-line bg-white p-5 shadow-[0_1px_2px_rgb(10_10_12/0.04)] md:p-6">
      <figcaption className="mb-4">
        <p className="text-sm font-medium tracking-tight text-dx-fg">{spec.title}</p>
        {spec.subtitle && (
          <p className="mt-1 text-xs leading-relaxed text-dx-mute">{spec.subtitle}</p>
        )}
      </figcaption>
      <div className="flex-1">
        {spec.kind === "donut" ? (
          <DonutChart spec={spec} />
        ) : spec.kind === "line" ? (
          <LineChart spec={spec} />
        ) : (
          <BarChart spec={spec} grouped={spec.kind === "grouped"} />
        )}
      </div>
      {spec.note && (
        <p className="mt-4 border-t border-dx-line/60 pt-3 text-[11px] leading-relaxed text-dx-mute">
          {spec.note}
        </p>
      )}
    </figure>
  );
}
