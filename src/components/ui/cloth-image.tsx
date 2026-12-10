"use client";

import { useEffect, useRef, useState } from "react";
import type { Texture, BufferAttribute } from "three";

/**
 * ClothImage — the cloth effect lifted OUT of the "cloth-works-gallery"
 * component and applied to a single standalone image. STRICT EXTRACTION:
 * no scrolling row, no gallery chrome (links, pills, title, index view),
 * no demo posters — only the effect the gallery puts on its images:
 *
 *   · the image is a stretched membrane — every vertex is pulled back to
 *     its flat rest position (hard in the middle, soft at the edges),
 *     coupled to its neighbours so a push travels across as a wave, and
 *     damped so it settles in about a second (the Cloth class, verbatim);
 *   · unlit, so a flat image shows its exact colours, then darkened or
 *     lifted by how far each fold turns away from a light up and to the
 *     right (foldShade, verbatim);
 *   · the cursor pushes the surface where it passes — brushed along with
 *     the pointer and rippled outwards from it (tuned a touch stronger
 *     than the gallery, whose posters also ride a moving row);
 *   · a light synthesized breeze flutters the free edges between visits,
 *     so the cloth reads even when nobody is hovering (and on touch,
 *     where there is no hover);
 *   · left alone, it settles perfectly flat again.
 *
 * CUTOUT-AWARE: the gallery's posters are full-bleed artwork, so their
 * cloth hangs from the plane's own edges. A cutout image (a portrait on
 * transparency, a product shot, a logo) has its artwork in the middle —
 * so on load the texture's alpha is scanned once and the cloth's freedom
 * is re-anchored to the ARTWORK's bounds: the stiff core sits at the
 * content's center and the free edges trace its silhouette, exactly as
 * if the image were a full-bleed poster of its own content. Full-bleed
 * images (photos) scan as such and keep the gallery's behavior.
 *
 * The base <img> always renders (SEO, no-JS, lazy canvas) and the WebGL
 * canvas crossfades in over it once the texture is resident and the
 * first frame is drawn. prefers-reduced-motion and WebGL failure keep
 * the plain image, untouched.
 *
 * Drop-in usage for any future image:
 *
 *   <ClothImage src="/media/anything.png" alt="…" className="aspect-[4/3]" />
 */

/** How free a point of the cloth is: 0 at the image's middle, 1 at its
 *  corners. (Verbatim from the source component.) */
