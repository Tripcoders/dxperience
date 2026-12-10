"use client";

// Quote Orbit by Louis Studios.
// 250 animated React components at https://studios.lou15.com/agents?ref=21st-code

import * as React from "react";

/** One testimonial: who said it, what they said, and the colour of their avatar dot. */
export interface QuoteVoice {
  /** Name shown under the quote and used for the avatar's accessible label. */
  name: string;
  /** The quote itself. Keep it to about 120 characters so it fits the card in four lines. */
  quote: string;
  /** Fill colour of the avatar dot (hex or rgb()). */
  color: string;
  /** The person's position, shown under the name in the card. */
  role?: string;
  /** Portrait image for the avatar dot and the card (a circular PNG). Falls back to the glyph when omitted. */
  avatar?: string;
  /** Latitude of the avatar on the globe in degrees (45 or 60 look best). Auto when omitted. */
  ring?: number;
  /** Longitude of the avatar on the globe in degrees. Auto when omitted. */
  angle?: number;
  /** Colour of the little person glyph on the dot. Picked from the fill's brightness when omitted. */
  glyph?: "light" | "dark";
}

export interface QuoteOrbitProps {
  /** The testimonials. Each one is an avatar orbiting the globe; the active one is shown in the card. */
  voices?: QuoteVoice[];
  /** Small uppercase label above the title, framed by brackets and two accent squares. Empty hides it. */
  eyebrow?: string;
  /** Section title above the globe. Empty hides it. */
  title?: string;
  /** One line under the title. Empty hides it. */
  subtitle?: string;
  /** Controlled index of the voice shown in the card. Leave undefined for uncontrolled use. */
  active?: number;
  /** Index shown first when uncontrolled. */
  defaultActive?: number;
  /** Called with the new index whenever a visitor (or autoplay) picks another voice. */
  onActiveChange?: (index: number) => void;
  /** Move to the next voice on its own every `interval` ms. Pauses while the pointer is over the piece. */
  autoPlay?: boolean;
  /** Milliseconds between autoplay steps. */
  interval?: number;
  /** Degrees the globe turns when autoplay moves to the next voice. */
  advanceTurn?: number;
  /** Idle drift of the globe in degrees per second. 0 holds it still. */
  drift?: number;
  /** Controlled globe rotation in degrees. When set, drift, drag and autoplay turns are ignored. */
  rotation?: number;
  /** Let visitors drag the globe sideways; it springs back to rest when released. */
  draggable?: boolean;
  /** Page colour behind everything. */
  background?: string;
  /** Main text colour (title, quote, names). */
  color?: string;
  /** Secondary text colour (subtitle, brackets). */
  mutedColor?: string;
  /** Colour of the two small squares in the eyebrow. */
  accent?: string;
  /** Colour of the globe wireframe (drawn very faintly). */
  globeColor?: string;
  /** Colour of the hairline section frame. */
  lineColor?: string;
  /** Card fill. Keep some transparency so dots behind it glow through softly. */
  cardColor?: string;
  /** Font stack for the title and the quotes. */
  font?: string;
  /** Font stack for the eyebrow, subtitle and names. */
  uiFont?: string;
  /** Draw the hairline section frame around the piece. */
  frame?: boolean;
  /** Extra class on the root element. */
  className?: string;
  /** Extra inline style on the root element. */
  style?: React.CSSProperties;
}

const DEFAULT_VOICES: QuoteVoice[] = [
  { name: "Farah", quote: "One animated card made our launch page feel finished, and it took an afternoon to fit in.", color: "#18f83e", ring: 45, angle: 4 },
  { name: "Noa", quote: "I dropped the component in, changed three props, and it already looked like our brand.", color: "#0a00f8", ring: 60, angle: 47.5 },
  { name: "Jules", quote: "Our pricing section finally moves the way the product does: quietly, and right on time.", color: "#191919", ring: 45, angle: -137.5 },
  { name: "Mina", quote: "The motion is gentle enough that clients notice the content first and the polish second.", color: "#eb3205", ring: 60, angle: -65 },
  { name: "Tomas", quote: "Single files with no extra packages meant our build stayed small and our reviews short.", color: "#a000f9", ring: 45, angle: 78 },
  { name: "Ines", quote: "We swapped the palette for our own colours in minutes, and nothing looked out of place.", color: "#0cdcab", ring: 45, angle: -33.5 },
  { name: "Kai", quote: "It still works on a phone, with a keyboard, and with motion turned off. That sold me.", color: "#fb7c0b", ring: 45, angle: 110.5 },
  { name: "Ruth", quote: "Our portfolio stopped looking like a template the day we added one moving piece to it.", color: "#ea0001", ring: 60, angle: 17 },
  { name: "Leo", quote: "A tiny studio site that now feels like it had a whole design team behind every corner.", color: "#f5004e", ring: 60, angle: 173 },
];

