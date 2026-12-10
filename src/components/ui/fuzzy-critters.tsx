"use client";

/**
 * FUZZY CRITTERS — the shared character system.
 *
 * Everything that makes a critter a critter lives here, ported from the
 * reference FuzzyCritterFooter code prompt: the six body shapes (cloud,
 * flower, cube, triangle, bean, puff), the instanced fur strand field
 * with wind/jolt/stroke shaders, the pill eyes with gaze and blink, and
 * the rig builder that assembles one creature as a THREE group tree.
 *
 * Both stages build their cast through `buildCritterRig`:
 *  - ui/fuzzy-critter-footer.tsx — the footer physics playground
 *  - site/home/critter-field-3d.tsx — the hero crew (stacking, falling)
 *  - site/core/agent-avatar.tsx — tiny offscreen snapshots for chips
 *
 * The fur shader gained one uniform over the reference (`uFade`, an
 * alpha multiplier that defaults to 1) so the hero can dissolve its
 * crew into the scroll wash; the footer never touches it.
 */

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* ============================================================
   TYPES — the cast sheet
   ============================================================ */

export type CritterShape = "cloud" | "flower" | "cube" | "triangle" | "bean" | "puff";
export type CritterEyes = "pills" | "short" | "dashes" | "big";

export type Critter = {
  shape: CritterShape;
  /** [root, tip] fur colours */
  colors: [string, string];
  eyes: CritterEyes;
  /** Relative size, 0.5–1.8 */
  size?: number;
};

/** The reference cast — six residents, left to right. */
export const DEFAULT_CRITTERS: Critter[] = [
  { shape: "cloud", colors: ["#f0bc14", "#ffdc64"], eyes: "dashes", size: 1.08 },
  { shape: "flower", colors: ["#e26a9d", "#ffbdd9"], eyes: "short", size: 0.86 },
  { shape: "cube", colors: ["#2e7ed6", "#b3e0ff"], eyes: "pills", size: 1.22 },
  { shape: "triangle", colors: ["#fc3b2f", "#ffa89c"], eyes: "short", size: 1.05 },
  { shape: "bean", colors: ["#32b763", "#baf3ca"], eyes: "big", size: 0.96 },
  { shape: "puff", colors: ["#a88cf0", "#e6dcff"], eyes: "pills", size: 0.95 },
];

/* ============================================================
   FUR — one tapered card per strand, five segments, root → tip
   ============================================================ */

export const FUR_VERT =
  "attribute vec3 aRoot;attribute vec3 aNrm;attribute vec4 aHair;" +
  "uniform float uTime,uWind,uJolt,uStroke;uniform vec3 uHand;" +
  "varying float vS;varying float vTint;varying vec3 vN;" +
  "void main(){" +
  "float s=position.y;float s2=s*s;vec3 n=normalize(aNrm);" +
  "vec3 ref=abs(n.y)<0.9?vec3(0.,1.,0.):vec3(1.,0.,0.);" +
  "vec3 u=normalize(cross(n,ref));vec3 v=cross(n,u);" +
  "float cs=cos(aHair.x),sn=sin(aHair.x);vec3 side=u*cs+v*sn;vec3 lean=v*cs-u*sn;" +
  "float len=aHair.y;" +
  "vec3 p=aRoot+side*position.x+n*s*len+lean*aHair.z*s2*len;" +
  "float sway=0.7*sin(uTime*1.1+dot(aRoot,vec3(1.6,1.2,1.4)))+0.3*sin(uTime*1.7+dot(aRoot,vec3(-2.,2.5,.6)));" +
  "vec3 wd=normalize(vec3(1.,0.,.45));wd-=n*dot(wd,n);" +
  "p+=wd*(sway*uWind*s2*len*.55);" +
  "p+=side*(sin(uTime*32.+aHair.w*40.)*uJolt*s2*len*.45);" +
  "vec3 off=aRoot-uHand;float f=uStroke*smoothstep(.42,0.,length(off));" +
  "vec3 tang=off-n*dot(off,n);tang=length(tang)>1e-4?normalize(tang):side;" +
  "p+=tang*(f*s2*len*1.5)-n*(f*s*len*.35);" +
  "vS=s;vTint=aHair.w;vN=normalize(mat3(modelMatrix)*n);" +
  "gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}";

