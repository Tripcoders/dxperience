"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  /** The colour of the walls. The decals, the light and the far end are drawn from it. */
  tint?: string;
  /** Cruising speed, in segments of tunnel a second. */
  speed?: number;
  /** How far each segment turns from the one before, in degrees: 0 is a straight corridor. */
  twist?: number;
  /** How much the flight smears at speed, 0 (sharp) to 2. */
  blur?: number;
  /** Shown over the tunnel. */
  children?: ReactNode;
  className?: string;
};

const SEGMENT = 2;

/* The whole tunnel is one fragment shader. A ray from the camera is followed through a corridor of square
   segments, each turned a little from the one before. In each it either meets a wall (the floor, the ceiling
   or a side) or carries on into the next; where the next segment's turned square doesn't cover it, it meets
   that segment's front face instead, which is where the frames come from. The walls carry decals and arched
   windows of light, all drawn from a hash of the segment's number, so the tunnel never repeats and never
   ends. Motion blur: each pixel averages the view from several moments along the flight. */
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_z;       // the camera's depth in the current segment
uniform float u_seed;    // the current segment's number, kept below 1024
uniform float u_angle;   // the current segment's turn
uniform float u_twist;   // turn per segment
uniform float u_shutter; // how far the camera moves while the shutter is open
uniform float u_roll;
uniform float u_spin;    // roll during the shutter
uniform vec2 u_look;
uniform vec2 u_cam;
uniform vec3 u_tint;
uniform float u_time;
out vec4 color;

const float L = ${SEGMENT.toFixed(1)};
const int SAMPLES = 8;

float hash(float n) { return fract(sin(n * 12.9898 + 4.1414) * 43758.5453); }
vec2 r2(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float heart(vec2 p) {
  p.x = abs(p.x);
  if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.3536;
  vec2 a = p - vec2(0.0, 1.0);
  vec2 b = p - 0.5 * max(p.x + p.y, 0.0);
  return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y);
}
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float blob(vec2 p, float s) {
  float d = length(p - vec2(-0.35, 0.05)) - 0.5;
  d = smin(d, length(p - vec2(0.35, -0.1)) - 0.45, 0.3);
  d = smin(d, length(p - vec2(0.05, 0.42 + 0.1 * s)) - 0.38, 0.3);
  return d;
}
// The arch of a window, in a side wall's coordinates (along the tunnel, up the wall).
float arch(vec2 q) { return min(box(q, vec2(0.36, 0.42)), length(q - vec2(0.0, 0.42)) - 0.36); }

// Which wall of a segment: 0 right, 1 left, 2 ceiling, 3 floor.
float wallSeed(float k, float wall) { return mod(u_seed + k, 1024.0) * 4.0 + wall; }
bool hasWindow(float k, float wall) { return hash(wallSeed(k, wall) * 1.37 + 0.5) > 0.32; }