function edgeWeight(u: number, v: number) {
  const x = Math.abs(u - 0.5) * 2;
  const y = Math.abs(v - 0.5) * 2;
  return Math.min(1, 0.78 * Math.pow(x, 1.4) + 0.32 * y * y);
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* --- cloth ------------------------------------------------------------------ */

const SEG_X = 16;
const SEG_Y = 18;

/** The content rect in texture-UV space — where the actual artwork
 *  lives inside the (possibly transparent) image. */
interface ContentRect {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
}
const FULL_BLEED: ContentRect = { u0: 0, v0: 0, u1: 1, v1: 1 };

/** The membrane simulation, from the source component: every vertex is
 *  pulled back to its flat rest position (hard at the CONTENT's middle,
 *  soft at its edges), coupled to its neighbours so a push travels
 *  across as a wave, and damped so it settles in about a second. The
 *  cursor pushes the surface where it passes; the synthesized breeze
 *  drags the free edges and makes them flutter. */
class Cloth {
  n = (SEG_X + 1) * (SEG_Y + 1);
  off = new Float32Array(this.n * 3);
  vel = new Float32Array(this.n * 3);
  k = new Float32Array(this.n);
  e = new Float32Array(this.n);
  u = new Float32Array(this.n);
  v = new Float32Array(this.n);
  lap = new Float32Array(this.n * 3);
  awake = 1;

  constructor(content: ContentRect = FULL_BLEED) {
    const cu = Math.max(1e-4, content.u1 - content.u0);
    const cv = Math.max(1e-4, content.v1 - content.v0);
    for (let j = 0; j <= SEG_Y; j++) {
      for (let i = 0; i <= SEG_X; i++) {
        const p = j * (SEG_X + 1) + i;
        const u = i / SEG_X;
        const v = j / SEG_Y;
        // Position within the CONTENT, clamped — vertices outside the
        // artwork are fully free (they are transparent anyway).
        const cx = clamp01((u - content.u0) / cu);
        const cy = clamp01((v - content.v0) / cv);
        const e = edgeWeight(cx, cy);
        this.u[p] = u;
        this.v[p] = v;
        this.e[p] = e;
        this.k[p] = 150 * (1 - 0.88 * e);
      }
    }
  }

  step(
    dt: number,
    s: {
      w: number;
      h: number;
      vx: number;
      ax: number;
      t: number;
      seed: number;
      hx: number;
      hy: number;
      hf: number;
      hvx: number;
      hvy: number;
    },
  ) {
    const { off, vel, lap, k, e, u, v } = this;
    const W = SEG_X + 1;
    const C = 560;
    const D = 4.4;
    const scale = s.w / 260;
    const speed = Math.min(Math.abs(s.vx), 4200);
    const dir = s.vx < 0 ? -1 : 1;
    for (let j = 0; j <= SEG_Y; j++) {
      for (let i = 0; i <= SEG_X; i++) {
        const p = j * W + i;
        for (let c = 0; c < 3; c++) {
          const o = off[p * 3 + c];
          let sum = 0;
          let deg = 0;
          if (i > 0) {
            sum += off[(p - 1) * 3 + c];
            deg++;
          }
          if (i < SEG_X) {
            sum += off[(p + 1) * 3 + c];
            deg++;
          }
          if (j > 0) {
            sum += off[(p - W) * 3 + c];
            deg++;
          }
          if (j < SEG_Y) {
            sum += off[(p + W) * 3 + c];
            deg++;
          }
          lap[p * 3 + c] = sum - deg * o;
        }
      }
    }
    let energy = 0;
    // The cursor's reach — slightly wider than the gallery's (posters
    // ride a moving row; a standalone image only has the cursor).
    const hr = s.w * 0.4;
    const hr2 = hr * hr;
    for (let p = 0; p < this.n; p++) {
      const ep = e[p];
      const x3 = p * 3;
      let axx = -k[p] * off[x3] + C * lap[x3] - D * vel[x3];
      let ayy = -k[p] * off[x3 + 1] + C * lap[x3 + 1] - D * vel[x3 + 1];
      let azz = -k[p] * off[x3 + 2] + C * lap[x3 + 2] - D * vel[x3 + 2];
      // the breeze: free edges trail behind and the cloth yaws into it
      axx += (-1.3 * s.vx - 0.12 * s.ax) * ep;
      ayy += 0.35 * speed * ep * Math.sin(u[p] * 5.2 + s.t * 7 + s.seed);
      azz +=
        6.5 *
        speed *
        ep *
        Math.sin(5.4 * u[p] * dir + 2.2 * v[p] - s.t * 9.5 + s.seed) *
        scale;
      azz += 1.1 * s.vx * (u[p] - 0.5) * 2;
      // the cursor pushes the surface where it passes
      if (s.hf > 0) {
        const dx = (u[p] - 0.5) * s.w - s.hx;
        const dy = (0.5 - v[p]) * s.h - s.hy;
        const d2 = (dx * dx + dy * dy) / hr2;
        if (d2 < 6) {
          // brushed along with the cursor, and rippled outwards from it
          const g = Math.exp(-d2) * (0.35 + ep);
          axx += s.hvx * 12 * g;
          ayy += s.hvy * 12 * g;
          azz += s.hf * g * Math.sin(Math.sqrt(d2) * 5 - s.t * 13);
        }
      }
      vel[x3] += axx * dt;
      vel[x3 + 1] += ayy * dt;
      vel[x3 + 2] += azz * dt;
      energy +=
        vel[x3] * vel[x3] + vel[x3 + 1] * vel[x3 + 1] + vel[x3 + 2] * vel[x3 + 2];
    }
    const lim = s.w * 0.42;
    for (let q = 0; q < this.n * 3; q++) {
      let o = off[q] + vel[q] * dt;
      if (o > lim) {
        o = lim;
        vel[q] *= 0.5;
      } else if (o < -lim) {
        o = -lim;
        vel[q] *= 0.5;
      }
      off[q] = o;
      energy += o * o * 0.5;
    }
    this.awake = energy / this.n;
  }

  settle() {
    this.off.fill(0);
    this.vel.fill(0);
    this.awake = 0;
  }
}

/** Unlit, so a flat image shows its exact colours, then darkened or
 *  lifted by how far each fold turns away from a light up and to the
 *  right. Flat cloth gets a factor of exactly 1. (Verbatim.) */
function foldShade(shader: { vertexShader: string; fragmentShader: string }) {
  shader.vertexShader =
    "varying vec3 vFoldN;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nvFoldN = normalize(normalMatrix * normal);",
    );
  shader.fragmentShader =
    "varying vec3 vFoldN;\n" +
    shader.fragmentShader.replace(
      "#include <map_fragment>",
      [
        "#include <map_fragment>",
        "vec3 fn = normalize(vFoldN) * (gl_FrontFacing ? 1.0 : -1.0);",
        "vec3 fl = normalize(vec3(0.35, 0.55, 1.0));",
        "float fs = clamp(0.3 + 0.7 * dot(fn, fl) / fl.z, 0.38, 1.12);",
        "diffuseColor.rgb *= gl_FrontFacing ? fs : fs * 0.78;",
      ].join("\n"),
    );
}