export const FUR_FRAG =
  "uniform vec3 uRoot,uMid,uTip,uSun;uniform float uFade;" +
  "varying float vS;varying float vTint;varying vec3 vN;" +
  "void main(){" +
  "vec3 c=mix(uRoot,uMid,smoothstep(0.,.45,vS));c=mix(c,uTip,smoothstep(.5,1.,vS));" +
  "c*=.94+vTint*.12;" +
  "float lit=max(dot(normalize(vN),normalize(uSun)),0.)*.32+.8;" +
  "c*=lit*mix(.86,1.,smoothstep(0.,.5,vS));" +
  "gl_FragColor=vec4(c,uFade);}";

/** [radius, length, tilt (rad), half spacing] of the two white eye pills */
export const EYES: Record<CritterEyes, [number, number, number, number]> = {
  pills: [0.055, 0.11, 0, 0.13],
  short: [0.04, 0.06, 0, 0.1],
  dashes: [0.038, 0.13, 1.2, 0.15],
  big: [0.068, 0.11, 0, 0.115],
};
export const EYE_LINE: Record<CritterShape, number> = {
  cloud: 0.05,
  flower: 0.05,
  cube: 0.05,
  triangle: -0.16,
  bean: 0.02,
  puff: -0.03,
};

/* ============================================================
   GEOMETRY — the six bodies
   ============================================================ */

/** Deterministic index-seeded pseudo-random in [0, 1). */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Darken toward black by k, in display (sRGB) terms */
export function darker(hex: string, k: number): THREE.Color {
  const s = { r: 0, g: 0, b: 0 };
  new THREE.Color(hex).getRGB(s, THREE.SRGBColorSpace);
  return new THREE.Color().setRGB(s.r * (1 - k), s.g * (1 - k), s.b * (1 - k), THREE.SRGBColorSpace);
}

function puffUp(outline: THREE.Shape): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(outline, {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 6,
    curveSegments: 24,
  });
  g.center();
  return smooth(g);
}

function smooth(g: THREE.BufferGeometry): THREE.BufferGeometry {
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  const m = mergeVertices(g, 1e-3);
  m.computeVertexNormals();
  g.dispose();
  return m;
}