vec3 wall(float kind, float side, float s, float v, float k, float t) {
  float w = kind < 0.5 ? (side > 0.0 ? 0.0 : 1.0) : (side > 0.0 ? 2.0 : 3.0);
  float seed = wallSeed(k, w);
  float aa = 0.002 + t * 0.004;
  // The floor catches the most light, the ceiling the least.
  float lit = kind < 0.5 ? 0.82 : (side > 0.0 ? 0.6 : 1.0);
  vec3 ink = u_tint * (0.12 + lit * 0.95);
  vec3 mark = mix(u_tint, vec3(1.0), 0.8) * (0.72 + 0.3 * lit);

  // Windows: arched openings in the side walls, burning white, with a halo on the wall around them.
  float glow = 0.0;
  if (kind < 0.5 && hasWindow(k, w)) {
    float d = arch(vec2(s - L * 0.5, v + 0.12));
    if (d < 0.0) return vec3(1.7);
    glow = exp(-d * 4.5) * 0.85 + exp(-d * 1.6) * 0.18;
  }

  // Decals: a few rings, dots, hearts and blobs scattered over the wall.
  float dm = 1e5;
  for (int j = 0; j < 3; j++) {
    float fj = float(j);
    float h1 = hash(seed * 7.13 + fj * 1.7), h2 = hash(seed * 3.31 + fj * 9.2), h3 = hash(seed * 5.71 + fj * 4.4), h4 = hash(seed * 1.37 + fj * 2.9);
    vec2 c = vec2(0.15 + h1 * (L - 0.3), h2 * 1.5 - 0.75);
    float r = 0.16 + h3 * 0.34;
    vec2 q = r2(vec2(s, v) - c, h4 * 6.2832) / r;
    float kind5 = floor(h4 * 5.0);
    float d;
    if (kind5 < 1.0) d = abs(length(q) - 0.78) - 0.17;
    else if (kind5 < 2.0) d = length(q) - 0.72;
    else if (kind5 < 3.0) d = heart(q * 0.95 + vec2(0.0, 0.5));
    else if (kind5 < 4.0) d = blob(q, h1);
    else d = abs(blob(q, h2)) - 0.12;
    dm = min(dm, d * r);
  }
  // Keep the decals off the windows.
  if (kind < 0.5 && hasWindow(k, w)) dm = max(dm, -(arch(vec2(s - L * 0.5, v + 0.12)) - 0.08));
  vec3 col = mix(ink, mark, 1.0 - smoothstep(-aa, aa, dm));

  // Pools of window light on the floor and ceiling, under the windows that throw them.
  if (kind > 0.5) {
    float pool = 0.0;
    for (int sd = 0; sd < 2; sd++) {
      float dir = sd == 0 ? 1.0 : -1.0;
      if (!hasWindow(k, sd == 0 ? 0.0 : 1.0)) continue;
      float along = (s - L * 0.5) / 0.42;
      float across = clamp((v * dir + 1.0) * 0.5, 0.0, 1.0);
      pool += exp(-along * along) * pow(across, 3.0);
    }
    col += pool * (side > 0.0 ? 0.55 : 1.15);
  }
  col += glow;
  // Darker into the corners where two walls meet.
  col *= mix(0.6, 1.0, smoothstep(0.0, 0.32, 1.0 - abs(v)));
  return col;
}

// The front face of a segment that the ray met where the turned square left a gap.
vec3 frame(vec2 o, float t) {
  float e = max(abs(o.x), abs(o.y)) - 1.0;
  vec3 col = u_tint * 0.7;
  col += exp(-e * 26.0) * mix(u_tint, vec3(1.0), 0.7) * 0.5;
  return col;
}