/* --- helpers ------------------------------------------------------------------- */

/** A gusty, never-quite-periodic wind in [0, ~1]: three slow sines beat
 *  against each other so the flutter swells and fades organically
 *  instead of looping. Drives the same "row velocity" terms the gallery
 *  feeds with a drag — here nobody drags, so the wind stands in. */
function gust(t: number, seed: number) {
  const a = Math.sin(t * 0.37 + seed * 1.7);
  const b = Math.sin(t * 0.913 + seed * 4.1 + 1.3);
  const c = Math.sin(t * 0.171 + seed * 0.6);
  return Math.max(0, 0.5 + 0.34 * a + 0.24 * b * Math.max(0, c));
}

/** Scan the loaded image's alpha once at low resolution and return the
 *  artwork's bounds in texture-UV space (v flipped — texture v=1 is the
 *  image's top). Full-bleed images come back as the full unit square
 *  and behave exactly like the gallery's posters. */
function scanContentRect(
  img: HTMLImageElement | ImageBitmap | HTMLCanvasElement,
): ContentRect {
  try {
    const S = 64;
    const c = document.createElement("canvas");
    c.width = S;
    c.height = S;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return FULL_BLEED;
    ctx.drawImage(img, 0, 0, S, S);
    const data = ctx.getImageData(0, 0, S, S).data;
    let x0 = S;
    let y0 = S;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (data[(y * S + x) * 4 + 3] > 12) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return FULL_BLEED;
    // a cell of slack so the artwork's very edge stays free
    x0 = Math.max(0, x0 - 1);
    y0 = Math.max(0, y0 - 1);
    x1 = Math.min(S - 1, x1 + 1);
    y1 = Math.min(S - 1, y1 + 1);
    // full-bleed (a photo): keep the gallery's exact behavior
    if (x0 === 0 && y0 === 0 && x1 >= S - 2 && y1 >= S - 2) return FULL_BLEED;
    return {
      u0: x0 / S,
      u1: (x1 + 1) / S,
      v0: 1 - (y1 + 1) / S,
      v1: 1 - y0 / S,
    };
  } catch {
    return FULL_BLEED;
  }
}

/* --- component ---------------------------------------------------------------- */

export interface ClothImageProps {
  src: string;
  alt: string;
  /** Wrapper classes — own the frame: aspect ratio, radius, borders
   *  (e.g. "aspect-[3/4] rounded-2xl border border-dx-line"). */
  className?: string;
  /** How the image fills the wrapper — "cover" crops to fill (like
   *  object-cover), "contain" letterboxes to the image's own aspect
   *  (like object-contain). Default "cover". */
  fit?: "contain" | "cover";
  /** Idle breeze strength, 0–1 (default 0.4). 0 = the cloth only moves
   *  under the cursor. */
  breeze?: number;
  /** Cursor ripples (default true). */
  interactive?: boolean;
  /** Phase seed — neighboring cloth images flap out of sync. */
  seed?: number;
  /** Extra classes for the base <img> (the pre-canvas layer). */
  imgClassName?: string;
  /** Paints a permanent backdrop UNDER the (possibly cutout) artwork,
   *  composited INTO the cloth texture: the whole frame — backdrop +
   *  artwork — ripples as ONE full-bleed cloth, exactly like a printed
   * poster. Receives the 2d context and the composite's pixel size.
   *  While the cloth is live the plain <img> layer is hidden, so a
   *  cutout never shows a static twin behind the moving cloth. */
  backdrop?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  /** Artwork inset inside the composite when a backdrop is set — a
   *  fraction of the composite's min dimension (default 0). */
  inset?: number;
}