function polar(radius: (t: number) => number, sx = 1, sy = 1, steps = 180): THREE.Shape {
  const s = new THREE.Shape();
  for (let k = 0; k <= steps; k++) {
    const t = (k / steps) * Math.PI * 2;
    const r = radius(t);
    const x = Math.cos(t + Math.PI / 2) * r * sx;
    const y = Math.sin(t + Math.PI / 2) * r * sy;
    if (k) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  return s;
}

export function bodyGeometry(shape: CritterShape): THREE.BufferGeometry {
  if (shape === "cube") return new RoundedBoxGeometry(1, 1, 1, 8, 0.24);
  if (shape === "cloud")
    return puffUp(polar((t) => 0.5 + 0.055 * Math.cos(5 * t + 0.6) + 0.03 * Math.cos(3 * t + 1.4)));
  if (shape === "flower") return puffUp(polar((t) => 0.47 + 0.15 * Math.cos(5 * t)));
  if (shape === "puff") {
    const s = new THREE.Shape();
    for (let k = 0; k <= 200; k++) {
      const t = (k / 200) * Math.PI * 2;
      const top = Math.min(1, Math.max(0, Math.sin(t) * 1.6)); // bumps only along the top
      const r = 0.46 + 0.08 * Math.cos(6 * t + Math.PI) * top;
      const x = Math.cos(t) * r * 1.32;
      const y = Math.sin(t) * r * 0.82;
      if (k) s.lineTo(x, y);
      else s.moveTo(x, y);
    }
    return puffUp(s);
  }
  if (shape === "bean") {
    const s = new THREE.Shape();
    const half = 0.64;
    const rad = 0.36;
    s.moveTo(-half + rad, -rad);
    s.lineTo(half - rad, -rad * 0.92);
    s.absarc(half - rad, 0, rad * 0.97, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(-half + rad, rad);
    s.absarc(-half + rad, 0, rad, Math.PI / 2, (Math.PI * 3) / 2, false);
    return puffUp(s);
  }
  // rounded triangle: each corner replaced by a quadratic through the vertex
  const pts = [
    [0, 0.6],
    [-0.66, -0.46],
    [0.66, -0.46],
  ];
  const cut = 0.16;
  const s = new THREE.Shape();
  pts.forEach((p, k) => {
    const prev = pts[(k + 2) % 3];
    const next = pts[(k + 1) % 3];
    const lp = Math.hypot(prev[0] - p[0], prev[1] - p[1]);
    const ln = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const a = [p[0] + ((prev[0] - p[0]) * cut) / lp, p[1] + ((prev[1] - p[1]) * cut) / lp];
    const b = [p[0] + ((next[0] - p[0]) * cut) / ln, p[1] + ((next[1] - p[1]) * cut) / ln];
    if (k) s.lineTo(a[0], a[1]);
    else s.moveTo(a[0], a[1]);
    s.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  });
  s.closePath();
  return puffUp(s);
}

/** Half the on-screen width of a body turned by its resting tilt and yaw */
export function halfWidth(geo: THREE.BufferGeometry, tilt: number, yaw: number): number {
  const pos = geo.getAttribute("position");
  const v = new THREE.Vector3();
  const turn = new THREE.Euler(tilt, yaw, 0);
  let m = 0;
  for (let k = 0; k < pos.count; k++)
    m = Math.max(m, Math.abs(v.fromBufferAttribute(pos, k).applyEuler(turn).x));
  return m;
}

/** One tapered card per strand: 5 segments, root at y=0, tip at y=1 */
export function strandCard(): { pos: number[]; idx: number[] } {
  const segs = 5;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k <= segs; k++) {
    const t = k / segs;
    const half = 0.019 * Math.pow(1 - t, 0.85) + 0.0008;
    pos.push(-half, t, 0, half, t, 0);
  }
  for (let k = 0; k < segs; k++) {
    const a = k * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return { pos, idx };
}

/* ============================================================
   TEXTURES — the shadow blob + the glow sprite
   ============================================================ */

/** The soft radial blob used as each critter's floor shadow. */
export function makeBlobTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  if (x) {
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, "rgba(20,20,30,0.34)");
    g.addColorStop(0.5, "rgba(20,20,30,0.14)");
    g.addColorStop(1, "rgba(20,20,30,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

/** The additive glow sprite that keeps critters legible on dark canvases. */
export function makeGlowTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.35, "rgba(255,255,255,0.32)");
  g.addColorStop(0.7, "rgba(255,255,255,0.08)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ============================================================
   THE RIG — one assembled creature
   ============================================================ */

/** Uniforms shared by every rig in a scene (time, wind, sun). */
export interface CritterSceneShared {
  uTime: { value: number };
  uWind: { value: number };
  uSun: { value: THREE.Vector3 };
}

export interface CritterRig {
  shape: CritterShape;
  /** Size multiplier, clamped 0.5–1.8 */
  k: number;
  /** Resting yaw baked into the inner group */
  yaw: number;
  /** On-screen half-width at scale 1, longest (curled) fur included */
  reach: number;
  outer: THREE.Group;
  inner: THREE.Group;
  eyes: THREE.Group[];
  pupils: THREE.Mesh[];
  /** Body-space height of the eye line (for gaze targeting) */
  eyeY: number;
  u: {
    uJolt: { value: number };
    uStroke: { value: number };
    uHand: { value: THREE.Vector3 };
    uFade: { value: number };
  };
  /* animation state — the footer drives all of it, the hero a subset */
  spin: number;
  spinV: number;
  sq: number;
  sqV: number;
  jx: number;
  jy: number;
  jvx: number;
  jvy: number;
  blinkAt: number;
  blink: number;
  lastThud: number;
  /** Cross-rig fade (fur + body + eyes) for dissolve exits. 1 = solid. */
  setFade(v: number): void;
  dispose(): void;
}

/**
 * Build one critter: body mesh, sampled fur field, pill eyes — grouped as
 * outer (stage placement) → inner (resting tilt/yaw + jiggle offset).
 * The caller adds `outer` to its scene and sets outer.scale to the world
 * size (the footer uses `unit * k`, the hero its own world scale).
 */
export function buildCritterRig(
  spec: Critter,
  seed: number,
  strands: number,
  shared: CritterSceneShared,
  white?: THREE.MeshBasicMaterial,
): CritterRig {
  const k = Math.max(0.5, Math.min(1.8, spec.size ?? 1));
  const geo = bodyGeometry(spec.shape);
  geo.computeBoundingBox();
  const front = geo.boundingBox ? geo.boundingBox.max.z : 0.3;
  const yaw = -0.22 + hash(seed * 3.3) * 0.3;
  const reach = halfWidth(geo, 0.16, yaw) + 0.24; // fur included
  const core = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(spec.colors[0]),
      toneMapped: false,
      transparent: true,
    }),
  );
  const [er, el, tilt, gap] = EYES[spec.eyes];
  const eyeY = EYE_LINE[spec.shape];
  const clear = er + el / 2 + 0.09;

  // fur roots sampled over the body; strands near the eyes are trimmed so
  // the eyes sit in a dip
  const sampler = new MeshSurfaceSampler(core).build();
  const roots = new Float32Array(strands * 3);
  const nrms = new Float32Array(strands * 3);
  const hair = new Float32Array(strands * 4);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let s = 0; s < strands; s++) {
    const sd = s * 7.13 + seed * 97;
    sampler.sample(p, n);
    n.normalize();
    let len = 0.15 * (0.86 + hash(sd + 3.1) * 0.28);
    if (n.z > 0.4 && p.z > front - 0.2) {
      const d = Math.min(
        Math.hypot(p.x - gap, p.y - eyeY),
        Math.hypot(p.x + gap, p.y - eyeY),
      );
      if (d < clear) len *= 0.08 + 0.92 * (d / clear) ** 2;
    }
    const bend =
      n.z > 0.55
        ? (0.42 + hash(sd + 7.9) * 0.36) * Math.min(1, len / 0.12)
        : (hash(sd + 7.9) - 0.5) * 0.38;
    roots.set([p.x, p.y, p.z], s * 3);
    nrms.set([n.x, n.y, n.z], s * 3);
    hair.set([hash(sd + 5.3) * Math.PI * 2, len, bend, hash(sd + 9.2)], s * 4);
  }
  const card = strandCard();
  const fg = new THREE.InstancedBufferGeometry();
  fg.setAttribute("position", new THREE.Float32BufferAttribute(card.pos, 3));
  fg.setIndex(card.idx);
  fg.setAttribute("aRoot", new THREE.InstancedBufferAttribute(roots, 3));
  fg.setAttribute("aNrm", new THREE.InstancedBufferAttribute(nrms, 3));
  fg.setAttribute("aHair", new THREE.InstancedBufferAttribute(hair, 4));
  fg.instanceCount = strands;
  const u = {
    uJolt: { value: 0 },
    uStroke: { value: 0 },
    uHand: { value: new THREE.Vector3(9, 9, 9) },
    uFade: { value: 1 },
  };
  // ShaderMaterial skips the output transform, so hand it display-space colours
  const disp = (c: THREE.Color) => c.clone().convertLinearToSRGB();
  const furMat = new THREE.ShaderMaterial({
    vertexShader: FUR_VERT,
    fragmentShader: FUR_FRAG,
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {
      uTime: shared.uTime,
      uWind: shared.uWind,
      uSun: shared.uSun,
      uRoot: { value: disp(darker(spec.colors[0], 0.2)) },
      uMid: { value: disp(new THREE.Color(spec.colors[0])) },
      uTip: { value: disp(new THREE.Color(spec.colors[1])) },
      ...u,
    },
  });
  const fur = new THREE.Mesh(fg, furMat);
  fur.frustumCulled = false;

  const ownsWhite = !white;
  const eyeMat =
    white ??
    new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true });
  const face = new THREE.Group();
  face.position.set(0, eyeY, front + 0.13);
  const pill = new THREE.CapsuleGeometry(er, el, 6, 16);
  const eyes: THREE.Group[] = [];
  const pupils: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const lid = new THREE.Group();
    lid.position.x = side * gap;
    const m = new THREE.Mesh(pill, eyeMat);
    m.rotation.z = -tilt;
    m.scale.z = 0.45;
    lid.add(m);
    face.add(lid);
    eyes.push(lid);
    pupils.push(m);
  }
  const inner = new THREE.Group();
  inner.add(core, fur, face);
  inner.rotation.set(0.16, yaw, 0);
  const outer = new THREE.Group();
  outer.add(inner);

  return {
    shape: spec.shape,
    k,
    yaw,
    reach,
    outer,
    inner,
    eyes,
    pupils,
    eyeY,
    u,
    spin: 0,
    spinV: 0,
    sq: 0,
    sqV: 0,
    jx: 0,
    jy: 0,
    jvx: 0,
    jvy: 0,
    blinkAt: 1 + hash(seed * 5.5) * 4,
    blink: -1,
    lastThud: 0,
    setFade(v: number) {
      const f = Math.max(0, Math.min(1, v));
      u.uFade.value = f;
      (core.material as THREE.MeshBasicMaterial).opacity = f;
      eyeMat.opacity = f;
    },
    dispose() {
      geo.dispose();
      fg.dispose();
      furMat.dispose();
      pill.dispose();
      (core.material as THREE.Material).dispose();
      if (ownsWhite) eyeMat.dispose();
    },
  };
}