vec3 trace(vec3 ro, vec3 rd) {
  vec3 fog = mix(u_tint, vec3(1.0), 0.72);
  if (rd.z <= 0.0) return fog;
  float k = floor(ro.z / L);
  vec3 pos = ro;
  float t = 0.0;
  for (int i = 0; i < 36; i++) {
    float a = u_angle + k * u_twist;
    vec2 o = r2(pos.xy, -a);
    vec2 d = r2(rd.xy, -a);
    float tx = abs(d.x) > 1e-5 ? (sign(d.x) - o.x) / d.x : 1e9;
    float ty = abs(d.y) > 1e-5 ? (sign(d.y) - o.y) / d.y : 1e9;
    float tz = ((k + 1.0) * L - pos.z) / rd.z;
    float tw = min(tx, ty);
    vec3 col;
    if (tw < tz) {
      vec2 h = o + d * tw;
      float s = pos.z + rd.z * tw - k * L;
      t += tw;
      col = tx < ty ? wall(0.0, sign(d.x), s, h.y, k, t) : wall(1.0, sign(d.y), s, h.x, k, t);
      return mix(col, fog, 1.0 - exp(-t * 0.028));
    }
    pos += rd * tz;
    t += tz;
    k += 1.0;
    vec2 o2 = r2(pos.xy, -(u_angle + k * u_twist));
    if (max(abs(o2.x), abs(o2.y)) > 1.0) return mix(frame(o2, t), fog, 1.0 - exp(-t * 0.028));
  }
  return fog;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  // Interleaved gradient noise, moved on every frame: the blur's samples spread evenly, without speckle.
  vec2 fc = gl_FragCoord.xy + mod(u_time * 60.0, 64.0) * vec2(5.588238, 5.588238);
  float jitter = fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))));
  vec3 sum = vec3(0.0);
  for (int i = 0; i < SAMPLES; i++) {
    float f = (float(i) + jitter) / float(SAMPLES);
    vec3 rd = normalize(vec3(uv, 1.05));
    rd.xy = r2(rd.xy, u_roll - u_spin * f);
    rd.yz = r2(rd.yz, u_look.y);
    rd.xz = r2(rd.xz, u_look.x);
    vec3 ro = vec3(u_cam, u_z - u_shutter * f);
    sum += trace(ro, rd);
  }
  vec3 col = sum / float(SAMPLES);
  // Light past white blooms softly instead of clipping.
  col = col / (1.0 + max(col - 1.0, 0.0) * 0.6);
  col = min(col, vec3(1.0));
  // A soft vignette and a grain of noise, so the gradients don't band.
  float vig = 1.0 - 0.2 * dot(uv * 0.9, uv * 0.9);
  col *= vig;
  col += (jitter - 0.5) / 255.0;
  color = vec4(col, 1.0);
}`;

const VERTEX = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const hexToRgb = (value: string): [number, number, number] => {
  const n = parseInt(value.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/**
 * An endless flight down a turning tunnel of square frames, walls scattered with rings and hearts and lit
 * through arched windows, rolling as it goes and smeared by motion blur at speed. Move the pointer to steer
 * and bank, scroll to throttle (backwards too), and press and hold to go into warp.
 */
export function KaleidoTunnel({ tint = "#2027f2", speed = 0.9, twist = 9, blur = 1, children, className = "" }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const section = useRef<HTMLElement>(null);
  const [gl, setGl] = useState(true);
  const settings = useRef({ tint, speed, twist, blur });
  useEffect(() => {
    settings.current = { tint, speed, twist, blur };
  });

  useEffect(() => {
    const cv = canvas.current!;
    const host = section.current!;
    const ctx = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!ctx) {
      setGl(false);
      return;
    }
    const g = ctx;
    const shader = (type: number, src: string) => {
      const s = g.createShader(type)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s));
      return s;
    };
    const program = g.createProgram()!;
    g.attachShader(program, shader(g.VERTEX_SHADER, VERTEX));
    g.attachShader(program, shader(g.FRAGMENT_SHADER, FRAGMENT));
    g.linkProgram(program);
    if (!g.getProgramParameter(program, g.LINK_STATUS)) {
      setGl(false);
      return;
    }
    g.useProgram(program);
    const buffer = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buffer);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const at = g.getAttribLocation(program, "a_pos");
    g.enableVertexAttribArray(at);
    g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    const u = Object.fromEntries(["u_res", "u_z", "u_seed", "u_angle", "u_twist", "u_shutter", "u_roll", "u_spin", "u_look", "u_cam", "u_tint", "u_time"].map((n) => [n, g.getUniformLocation(program, n)]));

    // Drawn below the screen's resolution (the blur hides it), and lower still if frames run slow.
    let quality = 0.66;
    const resize = () => {
      const b = host.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
      cv.width = Math.max(1, Math.round(b.width * scale));
      cv.height = Math.max(1, Math.round(b.height * scale));
      g.viewport(0, 0, cv.width, cv.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Where the camera is, as a whole segment number and a depth inside it (kept apart so it never loses
    // precision, however long it flies), and how it moves.
    const cam = { seg: 0, z: 0.4, v: 0, push: 0, roll: 0, spin: 0, bank: 0, look: [0, 0], aim: [0, 0], hold: 0, holding: false };

    const onMove = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      cam.aim = [((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1];
    };
    const onLeave = () => (cam.aim = [0, 0]);
    const onDown = () => (cam.holding = true);
    const onUp = () => (cam.holding = false);
    // The wheel throttles: a push forward or back that fades.
    const onWheel = (e: WheelEvent) => (cam.push = Math.max(-6, Math.min(6, cam.push + e.deltaY * 0.006)));
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    host.addEventListener("wheel", onWheel, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);
    let frame = 0;
    let last = performance.now();
    const t0 = last;
    let slow = 0;
    let count = 0;
    // Only run while on screen and, with reduced motion, only for a moment after an input, so nothing spins idle.
    const watched = host;
    let running = false;
    let onScreen = true;
    let quiet = performance.now() + 1500;
    const wake = () => {
      quiet = performance.now() + 1500;
      if (running || !onScreen) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" },
    );
    watch.observe(watched);
    watched.addEventListener("pointermove", wake, { passive: true });
    watched.addEventListener("pointerdown", wake, { passive: true });
    watched.addEventListener("wheel", wake, { passive: true });
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    const tick = (now: number) => {
      if (!onScreen || (reduced && now > quiet)) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      // Every second or so, trade resolution for frame rate if it's struggling, and back when it isn't.
      slow += dt;
      if (++count === 60) {
        const avg = slow / count;
        const next = avg > 0.024 ? Math.max(0.36, quality * 0.85) : avg < 0.0175 ? Math.min(0.66, quality * 1.08) : quality;
        if (Math.abs(next - quality) > 0.01) {
          quality = next;
          resize();
        }
        slow = 0;
        count = 0;
      }
      const { tint, speed, twist, blur } = settings.current;
      const calm = reduced ? 0.25 : 1;

      // Speed: the cruise, plus whatever the wheel pushed, plus warp while held.
      cam.hold += ((cam.holding ? 1 : 0) - cam.hold) * (1 - Math.exp(-dt * (cam.holding ? 2.2 : 3.5)));
      cam.push *= Math.exp(-dt * 1.6);
      const target = (speed + cam.push + cam.hold * 5.5) * calm;
      cam.v += (target - cam.v) * (1 - Math.exp(-dt * 3));
      cam.z += cam.v * dt * SEGMENT;
      while (cam.z >= SEGMENT) {
        cam.z -= SEGMENT;
        cam.seg += 1;
      }
      while (cam.z < 0) {
        cam.z += SEGMENT;
        cam.seg -= 1;
      }

      // Steering: the view turns toward the pointer, and the camera banks into the turn.
      for (const k of [0, 1]) cam.look[k] += (cam.aim[k] - cam.look[k]) * (1 - Math.exp(-dt * 2.4));
      const twistRad = (twist * Math.PI) / 180;
      // It rolls slowly on its own, faster with speed, and follows half the tunnel's turn.
      cam.spin = reduced ? 0 : (0.12 + Math.abs(cam.v) * 0.05) * Math.sign(twist || 1);
      cam.roll += cam.spin * dt;
      const follow = (cam.seg + cam.z / SEGMENT) * twistRad * 0.5;
      const bank = -cam.look[0] * 0.35;
      const angle = (((cam.seg * twistRad) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const time = (now - t0) / 1000;

      g.uniform2f(u.u_res, cv.width, cv.height);
      g.uniform1f(u.u_z, cam.z);
      g.uniform1f(u.u_seed, ((cam.seg % 1024) + 1024) % 1024);
      g.uniform1f(u.u_angle, angle);
      g.uniform1f(u.u_twist, twistRad);
      // The shutter stays open for about a frame and a half of travel, more with blur.
      g.uniform1f(u.u_shutter, reduced ? 0 : cam.v * SEGMENT * 0.022 * blur);
      g.uniform1f(u.u_roll, ((cam.roll + follow) % (Math.PI * 2)) + bank);
      g.uniform1f(u.u_spin, reduced ? 0 : (cam.spin + cam.v * twistRad * 0.5) * 0.028 * blur * 3);
      g.uniform2f(u.u_look, cam.look[0] * 0.22, -cam.look[1] * 0.14);
      g.uniform2f(u.u_cam, Math.sin(time * 0.31) * 0.18, Math.cos(time * 0.23) * 0.12);
      g.uniform3f(u.u_tint, ...hexToRgb(tint));
      g.uniform1f(u.u_time, time);
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    wake();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      watched.removeEventListener("pointermove", wake);
      watched.removeEventListener("pointerdown", wake);
      watched.removeEventListener("wheel", wake);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      host.removeEventListener("wheel", onWheel);
      g.deleteBuffer(buffer);
      g.deleteProgram(program);
    };
  }, []);

  return (
    <section ref={section} className={`relative overflow-hidden select-none ${className}`} style={{ background: tint }}>
      <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full ${gl ? "" : "hidden"}`} />
      <div className="relative z-10 size-full">{children}</div>
    </section>
  );
}

export default KaleidoTunnel;