// Design space: the piece is laid out on a 1280 x 696 stage and scaled to fit.
const STAGE_W = 1280;
const STAGE_H = 696;
const FIT_W = 890;
const G_CX = 640;
const G_CY = 706.7;
const AV_R = 409.3; // sphere the avatars ride on
const GL_R = 417; // wireframe sphere
const TILT = 0.4; // camera tilt in radians
const PERSP = 3249;
const CARD = { x: 462, y: 352, w: 355, h: 216, r: 20 };
const FRAME = { l: 194.5, r: 1085.5, t: 27, b: 665 };
const FPS = 30;
const D2R = Math.PI / 180;

type Pt = { x: number; y: number; zn: number };
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function project(lat: number, lon: number, rot: number, R = AV_R): Pt {
  const l = (lon + rot) * D2R;
  const p = lat * D2R;
  const px = Math.cos(p) * Math.sin(l) * R;
  const py = Math.sin(p) * R;
  const pz = Math.cos(p) * Math.cos(l) * R;
  const y2 = py * Math.cos(TILT) - pz * Math.sin(TILT);
  const z2 = py * Math.sin(TILT) + pz * Math.cos(TILT);
  const s = PERSP / (PERSP - z2);
  return { x: G_CX + px * s, y: G_CY - y2 * s, zn: z2 / R };
}
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
const bump = (a: number, peak: number, b: number, x: number) => (x <= a || x >= b ? 0 : x < peak ? smooth(a, peak, x) : 1 - smooth(peak, b, x));
function spring(t: number, w: number, z: number) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}
// Avatar depth look, measured from the reference — the dots are larger now
// (they carry portrait photos), so the sphere reads at a glance.
const depthOpacity = (zn: number) => Math.pow(clamp01(zn / 0.22), 1.05);
const depthBlur = (zn: number) => clamp01((0.3 - zn) / 0.3) * 1.6;
const depthSize = (zn: number) => Math.max(22, 30 + 24 * zn);

function parseColor(c: string): [number, number, number] | null {
  const s = c.trim();
  const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = h.split("").map((ch) => ch + ch).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const rgb = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (rgb) return [+rgb[1], +rgb[2], +rgb[3]];
  return null;
}
function glyphTone(v: QuoteVoice): "light" | "dark" {
  if (v.glyph) return v.glyph;
  const c = parseColor(v.color);
  if (!c) return "light";
  const lin = c.map((u) => {
    const x = u / 255;
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2] > 0.3 ? "dark" : "light";
}

function Glyph({ color, tone, bare = false }: { color: string; tone: "light" | "dark"; bare?: boolean }) {
  const id = React.useId().replace(/:/g, "");
  const head = tone === "dark" ? "rgba(0, 0, 0, 0.83)" : "rgba(255, 255, 255, 0.88)"; // ls:keep
  const body = tone === "dark" ? "rgba(0, 0, 0, 0.6)" : "rgba(255, 255, 255, 0.58)"; // ls:keep
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: "block" }} aria-hidden="true">
      <defs>
        <clipPath id={`c${id}`}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
      </defs>
      {bare ? null : <circle cx="50" cy="50" r="50" fill={color} />}
      <g clipPath={`url(#c${id})`}>
        <ellipse cx="50" cy="101" rx="37" ry="31" fill={body} />
        <circle cx="50" cy="41" r="19" fill={head} />
      </g>
    </svg>
  );
}

type Layer = { key: number; voice: number; mode: "rest" | "in" | "out"; t0: number; delay: number; op0: number };
type LayerEls = { root: HTMLDivElement | null; shadow: HTMLDivElement | null; clip: HTMLDivElement | null; bg: HTMLDivElement | null; content: HTMLDivElement | null; tint: HTMLDivElement | null; glyph: HTMLDivElement | null };