export function ClothImage({
  src,
  alt,
  className,
  fit = "cover",
  breeze = 0.4,
  interactive = true,
  seed = 0,
  imgClassName,
  backdrop,
  inset = 0,
}: ClothImageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** Flips once the WebGL layer has drawn its first frame — the canvas
   *  crossfades in over the base image. */
  const [live, setLive] = useState(false);

  // Live prop values for the engine loop (rebuilt only on src/fit/inset —
  // the backdrop painter is read through a ref so an inline arrow prop
  // never restarts the WebGL engine).
  const settings = useRef({ breeze, interactive, seed });
  settings.current = { breeze, interactive, seed };
  const backdropRef = useRef(backdrop);
  backdropRef.current = backdrop;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      let gl: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        gl = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        return; // no WebGL — the base image simply stays
      }
      gl.setClearColor(0x000000, 0);
      gl.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 10, 10000);
      let cloth = new Cloth();

      const geo = new THREE.PlaneGeometry(1, 1, SEG_X, SEG_Y);
      const mat = new THREE.MeshBasicMaterial({
        side: THREE.DoubleSide,
        transparent: true,
      });
      mat.onBeforeCompile = foldShade;
      const mesh = new THREE.Mesh(geo, mat);
      scene.add(mesh);

      // The image, as a texture — the gallery's own loader settings.
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");

      /** Composite the backdrop + artwork into ONE full-bleed poster —
       *  the whole frame (white studio card and all) becomes a single
       *  cloth, so the effect reads on the CONTAINER, never as a loose
       *  cutout floating over a static background. */
      function compositePoster(
        img: HTMLImageElement | ImageBitmap | HTMLCanvasElement,
      ): HTMLCanvasElement {
        const iw = (img as HTMLImageElement).width || 1024;
        const ih = (img as HTMLImageElement).height || 1024;
        const wrapAspect = W > 0 && H > 0 ? W / H : 3 / 4;
        // a comfortable working resolution, capped
        let cw = Math.min(1280, Math.max(720, Math.round(W * 1.5)) || 900);
        let ch = Math.round(cw / wrapAspect);
        if (ch > 1600) {
          ch = 1600;
          cw = Math.round(ch * wrapAspect);
        }
        const c = document.createElement("canvas");
        c.width = cw;
        c.height = ch;
        const ctx = c.getContext("2d");
        if (!ctx) return c;
        // the backdrop first — the studio card's own surface
        try {
          backdropRef.current?.(ctx, cw, ch);
        } catch {
          /* painter failure — keep whatever painted */
        }
        // the artwork, contain-fit inside the inset margin
        const m = Math.min(cw, ch) * inset;
        const bw = cw - m * 2;
        const bh = ch - m * 2;
        const s = Math.min(bw / iw, bh / ih);
        const dw = iw * s;
        const dh = ih * s;
        ctx.drawImage(
          img as CanvasImageSource,
          (cw - dw) / 2,
          (ch - dh) / 2,
          dw,
          dh,
        );
        return c;
      }


      let W = 1;
      let H = 1;
      let pw = 1;
      let ph = 1;
      let tex: Texture | null = null;
      let imgAspect = 0;
      let shown = false;

      /** The membrane's vertices, written each frame in plane-local
       *  pixel coords (verbatim from the gallery's writeGeometry). */
      const pos = geo.attributes.position as BufferAttribute;
      const arr = pos.array as Float32Array;
      function writeGeometry() {
        const o = cloth.off;
        for (let p = 0; p < cloth.n; p++) {
          arr[p * 3] = (cloth.u[p] - 0.5) * pw + o[p * 3];
          arr[p * 3 + 1] = (0.5 - cloth.v[p]) * ph + o[p * 3 + 1];
          arr[p * 3 + 2] = o[p * 3 + 2];
        }
        pos.needsUpdate = true;
        geo.computeVertexNormals();
      }

      /** Size the plane for the fit mode and crop the texture UVs to
       *  match ("cover" crops like object-cover; "contain" letterboxes
       *  the plane to the image's own aspect). */
      function layout() {
        if (!W || !H) return;
        if (fit === "contain" && imgAspect > 0) {
          // the whole image, centered — the plane takes its aspect
          if (imgAspect > W / H) {
            pw = W;
            ph = W / imgAspect;
          } else {
            ph = H;
            pw = H * imgAspect;
          }
          if (tex) {
            tex.repeat.set(1, 1);
            tex.offset.set(0, 0);
          }
        } else {
          // fill the frame, cropping the overflow
          pw = W;
          ph = H;
          if (tex && imgAspect > 0) {
            const frameAspect = W / H;
            let fx = 1;
            let fy = 1;
            if (imgAspect > frameAspect) {
              fx = frameAspect / imgAspect;
            } else {
              fy = imgAspect / frameAspect;
            }
            tex.repeat.set(fx, fy);
            tex.offset.set((1 - fx) / 2, (1 - fy) / 2);
          }
        }
        writeGeometry();
      }

      function resize() {
        if (!wrap) return;
        const r = wrap.getBoundingClientRect();
        W = Math.max(1, r.width);
        H = Math.max(1, r.height);
        gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        gl.setSize(W, H, false);
        camera.aspect = W / H;
        camera.position.set(0, 0, H / 2 / Math.tan((22.5 * Math.PI) / 180));
        camera.far = camera.position.z * 4;
        camera.updateProjectionMatrix();
        layout();
      }

      // The pointer, tracked like the gallery's engine: position, speed
      // and velocity (clamped), decaying when the cursor rests.
      const hover = {
        x: 0,
        y: 0,
        inside: false,
        speed: 0,
        vx: 0,
        vy: 0,
        lastX: 0,
        lastY: 0,
        lastT: 0,
      };
      const onPointerMove = (e: PointerEvent) => {
        const r = wrap.getBoundingClientRect();
        const now = performance.now();
        const dt = Math.max(8, now - hover.lastT) / 1000;
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        if (hover.inside) {
          const sp = Math.hypot(x - hover.lastX, y - hover.lastY) / dt;
          hover.speed = Math.max(hover.speed, Math.min(sp, 2600));
          const k = sp > 2600 ? 2600 / sp : 1;
          hover.vx = ((x - hover.lastX) / dt) * k;
          hover.vy = ((y - hover.lastY) / dt) * k;
        } else {
          // a welcome push — even a slow entry ripples the cloth once
          hover.speed = Math.max(hover.speed, 150);
        }
        hover.x = x;
        hover.y = y;
        hover.inside = true;
        hover.lastX = x;
        hover.lastY = y;
        hover.lastT = now;
      };
      const onPointerLeave = () => {
        hover.inside = false;
      };
      wrap.addEventListener("pointermove", onPointerMove, { passive: true });
      wrap.addEventListener("pointerleave", onPointerLeave, { passive: true });
      wrap.addEventListener("pointercancel", onPointerLeave, { passive: true });

      const ro = new ResizeObserver(resize);
      ro.observe(wrap);
      resize();

      // The frame loop — runs only while the image is on screen.
      let raf = 0;
      let visible = true;
      let t = 0;
      let last = performance.now();
      let vxSmooth = 0;
      let axSmooth = 0;

      function frame() {
        raf = requestAnimationFrame(frame);
        if (!visible || !tex) return;
        const now = performance.now();
        const dframe = Math.min(0.05, (now - last) / 1000);
        last = now;
        t += dframe;

        // The breeze stands in for the gallery's row velocity: gusts of
        // "wind" drag the free edges and flutter them, then calm.
        const { breeze: br, interactive: act, seed: sd } = settings.current;
        const wind = br * 240 * gust(t, sd);
        vxSmooth += (wind - vxSmooth) * Math.min(1, dframe * 3.2);
        axSmooth += ((wind - vxSmooth) * 14 - axSmooth) * Math.min(1, dframe * 10);

        hover.speed *= Math.exp(-dframe * 7);
        hover.vx *= Math.exp(-dframe * 7);
        hover.vy *= Math.exp(-dframe * 7);

        // The cursor's push, in plane-local coords (y up) — the same
        // proximity test as the gallery, the force tuned for a
        // standalone image (the gallery's posters also ride a row).
        let hf = 0;
        let hx = 0;
        let hy = 0;
        let hvx = 0;
        let hvy = 0;
        if (act && hover.inside && hover.speed > 20) {
          hx = hover.x - W / 2;
          hy = H / 2 - hover.y;
          if (Math.abs(hx) < pw * 0.75 && Math.abs(hy) < ph * 0.75) {
            hf = hover.speed * 42;
            hvx = hover.vx;
            hvy = -hover.vy;
          }
        }

        const sub = Math.max(1, Math.ceil(dframe / (1 / 120)));
        const dt = dframe / sub;
        const moving = Math.abs(vxSmooth) > 4 || Math.abs(axSmooth) > 40 || hf > 0;
        if (moving || cloth.awake > 0.02) {
          for (let s = 0; s < sub; s++) {
            cloth.step(dt, {
              w: pw,
              h: ph,
              vx: vxSmooth,
              ax: axSmooth,
              t,
              seed: sd * 1.7,
              hx,
              hy,
              hf,
              hvx,
              hvy,
            });
          }
        } else if (cloth.awake > 0) {
          cloth.settle();
        }

        writeGeometry();
        gl.render(scene, camera);

        if (!shown) {
          shown = true;
          setLive(true);
        }
      }

      const io = new IntersectionObserver((entries) => {
        visible = entries[0] ? entries[0].isIntersecting : true;
      });
      io.observe(wrap);
      raf = requestAnimationFrame(frame);

      // The texture — once resident, the cloth takes the stage. A
      // cutout image re-anchors the cloth to its artwork's bounds; a
      // BACKDROP composite turns the whole frame into one full-bleed
      // poster whose cloth hangs from the frame's own edges.
      const pending = loader.load(
        src,
        (loaded) => {
          if (disposed) return;
          loaded.colorSpace = THREE.SRGBColorSpace;
          loaded.anisotropy = 4;
          const img = loaded.image as
            | HTMLImageElement
            | ImageBitmap
            | HTMLCanvasElement
            | undefined;
          if (backdropRef.current && img && "width" in img && img.width && img.height) {
            // ONE composited poster — backdrop + artwork, full-bleed.
            const poster = compositePoster(img);
            const tex2 = new THREE.CanvasTexture(poster);
            tex2.colorSpace = THREE.SRGBColorSpace;
            tex2.anisotropy = 4;
            tex = tex2;
            mat.map = tex;
            mat.needsUpdate = true;
            imgAspect = poster.width / poster.height; // == the frame's
            cloth = new Cloth(FULL_BLEED); // hangs from the frame edges
            loaded.dispose(); // the raw artwork lives on in the poster
          } else {
            tex = loaded;
            mat.map = tex;
            mat.needsUpdate = true;
            if (img && "width" in img && img.width && img.height) {
              imgAspect = img.width / img.height;
              cloth = new Cloth(scanContentRect(img));
            }
          }
          layout();
        },
        undefined,
        () => {
          /* the image failed as a texture — the base <img> stays */
        },
      );

      cleanup = () => {
        disposed = true;
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        wrap.removeEventListener("pointermove", onPointerMove);
        wrap.removeEventListener("pointerleave", onPointerLeave);
        wrap.removeEventListener("pointercancel", onPointerLeave);
        pending.dispose();
        tex?.dispose();
        geo.dispose();
        mat.dispose();
        gl.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [src, fit, inset]);

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{ position: "relative", overflow: "hidden" }}
    >
      {/* The base image — always present (SEO, no-JS, the pre-canvas
          layer) and the permanent fallback for reduced motion and
          missing WebGL. Once the cloth canvas has drawn, the base img
          CROSSFADES OUT: for a cutout the canvas is transparent where
          the artwork is, and a static base layer under the moving
          cloth would read as a duplicated twin of the subject. */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={`absolute inset-0 h-full w-full select-none ${
          fit === "contain" ? "object-contain" : "object-cover"
        }${imgClassName ? ` ${imgClassName}` : ""}`}
        style={{
          opacity: live ? 0 : 1,
          transition: "opacity 0.45s ease",
          boxSizing: backdrop ? "border-box" : undefined,
          padding: backdrop ? `${Math.round(inset * 100)}%` : undefined,
          objectFit: backdrop ? "contain" : undefined,
        }}
      />
      {/* The cloth — crossfades in over the image once it has drawn. */}
      <canvas
        ref={canvasRef}
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          opacity: live ? 1 : 0,
          transition: "opacity 0.5s ease",
        }}
      />
    </div>
  );
}

export default ClothImage;
