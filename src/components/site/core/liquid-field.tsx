"use client";

import { useEffect, useRef } from "react";

/**
 * LiquidField — the site's living background.
 *
 * A single fixed WebGL2 canvas parked behind the whole page (z -1, above the
 * body's own color, below every section) that renders a slow domain-warped
 * fbm flow — a liquid gradient that keeps every section breathing.
 *
 * It borrows the GridDistortion interaction model rather than its image:
 *  - the pointer drags the field (a swirl that follows cursor velocity, with
 *    an energy term so a flick makes the liquid churn and settling lets it
 *    calm down),
 *  - clicks drop expanding ring ripples into the domain,
 *  - a phantom pointer wanders the screen whenever the real one rests, so
 *    the surface is never still,
 *  - three soft orbs drift across it — the "elements floating" layer.
 *
 * It inherits NOTHING: the field is translucent color-modulation only, so it
 * composites over whatever is behind it. On the lavender canvas it reads as
 * faint blue-white currents; on the dark zones it deepens into a blue glow.
 * The dark-zone registry (body.is-dark) drives a smoothed palette lerp that
 * matches the body's own 0.6s background transition, so section-to-section
 * color changes melt instead of snapping.
 *
 * Reduced motion: one still, calm frame is drawn; no loop, no ripples.
 */

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uRes;        // drawing-buffer size
uniform float uTime;      // seconds
uniform vec2 uPointer;    // pointer, in height units (y flipped, 0 bottom)
uniform vec2 uVel;        // pointer velocity, height units per frame
uniform float uEnergy;    // pointer activity, 0..1
uniform float uDark;      // 0 = light canvas, 1 = dark zone
uniform vec3 uAccent;     // the site blue
uniform vec4 uRip[4];     // xy: pos (height units), z: start time, w: strength

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 2.02 + vec2(3.1, 1.7);
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 p = gl_FragCoord.xy / uRes.y;
  vec2 ptr = uPointer;
  vec2 d = p - ptr;
  float dist = length(d);
  float reach = 0.36;
  float infl = exp(-(dist * dist) / (reach * reach));

  // Click ripples: expanding rings displace the domain outward.
  vec2 disp = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 rp = uRip[i];
    float age = uTime - rp.z;
    if (rp.w > 0.0 && age > 0.0 && age < 1.9) {
      vec2 rd = p - rp.xy;
      float rdist = length(rd) + 1e-4;
      float front = age * 0.5;
      float wave = exp(-pow((rdist - front) / 0.16, 2.0)) *
        pow(1.0 - age / 1.9, 2.0) * rp.w;
      disp += (rd / rdist) * wave * 0.09;
    }
  }

  // The pointer swirls the liquid around itself and drags it with its motion.
  vec2 q = p + disp +
    (vec2(-d.y, d.x) * 0.24 + uVel * 1.7) * infl * uEnergy;

  float t = uTime * 0.05;
  vec2 wq = vec2(
    fbm(q * 1.5 + vec2(0.0, t)),
    fbm(q * 1.5 + vec2(5.2, 1.3) - t * 0.8)
  );
  vec2 wr = vec2(
    fbm(q * 2.0 + 3.0 * wq + vec2(1.7, 9.2) + t * 0.6),
    fbm(q * 2.0 + 3.0 * wq + vec2(8.3, 2.8) - t * 0.45)
  );
  float f = fbm(q * 1.6 + 2.6 * wr);

  // Three soft orbs drifting across the field — the floating elements.
  float aspect = uRes.x / uRes.y;
  float orbs = 0.0;
  vec2 c1 = vec2(aspect * (0.5 + 0.33 * sin(t * 0.31 + 1.2)), 0.42 + 0.24 * sin(t * 0.23 + 0.4));
  vec2 c2 = vec2(aspect * (0.5 + 0.36 * cos(t * 0.21 + 2.1)), 0.6 + 0.22 * cos(t * 0.27 + 1.9));
  vec2 c3 = vec2(aspect * (0.5 + 0.3 * sin(t * 0.17 + 4.0)), 0.35 + 0.26 * sin(t * 0.29 + 3.1));
  orbs += exp(-dot(p - c1, p - c1) / 0.05);
  orbs += exp(-dot(p - c2, p - c2) / 0.075);
  orbs += exp(-dot(p - c3, p - c3) / 0.042);
  // The orbs belong to the liquid, so the field modulates them.
  orbs *= (0.5 + 0.5 * f) * 0.62;

  float liquid = smoothstep(0.36, 0.82, f);

  // Light mode: pale blue-white currents, barely there on the lavender.
  vec3 lightCol = mix(uAccent, vec3(1.0), 0.55);
  float lightA = liquid * 0.085 + orbs * 0.07 + infl * uEnergy * 0.045;

  // Dark mode: the blue glow deepens, cores lift toward white.
  vec3 darkCol = mix(uAccent * 1.2, vec3(0.86, 0.9, 1.0), clamp(orbs * 1.4, 0.0, 0.75));
  float darkA = liquid * 0.18 + orbs * 0.12 + infl * uEnergy * 0.07;

  vec3 col = mix(lightCol, darkCol, uDark);
  float a = mix(lightA, darkA, uDark);
  a = clamp(a, 0.0, 0.6);
  outColor = vec4(col * a, a);
}`;

export function LiquidField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = (name: string) => gl.getUniformLocation(program, name);
    const uRes = U("uRes");
    const uTime = U("uTime");
    const uPointer = U("uPointer");
    const uVel = U("uVel");
    const uEnergy = U("uEnergy");
    const uDark = U("uDark");
    const uAccent = U("uAccent");
    const uRip = U("uRip");

    // The site blue #1a2ffb, normalized.
    gl.uniform3f(uAccent, 0x1a / 255, 0x2f / 255, 0xfb / 255);

    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    // The field renders at reduced resolution — it's soft by nature, and the
    // fbm domain warp is the expensive part.
    const SCALE = 0.5;
    let W = 1;
    let H = 1;

    const pointer = { x: 0, y: 0, px: 0, py: 0, has: false };
    const smooth = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    const ripples: { x: number; y: number; t: number }[] = [];
    let energy = 0;
    let dark = 0;
    let darkTarget = 0;
    let phantom = 1; // starts wandering before the first pointer move
    let lastMove = -10;
    let time = 0;
    let raf = 0;
    let then = performance.now();
    let disposed = false;

    const wander = (t: number): [number, number] => {
      // Lissajous drift across the viewport, in height units (y flipped).
      const aspect = W / H;
      return [
        aspect *
          (0.5 +
            0.36 * Math.sin(t * 0.19) +
            0.1 * Math.sin(t * 0.53 + 1.7)),
        1 - (0.5 + 0.32 * Math.sin(t * 0.147 + 0.9) + 0.1 * Math.cos(t * 0.41 + 0.4)),
      ];
    };

    const resize = () => {
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      canvas.width = Math.max(1, Math.round(W * SCALE));
      canvas.height = Math.max(1, Math.round(H * SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      time += dt;

      // Palette follow: mirrors the body's 0.6s background transition.
      dark += (darkTarget - dark) * (1 - Math.exp(-dt * 2.6));

      // Pointer velocity in height units per frame (y flipped).
      const dvx = pointer.x - pointer.px;
      const dvy = -(pointer.y - pointer.py);
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      const moved = pointer.has && (dvx !== 0 || dvy !== 0);
      if (moved) lastMove = time;
      const hv = { x: dvx / H, y: dvy / H };
      energy +=
        (Math.min(1, Math.hypot(hv.x, hv.y) * 26) - energy) *
        (1 - Math.exp(-dt * 5));

      // The phantom takes over when the real pointer rests.
      const resting = time - lastMove > 2.5;
      phantom = Math.min(
        1,
        Math.max(0, phantom + (resting ? dt * 0.5 : -dt * 4)),
      );
      const [wx, wy] = wander(time);
      const [wpx, wpy] = wander(time - dt);
      const px = pointer.has ? pointer.x / H : wx;
      const py = pointer.has ? 1 - pointer.y / H : wy;
      const ex = px + (wx - px) * phantom;
      const ey = py + (wy - py) * phantom;
      const wvx = ((wx - wpx) / Math.max(dt, 1e-3)) * (1 / 60) / H;
      const wvy = ((wy - wpy) / Math.max(dt, 1e-3)) * (1 / 60) / H;
      smooth.vx += ((moved ? hv.x : 0) * (1 - phantom) + wvx * phantom - smooth.vx) *
        (1 - Math.exp(-dt * 7));
      smooth.vy += ((moved ? hv.y : 0) * (1 - phantom) + wvy * phantom - smooth.vy) *
        (1 - Math.exp(-dt * 7));
      smooth.x += (ex - smooth.x) * (1 - Math.exp(-dt * 6));
      smooth.y += (ey - smooth.y) * (1 - Math.exp(-dt * 6));

      // Expire ripples.
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (time - ripples[i].t > 1.9) ripples.splice(i, 1);
      }
      const rip = new Float32Array(16);
      for (let i = 0; i < 4; i++) {
        const r = ripples[i];
        if (!r) continue;
        rip[i * 4] = r.x / H;
        rip[i * 4 + 1] = 1 - r.y / H;
        rip[i * 4 + 2] = r.t;
        rip[i * 4 + 3] = 0.85;
      }

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, time);
      gl.uniform2f(uPointer, smooth.x, smooth.y);
      gl.uniform2f(uVel, smooth.vx, smooth.vy);
      gl.uniform1f(uEnergy, energy);
      gl.uniform1f(uDark, dark);
      gl.uniform4fv(uRip, rip);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      if (disposed) return;
      render(now);
      raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      if (reducedMq.matches || raf || disposed) return;
      then = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!pointer.has) {
        pointer.px = pointer.x;
        pointer.py = pointer.y;
        smooth.x = pointer.x / H;
        smooth.y = 1 - pointer.y / H;
      }
      pointer.has = true;
      wake();
    };

    const onDown = (e: PointerEvent) => {
      if (reducedMq.matches) return;
      ripples.push({ x: e.clientX, y: e.clientY, t: time });
      if (ripples.length > 4) ripples.shift();
      wake();
    };

    const onDarkChange = () => {
      darkTarget = document.body.classList.contains("is-dark") ? 1 : 0;
      if (reducedMq.matches) render(performance.now());
    };

    const observer = new MutationObserver(onDarkChange);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

    const onResize = () => {
      resize();
      if (reducedMq.matches) render(performance.now());
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    const onMotionChange = () => {
      if (reducedMq.matches) {
        cancelAnimationFrame(raf);
        raf = 0;
        render(performance.now());
      } else {
        wake();
      }
    };
    reducedMq.addEventListener?.("change", onMotionChange);

    onDarkChange();
    resize();
    if (reducedMq.matches) {
      render(performance.now());
    } else {
      wake();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      reducedMq.removeEventListener?.("change", onMotionChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="liquid-field"
    />
  );
}

export default LiquidField;