export function QuoteOrbit({
  voices = DEFAULT_VOICES,
  eyebrow = "TESTIMONIALS",
  title = "What people make with these pieces.",
  subtitle = "Invented sample voices that fill the layout, not real customers.",
  active,
  defaultActive = 0,
  onActiveChange,
  autoPlay = true,
  interval = 5200,
  advanceTurn = 180,
  drift = 3,
  rotation,
  draggable = true,
  background = "#fcfcfc",
  color = "#111111",
  mutedColor = "#4f4f4f",
  accent = "#e3101a",
  globeColor = "#1a1a1a",
  lineColor = "#ececec",
  cardColor = "rgba(255, 255, 255, 0.95)",
  font = 'Georgia, "Iowan Old Style", "Times New Roman", serif',
  uiFont = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Inter, Arial, sans-serif',
  frame = true,
  className,
  style,
}: QuoteOrbitProps) {
  const n = voices.length;
  const [inner, setInner] = React.useState(() => Math.min(Math.max(0, defaultActive), Math.max(0, n - 1)));
  const current = active !== undefined ? Math.min(Math.max(0, active), Math.max(0, n - 1)) : inner;

  // Avatar homes on the globe (explicit or spread over two rings).
  const homes = React.useMemo(
    () =>
      voices.map((v, i) => ({
        lat: v.ring ?? (i % 2 ? 60 : 45),
        lon: v.angle ?? (i * 360) / Math.max(1, n) + (i % 2 ? 20 : 0),
      })),
    [voices, n]
  );
  const tones = React.useMemo(() => voices.map(glyphTone), [voices]);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const avEls = React.useRef<(HTMLButtonElement | null)[]>([]);
  const layerEls = React.useRef<Map<number, LayerEls>>(new Map());
  const [box, setBox] = React.useState({ w: STAGE_W, h: STAGE_H });
  const [reduced, setReduced] = React.useState(false);

  const [layers, setLayers] = React.useState<Layer[]>(() => [{ key: 0, voice: current, mode: "rest", t0: -1e9, delay: 0, op0: 1 }]);
  const layersRef = React.useRef(layers);
  React.useEffect(() => {
    layersRef.current = layers;
  }, [layers]);
  const keyRef = React.useRef(1);
  const nowRef = React.useRef(0);
  const shownRef = React.useRef(current);

  const live = React.useRef({
    rot: rotation ?? 0,
    vel: 0,
    target: rotation ?? 0,
    dragging: false,
    dragX: 0,
    dragRot: 0,
    lastX: 0,
    lastT: 0,
    hover: [] as number[],
    hoverTarget: [] as number[],
    over: false,
    lastSwitch: 0,
    visible: true,
    globeKey: "",
    speed: 0,
    prevRot: NaN,
    ops: [] as number[],
  });
  const props = React.useRef({ rotation, autoPlay, interval, advanceTurn, drift, n, current, reduced, globeColor, homes });
  React.useEffect(() => {
    props.current = { rotation, autoPlay, interval, advanceTurn, drift, n, current, reduced, globeColor, homes };
  }, [rotation, autoPlay, interval, advanceTurn, drift, n, current, reduced, globeColor, homes]);

  // Layout scale.
  const k = Math.min(1.4, Math.max(0.62, Math.min(box.w / FIT_W, box.h / STAGE_H)));
  const ox = box.w / 2 - G_CX * k;
  const oy = (box.h - STAGE_H * k) / 2;
  const geo = React.useRef({ k, ox, oy, w: box.w, h: box.h });
  React.useEffect(() => {
    geo.current = { k, ox, oy, w: box.w, h: box.h };
  }, [k, ox, oy, box.w, box.h]);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setBox({ w: Math.max(1, r.width), h: Math.max(1, r.height) });
    });
    ro.observe(el);
    const r = el.getBoundingClientRect();
    setBox({ w: Math.max(1, r.width), h: Math.max(1, r.height) });
    const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const onMq = () => setReduced(!!mq?.matches);
    onMq();
    mq?.addEventListener?.("change", onMq);
    const io = new IntersectionObserver((e) => {
      live.current.visible = e[0]?.isIntersecting ?? true;
    });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
      mq?.removeEventListener?.("change", onMq);
    };
  }, []);

  // Start a morph whenever the shown voice changes.
  useIsoLayoutEffect(() => {
    if (current === shownRef.current) return;
    const prev = shownRef.current;
    shownRef.current = current;
    const t0 = nowRef.current;
    live.current.lastSwitch = t0;
    // While the globe is turning fast the outgoing card waits a beat before folding back.
    const sp = live.current.speed / 250;
    setLayers((ls) => {
      const cur = ls.find((l) => l.mode !== "out") ?? { key: keyRef.current++, voice: prev, mode: "rest" as const, t0, delay: 0, op0: 1 };
      return [
        { ...cur, mode: "out", t0, delay: Math.min(1, sp * 0.6) },
        { key: keyRef.current++, voice: current, mode: "in", t0, delay: Math.min(3.5, sp * 1.7), op0: live.current.ops[current] ?? 1 },
      ];
    });
  }, [current]);

  const select = React.useCallback(
    (i: number, fromAuto = false) => {
      if (i === props.current.current || i < 0 || i >= props.current.n) return;
      if (fromAuto && props.current.rotation === undefined && !props.current.reduced) live.current.target += props.current.advanceTurn;
      if (active === undefined) setInner(i);
      onActiveChange?.(i);
    },
    [active, onActiveChange]
  );
  const selectRef = React.useRef(select);
  React.useEffect(() => {
    selectRef.current = select;
  }, [select]);

  // Animation loop.
  React.useEffect(() => {
    let raf = 0;
    let last = -1;
    const frameMs = 1000 / FPS;

    const drawGlobe = (rot: number) => {
      const cv = canvasRef.current;
      if (!cv) return;
      const g = geo.current;
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      const W = Math.round(g.w * dpr);
      const H = Math.round(g.h * dpr);
      const key = `${W}x${H}:${rot.toFixed(3)}:${g.k}:${props.current.globeColor}`;
      if (key === live.current.globeKey) return;
      live.current.globeKey = key;
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.setTransform(dpr * g.k, 0, 0, dpr * g.k, dpr * g.ox, dpr * g.oy);
      ctx.save();
      ctx.beginPath();
      ctx.rect(FRAME.l, -2000, FRAME.r - FRAME.l, FRAME.b - 0.5 + 2000);
      ctx.clip();
      ctx.strokeStyle = props.current.globeColor;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const line = (pts: Pt[], alpha: number, width: number) => {
        ctx.globalAlpha = alpha;
        ctx.lineWidth = width;
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();
      };
      // latitude rings
      const ringAlpha = [0.16, 0.2, 0.3, 0.34, 0.34, 0.3];
      for (let r = 0; r < ringAlpha.length; r++) {
        const pts: Pt[] = [];
        for (let a = 0; a <= 360; a += 3) pts.push(project(r * 15, a, 0, GL_R));
        line(pts, ringAlpha[r], 1.7);
      }
      // meridians, fading toward the equator
      ctx.lineWidth = 1.4;
      for (let m = 0; m < 16; m++) {
        let prev = project(0, m * 22.5, rot, GL_R);
        for (let lat = 3; lat <= 90; lat += 3) {
          const p = project(lat, m * 22.5, rot, GL_R);
          ctx.globalAlpha = 0.24 * (0.1 + 0.9 * smooth(10, 82, lat - 1.5));
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          prev = p;
        }
      }
      // silhouette
      const sil = project(0, 0, 0, GL_R);
      void sil;
      const rr = (GL_R * PERSP) / Math.sqrt(PERSP * PERSP - GL_R * GL_R);
      const cyS = G_CY;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(G_CX, cyS, rr + 3.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      nowRef.current = now;
      const L = live.current;
      const P = props.current;
      if (last < 0) {
        last = now;
        L.lastSwitch = now;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!L.visible || (typeof document !== "undefined" && document.hidden)) return;
      const g = geo.current;

      // rotation
      if (P.rotation !== undefined) {
        L.rot = P.rotation;
        L.target = P.rotation;
        L.vel = 0;
      } else if (L.dragging) {
        // set by pointer handlers
      } else {
        if (!P.reduced) L.target += P.drift * dt;
        const w = 7.5;
        const z = 0.92;
        const acc = -2 * z * w * L.vel - w * w * (L.rot - L.target);
        L.vel += acc * dt;
        L.rot += L.vel * dt;
        if (P.reduced) {
          L.rot = L.target;
          L.vel = 0;
        }
      }
      const rot = L.rot;
      if (dt > 0) L.speed = Number.isNaN(L.prevRot) ? 0 : Math.abs(rot - L.prevRot) / dt;
      L.prevRot = rot;
      drawGlobe(rot);

      // autoplay
      if (P.autoPlay && !L.over && !L.dragging && P.n > 1 && now - L.lastSwitch > P.interval) {
        L.lastSwitch = now;
        selectRef.current((P.current + 1) % P.n, true);
      }

      // avatars
      const ls = layersRef.current;
      const busy = new Set<number>();
      const done = new Set<number>();
      for (const l of ls) {
        if (l.mode === "out" && (P.reduced || (now - l.t0) / frameMs - l.delay > 18)) done.add(l.key);
        else busy.add(l.voice);
      }
      const pos: { x: number; y: number; d: number; op: number; blur: number; zn: number }[] = [];
      for (let i = 0; i < P.n; i++) {
        const h = P.homes[i];
        const p = project(h.lat, h.lon, rot);
        const ht = L.hoverTarget[i] ?? 0;
        const hv = (L.hover[i] ?? 0) + (ht - (L.hover[i] ?? 0)) * (P.reduced ? 1 : 1 - Math.exp(-dt * 16));
        L.hover[i] = hv;
        const d = depthSize(p.zn) * (1 + 0.38 * hv);
        const op = depthOpacity(p.zn);
        const blur = depthBlur(p.zn) * (1 - hv);
        const sx = g.ox + p.x * g.k;
        const sy = g.oy + p.y * g.k;
        pos[i] = { x: sx, y: sy, d: d * g.k, op: Math.max(op, hv), blur, zn: p.zn };
        L.ops[i] = pos[i].op;
        const el = avEls.current[i];
        if (!el) continue;
        const hidden = busy.has(i);
        const size = 36 * g.k;
        el.style.transform = `translate3d(${(sx - size / 2).toFixed(2)}px, ${(sy - size / 2).toFixed(2)}px, 0) scale(${((d * g.k) / size).toFixed(4)})`;
        el.style.opacity = hidden ? "0" : pos[i].op.toFixed(3);
        el.style.filter = !hidden && blur > 0.05 ? `blur(${(blur * g.k).toFixed(2)}px)` : "none";
        el.style.zIndex = String(10 + Math.round((p.zn + 1) * 50));
        el.style.visibility = hidden || pos[i].op < 0.01 ? "hidden" : "visible";
        el.tabIndex = hidden ? -1 : 0;
      }

      // card layers
      const cx = g.ox + CARD.x * g.k;
      const cy = g.oy + CARD.y * g.k;
      const cw = CARD.w * g.k;
      const ch = CARD.h * g.k;
      const cr = CARD.r * g.k;
      let finished = false;
      for (const l of ls) {
        const els = layerEls.current.get(l.key);
        if (!els?.root) continue;
        if (done.has(l.key)) {
          els.root.style.visibility = "hidden";
          finished = true;
          continue;
        }
        const T = P.reduced ? 1e3 : (now - l.t0) / frameMs - (l.mode === "out" ? l.delay : 0);
        const a = pos[l.voice];
        let x = cx, y = cy, w = cw, h = ch, r = cr;
        let bgA = 1, shA = 1, conA = 1, tintA = 0, glyA = 0, blur = 0, opac = 1;
        if (l.mode !== "rest" && a) {
          const ad = a.d;
          if (l.mode === "in") {
            const tail = smooth(8, 15, T);
            const pc0 = spring((T - l.delay) / FPS - 0.008, 11.55, 0.78);
            const ps0 = spring(T / FPS - 0.037, 11.1, 0.78);
            const pc = pc0 + (1 - pc0) * tail;
            const ps = ps0 + (1 - ps0) * tail;
            const mx = lerp(a.x, cx + cw / 2, pc);
            const my = lerp(a.y, cy + ch / 2, pc);
            w = lerp(ad, cw, ps);
            h = lerp(ad, ch, ps);
            x = mx - w / 2;
            y = my - h / 2;
            r = Math.min(lerp(Math.min(w, h) / 2, cr, smooth(0.6, 1, ps)), h / 2, w / 2);
            const Ta = T;
            tintA = (1 - 0.25 * Math.min(Ta / 3, 1)) * (1 - smooth(3.2, 5, Ta));
            glyA = 1 - smooth(2.5, 4.5, Ta);
            bgA = smooth(1.5, 4.5, Ta);
            shA = smooth(4, 9, Ta);
            blur = bump(1.5, 4, 6.5, Ta) * 1.2 + a.blur * (1 - pc);
            opac = lerp(0.5 * (l.op0 + a.op), 1, clamp01(pc * 1.6));
          } else {
            const tail = smooth(9, 16, T);
            const qc0 = spring(T / FPS - 0.003, 9.0, 0.68);
            const qs0 = spring(T / FPS, 10.5, 0.74);
            const qc = qc0 + (1 - qc0) * tail;
            const qs = qs0 + (1 - qs0) * tail;
            const mx = lerp(cx + cw / 2, a.x, qc);
            const my = lerp(cy + ch / 2, a.y, qc);
            w = lerp(cw, ad, qs);
            h = lerp(ch, ad, qs);
            x = mx - w / 2;
            y = my - h / 2;
            r = Math.min(lerp(cr, Math.min(w, h) / 2, smooth(0, 0.45, qs)), h / 2, w / 2);
            // The card hands its body back: white and text fade while the dot's colour settles in at
            // the depth opacity the dot will have once it is back in orbit.
            const av = smooth(3.5, 7, T);
            conA = 1 - smooth(3.5, 7, T);
            bgA = 1 - smooth(2, 4.5, T);
            shA = 1 - smooth(0, 3, T);
            const settle = 0.62 + 0.38 * smooth(9, 15, T);
            tintA = av * a.op * settle;
            glyA = smooth(5, 7.5, T) * a.op * settle;
            blur = bump(2.5, 5.5, 9.5, T) * 3 + a.blur * av;
            opac = 1;
          }
        }
        const s = els.root.style;
        s.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        s.width = `${w.toFixed(2)}px`;
        s.height = `${h.toFixed(2)}px`;
        s.opacity = opac.toFixed(3);
        s.filter = blur * g.k > 0.05 ? `blur(${(blur * g.k).toFixed(2)}px)` : "none";
        const rad = `${r.toFixed(2)}px`;
        if (els.clip) els.clip.style.borderRadius = rad;
        if (els.shadow) {
          els.shadow.style.borderRadius = rad;
          els.shadow.style.opacity = shA.toFixed(3);
        }
        if (els.bg) els.bg.style.opacity = bgA.toFixed(3);
        if (els.content) els.content.style.opacity = conA.toFixed(3);
        if (els.tint) els.tint.style.opacity = tintA.toFixed(3);
        if (els.glyph) {
          const gd = a ? a.d : 28 * g.k;
          els.glyph.style.opacity = glyA.toFixed(3);
          els.glyph.style.width = `${gd.toFixed(2)}px`;
          els.glyph.style.height = `${gd.toFixed(2)}px`;
          els.glyph.style.transform = `translate3d(${((w - gd) / 2).toFixed(2)}px, ${((h - gd) / 2).toFixed(2)}px, 0)`;
        }
      }
      if (finished) setLayers((cur) => cur.filter((l) => !(l.mode === "out" && (now - l.t0) / frameMs - l.delay > 18)));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Pointer: drag the globe sideways.
  const onPointerDown = (e: React.PointerEvent) => {
    if (!draggable || rotation !== undefined || e.button !== 0) return;
    const t = e.target as HTMLElement;
    if (t.closest("button")) return;
    const L = live.current;
    L.dragging = true;
    L.dragX = e.clientX;
    L.dragRot = L.rot;
    L.lastX = e.clientX;
    L.lastT = performance.now();
    L.vel = 0;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const L = live.current;
    if (!L.dragging) return;
    const per = 0.32 / geo.current.k;
    L.rot = L.dragRot + (e.clientX - L.dragX) * per;
    const t = performance.now();
    const dtm = Math.max(1, t - L.lastT);
    L.vel = (((e.clientX - L.lastX) * per) / dtm) * 1000;
    L.lastX = e.clientX;
    L.lastT = t;
  };
  const endDrag = () => {
    const L = live.current;
    if (!L.dragging) return;
    L.dragging = false;
    L.vel = Math.max(-900, Math.min(900, L.vel));
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      if ((e.target as HTMLElement).closest?.("button") || e.target === rootRef.current) {
        e.preventDefault();
        select((current + (e.key === "ArrowRight" ? 1 : n - 1)) % n);
      }
    }
  };

  const fontPx = (v: number, floor = 0) => `${Math.max(floor, v * k).toFixed(2)}px`;
  const lineStyle: React.CSSProperties = { position: "absolute", background: lineColor, pointerEvents: "none" };

  /** The identity row spacing — 4 stage px between the avatar and the
   *  name/title block (scaled with the stage). */
  const gapPx = Math.max(4, 4 * k);

  const renderCard = (v: QuoteVoice, idx: number) => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        padding: `${16 * k}px ${16 * k}px ${15 * k}px`,
        gap: `${gapPx}px`,
      }}
    >
      <p
        style={{
          flex: 1,
          margin: 0,
          ...({ textWrap: "pretty" } as React.CSSProperties),
          fontFamily: font,
          fontSize: fontPx(21, 12),
          lineHeight: fontPx(25.5, 14),
          color,
          WebkitTextStroke: `${(0.2 * k).toFixed(2)}px ${color}`,
          letterSpacing: "-0.005em",
          fontKerning: "normal",
          overflow: "hidden",
        }}
      >
        {v.quote}
      </p>
      {/* The border divider — clear breathing room both sides: ~7 stage px
          below the quote and ~12 stage px above the identity row, so the
          name/title block never crowds the rule. */}
      <div
        style={{
          flex: "none",
          marginTop: Math.max(6, 7 * k),
          height: Math.max(1, k),
          background: `linear-gradient(90deg, transparent, ${lineColor} 10%, ${lineColor} 90%, transparent)`,
        }}
      />
      {/* The identity row — the Memoji avatar, then 4px, then name + position.
          The avatar carries NO border stroke — the portrait sits clean on the
          card. */}
      <div
        style={{
          flex: "none",
          display: "flex",
          alignItems: "center",
          gap: `${gapPx}px`,
          marginTop: Math.max(10, 12 * k),
          minHeight: 32 * k,
        }}
      >
        <span
          style={{
            flex: "none",
            width: 34 * k,
            height: 34 * k,
            borderRadius: "50%",
            overflow: "hidden",
            display: "block",
          }}
        >
          {v.avatar ? (
            <img
              src={v.avatar}
              alt=""
              draggable={false}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          ) : (
            <Glyph color={v.color} tone={tones[idx]} />
          )}
        </span>
        <span
          style={{
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: Math.max(1, 1.5 * k),
          }}
        >
          <span
            style={{
              fontFamily: uiFont,
              fontSize: fontPx(13, 11),
              fontWeight: 500,
              color,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              lineHeight: 1.25,
            }}
          >
            {v.name}
          </span>
          {v.role ? (
            <span
              style={{
                fontFamily: uiFont,
                fontSize: fontPx(10.5, 9),
                fontWeight: 400,
                color: mutedColor,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                lineHeight: 1.3,
              }}
            >
              {v.role}
            </span>
          ) : null}
        </span>
      </div>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={className}
      tabIndex={-1}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={(e) => (live.current.over = e.pointerType === "mouse")}
      onPointerLeave={() => {
        live.current.over = false;
        endDrag();
      }}
      onKeyDown={onKeyDown}
      role="region"
      aria-roledescription="testimonials"
      aria-label={title || "Testimonials"}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 360,
        overflow: "hidden",
        background,
        color,
        touchAction: "pan-y",
        cursor: draggable && rotation === undefined ? "grab" : "default",
        userSelect: "none",
        WebkitUserSelect: "none",
        outline: "none",
        isolation: "isolate",
        ...style,
      }}
    >
      <style>{`.lsqo-av{position:absolute;left:0;top:0;padding:0;border:0;background:none;border-radius:50%;cursor:pointer;transform-origin:50% 50%;will-change:transform,opacity;outline:none;-webkit-tap-highlight-color:transparent}.lsqo-av:focus-visible{box-shadow:0 0 0 2px ${background},0 0 0 4px ${color}}.lsqo-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}.lsqo-av .lsqo-tag{position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);font-family:${uiFont};font-size:11px;font-weight:500;letter-spacing:0.01em;line-height:1;padding:4px 8px;border-radius:999px;background:${cardColor};color:${color};border:1px solid ${lineColor};box-shadow:0 3px 10px rgba(0,0,0,0.08);white-space:nowrap;opacity:0;transition:opacity 0.25s ease;pointer-events:none}.lsqo-av:hover .lsqo-tag,.lsqo-av:focus-visible .lsqo-tag{opacity:1}`}</style>
      {frame && (
        <>
          <div style={{ ...lineStyle, left: ox + FRAME.l * k, top: 0, bottom: 0, width: 1 }} />
          <div style={{ ...lineStyle, left: ox + FRAME.r * k, top: 0, bottom: 0, width: 1 }} />
          <div style={{ ...lineStyle, left: ox + FRAME.l * k, width: (FRAME.r - FRAME.l) * k, top: oy + FRAME.t * k, height: 1 }} />
          <div style={{ ...lineStyle, left: ox + FRAME.l * k, width: (FRAME.r - FRAME.l) * k, top: oy + FRAME.b * k, height: 1 }} />
        </>
      )}
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none" }} />

      <div style={{ position: "absolute", left: 16, right: 16, top: oy + 73.5 * k, textAlign: "center", pointerEvents: "none" }}>
        {eyebrow ? (
          <div style={{ display: "inline-flex", alignItems: "center", gap: 0, fontFamily: uiFont, fontSize: fontPx(11, 11), fontWeight: 500, letterSpacing: "-0.04em", color, lineHeight: 1, height: 16 * k }}>
            <span style={{ color: mutedColor, fontWeight: 300, fontSize: fontPx(11, 11) }}>[</span>
            <span style={{ width: 4 * k, height: 4 * k, background: accent, margin: `0 ${6 * k}px 0 ${6 * k}px` }} />
            <span>{eyebrow}</span>
            <span style={{ width: 4 * k, height: 4 * k, background: accent, margin: `0 ${6 * k}px 0 ${6 * k}px` }} />
            <span style={{ color: mutedColor, fontWeight: 300, fontSize: fontPx(11, 11) }}>]</span>
          </div>
        ) : null}
        {title ? (
          <h2 style={{ margin: 0, marginTop: 24 * k, fontFamily: font, fontWeight: 400, fontSize: fontPx(38.2, 20), lineHeight: 1.1, letterSpacing: "-0.01em", color, WebkitTextStroke: `${(0.25 * k).toFixed(2)}px ${color}` }}>{title}</h2>
        ) : null}
        {subtitle ? (
          <p style={{ margin: 0, marginTop: 8 * k, fontFamily: uiFont, fontSize: fontPx(13.25, 11), lineHeight: 1.3, color: mutedColor }}>{subtitle}</p>
        ) : null}
      </div>

      {voices.map((v, i) => (
        <button
          key={i}
          ref={(el) => {
            avEls.current[i] = el;
          }}
          type="button"
          className="lsqo-av"
          aria-label={`Show the quote from ${v.name}`}
          aria-pressed={i === current}
          onPointerEnter={() => (live.current.hoverTarget[i] = 1)}
          onPointerLeave={() => (live.current.hoverTarget[i] = 0)}
          onFocus={() => (live.current.hoverTarget[i] = 1)}
          onBlur={() => (live.current.hoverTarget[i] = 0)}
          onClick={() => select(i)}
          style={{ width: 36 * k, height: 36 * k, color: v.color, visibility: "hidden" }}
        >
          {v.avatar ? (
            <>
              <img src={v.avatar} alt="" draggable={false} />
              <span className="lsqo-tag" aria-hidden>
                {v.name}
              </span>
            </>
          ) : (
            <>
              <Glyph color={v.color} tone={tones[i]} />
              <span className="lsqo-tag" aria-hidden>
                {v.name}
              </span>
            </>
          )}
        </button>
      ))}

      <div aria-live="polite" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 200 }}>
        {layers.map((l) => {
          const v = voices[l.voice];
          if (!v) return null;
          const set = (part: keyof LayerEls) => (el: HTMLDivElement | null) => {
            const m = layerEls.current;
            const cur = m.get(l.key) ?? { root: null, shadow: null, clip: null, bg: null, content: null, tint: null, glyph: null };
            cur[part] = el;
            m.set(l.key, cur);
          };
          return (
            <div
              key={l.key}
              ref={set("root")}
              aria-hidden={l.mode === "out"}
              style={{ position: "absolute", left: 0, top: 0, width: CARD.w * k, height: CARD.h * k, transform: `translate3d(${ox + CARD.x * k}px, ${oy + CARD.y * k}px, 0)`, zIndex: l.mode === "out" ? 1 : 2 }}
            >
              <div
                ref={set("shadow")}
                style={{ position: "absolute", inset: 0, borderRadius: CARD.r * k, boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.03), 0 1px 1px rgba(0, 0, 0, 0.07), 0 3px 9px rgba(0, 0, 0, 0.055)" }}
              />
              <div ref={set("clip")} style={{ position: "absolute", inset: 0, borderRadius: CARD.r * k, overflow: "hidden" }}>
                <div ref={set("bg")} style={{ position: "absolute", inset: 0, background: cardColor, backdropFilter: `blur(${14 * k}px)`, WebkitBackdropFilter: `blur(${14 * k}px)` }} />
                <div ref={set("content")} style={{ position: "absolute", left: 0, top: 0, width: CARD.w * k, height: CARD.h * k }}>
                  {renderCard(v, l.voice)}
                </div>
                <div ref={set("tint")} style={{ position: "absolute", inset: 0, background: v.color, opacity: 0 }} />
                <div ref={set("glyph")} style={{ position: "absolute", left: 0, top: 0, opacity: 0 }}>
                  {v.avatar ? (
                    <img
                      src={v.avatar}
                      alt=""
                      draggable={false}
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "50%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <Glyph color={v.color} tone={tones[l.voice]} bare />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default QuoteOrbit;
