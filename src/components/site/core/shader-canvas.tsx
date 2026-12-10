"use client";

import { useEffect, useRef, useState } from "react";

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const NOISE = `
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  ) * 2.0 - 1.0;
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.0;
    a *= 0.5;
  }
  return v;
}
`;

/**
 * FIELD — ambient domain-warped chrome wash (section backgrounds).
 */
const FRAG_FIELD = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform vec3 u_base;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform float u_intensity;
${NOISE}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 aspect = vec2(u_res.x / u_res.y, 1.0);
  vec2 p = uv * aspect * 1.5;

  float t = u_time * 0.05;

  vec2 m = u_pointer * aspect * 1.5;
  vec2 toM = p - m;
  float md = length(toM);
  float ripple = sin(md * 15.0 - u_time * 1.7) * exp(-md * 2.2);
  p += normalize(toM + 1e-4) * ripple * 0.18;

  vec2 q = vec2(fbm(p + t * 0.8), fbm(p + vec2(5.2, 1.3) - t * 0.6));
  vec2 r = vec2(
    fbm(p + 2.2 * q + vec2(1.7, 9.2) + 0.26 * t),
    fbm(p + 2.2 * q + vec2(8.3, 2.8) - 0.22 * t)
  );
  float f = fbm(p + 2.4 * r);

  float streak = fbm(vec2(p.x * 0.32, p.y * 3.6) + r * 1.4);

  float band = f * 0.5 + 0.5;
  vec3 col = mix(u_base, u_c1, smoothstep(0.12, 0.82, band));
  col = mix(col, u_c2, smoothstep(0.58, 1.0, band + streak * 0.14) * 0.6);

  float spec = pow(smoothstep(0.6, 0.96, band + streak * 0.2), 3.0);
  vec3 iri = 0.5 + 0.5 * cos(6.28318 * (band * 0.32 + vec3(0.0, 0.33, 0.67)) + 1.4);
  col += mix(vec3(1.0), iri, 0.42) * spec * 0.3;

  float sheen = smoothstep(0.03, 0.0, abs(uv.y - (0.52 + 0.16 * sin(uv.x * 2.1 + t * 2.2))));
  col += vec3(1.0) * sheen * 0.045;

  float d = length(uv - 0.5);
  col *= 1.0 - 0.34 * pow(d, 1.4);

  col *= u_intensity;
  gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * BLOB — the hero centerpiece: an organic liquid-chrome body with a crisp
 * silhouette, broad coherent studio-reflection bands, hot speculars, faint
 * iridescence and a directional rim light — the lusion.co hero device in
 * 2D shader form.
 */
const FRAG_BLOB = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform vec3 u_base;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform float u_intensity;
${NOISE}
// Broad smooth undulation — analytic (no domain warp: warping fragments
// reflections into marble). Two drifting sines + one slow noise octave.
float und(vec2 pp, float tt) {
  return sin(pp.x * 0.8 + tt * 1.2) * 0.5
       + sin(pp.y * 1.05 - tt * 0.9 + 1.7) * 0.5
       + noise(pp * 0.5 + tt * 0.2) * 0.6;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float asp = u_res.x / u_res.y;
  // blob sits high so the statement overlays its darker lower half
  vec2 p = (uv - vec2(0.5, 0.44)) * vec2(asp, 1.0) * 2.0;
  float t = u_time * 0.1;

  // pointer in the same space, gentle parallax
  vec2 m = (u_pointer - 0.5) * vec2(asp, 1.0) * 2.0;
  p -= m * 0.06;

  // organic silhouette: angular noise ripples + slow spin + breathing
  float ang = atan(p.y, p.x);
  float spin = t * 0.35;
  float wob = fbm(vec2(cos(ang + spin), sin(ang + spin)) * 1.5) * 0.42
            + fbm(vec2(cos(ang + spin * 1.6 + 2.1), sin(ang + spin * 1.6 + 2.1)) * 3.2) * 0.16;
  float R = 0.72 * (1.0 + 0.12 * wob);
  R *= 1.0 + 0.02 * sin(t * 0.8);

  // pointer ripple deforms the rim
  float md = length(p - m);
  R += 0.05 * sin(md * 12.0 - u_time * 2.2) * exp(-md * 2.6);

  float d = length(p) - R;   // < 0 inside
  float rn = clamp(length(p) / R, 0.0, 1.0);

  // liquid surface — fine detail field (ripple perturbation + iridescence)
  vec2 sp = p * 0.85;
  vec2 q = vec2(fbm(sp + t * 0.5), fbm(sp + vec2(5.2, 1.3) - t * 0.4));
  vec2 r2 = vec2(
    fbm(sp + 2.4 * q + vec2(1.7, 9.2) + 0.18 * t),
    fbm(sp + 2.4 * q + vec2(8.3, 2.8) - 0.15 * t)
  );
  float h = fbm(sp + 2.6 * r2);

  // normal = base SPHERE normal (curvature drives the env wrap) + liquid
  // undulation perturbation. Without the sphere term the env never wraps.
  float e2 = 0.18;
  float u0 = und(p, t);
  float ux = und(p + vec2(e2, 0.0), t);
  float uy = und(p + vec2(0.0, e2), t);
  vec2 pr = p / max(R, 1e-4);
  float z2 = 1.0 - dot(pr, pr);
  vec3 ns = vec3(pr, sqrt(max(z2, 0.0)));
  vec3 n = normalize(ns + vec3((u0 - ux) * 2.4, (u0 - uy) * 2.4, 0.0));

  // environment lookup — sphere normal projection, perturbed by a faint
  // liquid ripple so reflections shimmer without fragmenting
  vec2 envc = n.xy / (n.z + 0.5);
  envc += h * 0.14 * vec2(0.35, 1.0);
  float ey = envc.y * 2.2;
  float ex = envc.x * 0.7;

  // high-contrast studio env: sky above, dark floor below, softbox band
  // and razor streaks crossing the middle — wrapped by sphere curvature
  float sky = smoothstep(-1.1, 0.9, ey);
  float strip1 = smoothstep(0.38, 0.52, sin(ey * 2.4 + ex * 0.3));
  float strip2 = smoothstep(0.8, 0.93, sin(ey * 4.6 + ex * 0.55 + 1.9));

  vec3 deep = u_base * 2.2;
  vec3 col = mix(deep, u_c1, sky * 0.8);             // dark floor → mid metal
  col = mix(col, u_c2, strip1 * 0.9);                // softbox lifts to silver
  col = mix(col, vec3(1.25), strip2 * strip1);       // razor streaks clip hot
  col += vec3(1.0) * strip2 * 0.55;

  // contrast S-curve — brights clip hot, darks sink
  col = clamp((col - 0.5) * 1.32 + 0.5, 0.0, 1.4);

  // fine anisotropic streaks inside the hot strips (brushed chrome)
  float streak = fbm(vec2(p.x * 0.5, p.y * 5.0) + h * 1.2);
  col += vec3(1.0) * strip2 * (0.5 + 0.5 * streak) * 0.25;

  // faint iridescence riding the hot strip edges
  float iriMask = clamp(strip2 * (1.0 - strip2) * 4.0, 0.0, 1.0) * strip1;
  vec3 iri = 0.5 + 0.5 * cos(6.28318 * (h * 0.3 + vec3(0.0, 0.33, 0.67)) + 1.4);
  col += iri * iriMask * 0.22;

  // exposure lift — speculars clip to a molten white
  col *= 1.18;

  // crisp rim light, brighter toward the top-left key light
  float rimDir = 0.5 + 0.5 * dot(normalize(p + 1e-5), normalize(vec2(-0.55, 0.84)));
  col += vec3(1.0) * smoothstep(0.955, 0.995, rn) * rimDir * 0.75;
  // contact shadow just inside the rim
  col *= 1.0 - 0.28 * smoothstep(0.75, 0.95, rn) * (1.0 - rimDir * 0.5);

  col *= u_intensity;

  // crisp anti-aliased silhouette over the void
  float aa = 2.5 / u_res.y;
  float edge = smoothstep(aa, -aa, d);
  gl_FragColor = vec4(mix(u_base, col, edge), 1.0);
}
`;

/**
 * JACKS — the lusion.co signature: a cluster of glossy 6-armed jack/cross
 * solids (three orthogonal capsules) tumbling in a near-black void.
 * Raymarched SDF with per-instance bounding-sphere culling, studio env
 * reflections, hot speculars, fresnel rims and distance fog.
 */
const FRAG_JACKS = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform vec3 u_base;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform float u_intensity;

mat2 rot2(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 rotY(vec3 p, float a){ p.xz = rot2(a)*p.xz; return p; }
vec3 rotX(vec3 p, float a){ p.yz = rot2(a)*p.yz; return p; }
vec3 rotZ(vec3 p, float a){ p.xy = rot2(a)*p.xy; return p; }

float sdCapsule(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa=p-a, ba=b-a;
  float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);
  return length(pa-ba*h)-r;
}

float sdJack(vec3 p, float L, float r){
  float d = sdCapsule(p, vec3(-L,0.0,0.0), vec3(L,0.0,0.0), r);
  d = min(d, sdCapsule(p, vec3(0.0,-L,0.0), vec3(0.0,L,0.0), r));
  d = min(d, sdCapsule(p, vec3(0.0,0.0,-L), vec3(0.0,0.0,L), r));
  return d;
}

float g_d;   // running min
float g_id;  // material id of the running min

void opU(float d, float id){
  if(d < g_d){ g_d = d; g_id = id; }
}

// one tumbling jack; c=center, s=scale, spin phases per axis
void jack(vec3 p, vec3 c, float s, float ax, float ay, float az, float id){
  float bound = length(p - c) - 1.34*s;
  if(bound > g_d) return; // conservative cull
  vec3 q = p - c;
  q = rotY(q, ax);
  q = rotX(q, ay);
  q = rotZ(q, az);
  opU(sdJack(q, s, 0.27*s), id);
}

float map(vec3 p){
  g_d = 1e5; g_id = 0.0;
  float t = u_time;
  jack(p, vec3(-0.72, 0.22, 0.10), 0.98,  t*0.21+0.5,  t*0.33,      -t*0.18,     1.0); // white hero
  jack(p, vec3( 1.05,-0.38,-0.70), 1.30, -t*0.16,      t*0.24+1.2,   t*0.29,      2.0); // electric blue
  jack(p, vec3(-1.55,-0.78, 1.05), 0.92,  t*0.27+2.1, -t*0.22,       t*0.19+0.7,  3.0); // glossy black fg
  jack(p, vec3(-1.95,-0.05,-1.30), 0.78,  t*0.19+4.0,  t*0.26+3.3,  -t*0.23,     4.0); // gray left
  jack(p, vec3( 1.85, 0.75,-1.60), 0.62, -t*0.31+1.0,  t*0.17+5.1,   t*0.26,     5.0); // pale blue far
  jack(p, vec3( 0.35, 1.05,-1.50), 0.45,  t*0.36+3.7, -t*0.28+0.3,   t*0.21,     1.0); // small white top
  return g_d;
}

vec3 calcNormal(vec3 p){
  const vec2 e = vec2(0.0016, 0.0);
  return normalize(vec3(
    map(p+e.xyy)-map(p-e.xyy),
    map(p+e.yxy)-map(p-e.yxy),
    map(p+e.yyx)-map(p-e.yyx)
  ));
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*u_res) / u_res.y;

  // camera with pointer parallax
  vec2 par = (u_pointer - 0.5) * vec2(1.0, 1.0);
  vec3 ro = vec3(par.x*1.15, -par.y*0.7 + 0.1, 7.2);
  vec3 ta = vec3(-par.x*0.35, par.y*0.25 - 0.05, 0.0);
  vec3 fw = normalize(ta - ro);
  vec3 rt = normalize(cross(fw, vec3(0.0,1.0,0.0)));
  vec3 up = cross(rt, fw);
  vec3 rd = normalize(fw*1.62 + rt*uv.x + up*uv.y);

  // background — near-black void with a faint cyan bloom toward the blue cluster
  float bgGlow = exp(-length((uv - vec2(0.42,-0.12)) * vec2(2.1,2.6)) * 1.4);
  vec3 col = u_base + vec3(0.016,0.06,0.09)*bgGlow;
  col += vec3(0.024,0.03,0.048)*(1.0 - length(uv*vec2(0.55,0.8)))*0.7;

  // raymarch
  float t = 0.0;
  float id = 0.0;
  bool hit = false;
  for(int i=0;i<88;i++){
    vec3 p = ro + rd*t;
    float d = map(p);
    if(d < 0.0012*(1.0+t*0.5)){ hit = true; id = g_id; break; }
    t += d*0.92;
    if(t > 22.0) break;
  }

  if(hit){
    vec3 p = ro + rd*t;
    vec3 n = calcNormal(p);
    vec3 r = reflect(rd, n);

    // material palette — white / electric blue / glossy black / gray / pale blue
    vec3 alb = vec3(1.0, 1.0, 1.03);
    float gloss = 1.0;
    if(id > 1.5 && id < 2.5){ alb = vec3(0.10,0.14,0.95); gloss = 1.0; }
    else if(id > 2.5 && id < 3.5){ alb = vec3(0.016,0.016,0.02); gloss = 1.25; }
    else if(id > 3.5 && id < 4.5){ alb = vec3(0.52,0.53,0.57); gloss = 1.0; }
    else if(id > 4.5){ alb = vec3(0.36,0.44,0.98); gloss = 1.0; }
    // the white hero jack reads bright studio-white, never muddy gray
    float whiteLift = id < 1.5 ? 0.26 : 0.0;
    float whiteFlat = id < 1.5 ? 0.24 : 0.0;

    // studio env — sky above, dark floor below, softbox band
    float sky = r.y*0.5+0.5;
    vec3 env = mix(u_c1, u_c2, pow(clamp(sky,0.0,1.0), 1.4));
    env += vec3(1.15)*smoothstep(0.30,0.55, sin(r.y*3.1 + r.x*0.6))*0.34;

    // key + fill lights
    vec3 L1 = normalize(vec3(-0.55, 0.95, 0.42));
    vec3 L2 = normalize(vec3( 0.7, -0.3, 0.5));
    float dif = max(dot(n,L1), 0.0);
    float fil = max(dot(n,L2), 0.0);
    vec3 h1 = normalize(L1 - rd);
    float spe = pow(max(dot(n,h1),0.0), 120.0*gloss);
    float fre = pow(1.0 - max(dot(n,-rd),0.0), 4.0);

    vec3 c = alb*(dif*0.68 + 0.17) + alb*fil*vec3(0.35,0.42,0.55)*0.25;
    c += alb * whiteLift * (0.45 + 0.55*dif);
    c += alb * whiteFlat;
    c += env * mix(0.14, 1.15, fre) * (0.28 + 0.78*gloss);
    c += vec3(1.3,1.35,1.45) * spe * 1.4;
    // crisp rim toward key
    c += vec3(0.9) * pow(fre, 1.5) * (0.5+0.5*max(dot(n,L1),0.0)) * 0.4;

    // cheap SDF ambient occlusion
    float ao = 0.0;
    float sca = 1.0;
    for(int i=1;i<=3;i++){
      float h = 0.035*float(i)*1.6;
      ao += (h - map(p + n*h)) * sca;
      sca *= 0.62;
    }
    c *= clamp(1.0 - ao*1.35, 0.35, 1.0);

    // distance fog into the void — falloff starts behind the object plane
    // so foreground jacks stay saturated and only deep ones melt away
    float tt = max(t - 6.0, 0.0);
    float fog = 1.0 - exp(-0.05 * tt * tt);
    col = mix(c, u_base + vec3(0.008,0.03,0.05)*bgGlow*0.5, fog);
  }

  // vignette + dither
  float vg = 1.0 - 0.34*pow(length(uv*vec2(0.62,0.85)), 1.5);
  col *= vg;
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - 0.5)*0.012;

  gl_FragColor = vec4(col*u_intensity, 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * NEBULA — the hero particle field: a three-layer grid-cell particle system
 * (fine dust, mid spheres, large bokeh) drifting on hashed sine orbits over
 * a near-black void with a faint indigo bloom. The pointer swirls/brightens
 * nearby particles; a few hashed slots render as hot specular points.
 */
const FRAG_NEBULA = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform vec3 u_base;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform float u_intensity;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

// One particle layer: each grid cell owns one soft particle wandering on
// hashed sines; the pointer pushes and brightens particles near it.
vec3 layer(vec2 p, float cells, float t, vec2 m, vec3 tintA, vec3 tintB, float sizeMul, float brightMul) {
  vec3 acc = vec3(0.0);
  vec2 g = p * cells;
  vec2 cell = floor(g);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(float(x), float(y));
      vec2 id = cell + o;
      float h1 = hash(id);
      float h2 = hash(id + 7.31);
      float h3 = hash(id + 13.7);
      float h4 = hash(id + 29.1);
      float h5 = hash(id + 41.3);

      vec2 local = o + 0.5 + 0.34 * vec2(
        sin(t * (0.10 + 0.20 * h2) + h1 * 6.283) + 0.5 * sin(t * 0.29 + h3 * 6.283),
        cos(t * (0.12 + 0.16 * h3) + h2 * 6.283) + 0.5 * cos(t * 0.24 + h4 * 6.283)
      );
      vec2 pp = (cell + local) / cells;

      // pointer swirl — push away + brighten inside the falloff radius
      vec2 toM = pp - m;
      float md = length(toM);
      float push = smoothstep(0.30, 0.0, md);
      pp += (toM / max(md, 1e-4)) * push * 0.085;

      float d = length(p - pp);

      float radius = (0.45 + 0.55 * h5) * sizeMul;
      float bright = (0.32 + 0.42 * h1) * brightMul;
      vec3 tint = mix(tintA, tintB, h2);
      if (h4 > 0.94) { bright *= 2.6; radius *= 0.55; } // hot specular points

      float fall = smoothstep(radius, radius * 0.22, d);
      acc += tint * fall * bright;
    }
  }
  return acc;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float asp = u_res.x / u_res.y;
  vec2 p = uv * vec2(asp, 1.0);
  float t = u_time;
  vec2 m = u_pointer * vec2(asp, 1.0);

  vec3 col = u_base;
  // faint indigo bloom high-center — the nebula's ambient core
  col += u_c1 * exp(-length((p - vec2(asp * 0.5, 0.60)) * vec2(0.85, 1.25)) * 1.7) * 0.10;

  // three depth layers: fine dust, mid spheres, large soft bokeh
  col += layer(p, 30.0, t, m, vec3(0.62, 0.64, 0.72), u_c1, 0.040, 0.55);
  col += layer(p + vec2(3.7, 1.9), 14.0, t * 0.8, m, vec3(0.75, 0.76, 0.82), u_c2, 0.078, 0.30);
  col += layer(p.yx + vec2(8.2, 4.4), 6.0, t * 0.55, m.yx, u_c1 * 0.9, vec3(0.55, 0.57, 0.66), 0.165, 0.085);

  // vignette + dither
  float vg = 1.0 - 0.42 * pow(length((uv - 0.5) * vec2(0.72, 1.0)), 1.5);
  col *= vg;
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.012;

  gl_FragColor = vec4(col * u_intensity, 1.0);
}
`;

/**
 * TUNNEL — the scroll-driven flythrough: the camera rides u_progress down a
 * tube of angular struts and ring ribs with emissive studs. Four keyed
 * phases crossfade along the ride — silver-on-black, emerald neon, a denser
 * crimson "crystal" burst, then cobalt glow — with fog, a hot light at the
 * end of the tunnel, pointer look-around and a gentle camera sway.
 */
const FRAG_TUNNEL = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform vec3 u_base;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform float u_intensity;
uniform float u_progress;

const float TUBE_R = 2.05;

mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// Wall structure: angular struts + z-rings + emissive studs at their
// crossings. The crystal phase densifies the struts for a shard-like read.
void wallShade(float ang, float z, float crystal, out float wall, out float stud) {
  float struts = 30.0 + 24.0 * crystal;
  float su = ang / 6.2831 * struts;
  float strutCell = abs(fract(su) - 0.5) * 2.0;
  float strutMask = smoothstep(0.62, 0.10, strutCell);

  float rv = z / 1.5;
  float ringCell = abs(fract(rv) - 0.5) * 2.0;
  float ringMask = smoothstep(0.58, 0.12, ringCell);

  wall = 0.14 + 0.52 * strutMask + 0.30 * ringMask;
  wall *= 0.85 + 0.30 * hash21(vec2(floor(su), floor(rv)));

  stud = smoothstep(0.55, 0.95, strutMask * ringMask);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float t = u_time;
  float prog = clamp(u_progress, 0.0, 1.0);
  float camZ = prog * 46.0;

  // camera sway + pointer look-around + slow roll
  vec2 sway = vec2(sin(t * 0.5), cos(t * 0.4)) * 0.05;
  vec3 ro = vec3(sway, camZ);
  vec2 look = (u_pointer - 0.5) * 0.16;
  vec3 rd = normalize(vec3(uv + look, 1.45));
  rd.xy = rot2(sin(t * 0.13) * 0.10) * rd.xy;

  // phase weights — four keyed bands with soft crossfades
  float phA = 1.0 - smoothstep(0.22, 0.30, prog);
  float phB = smoothstep(0.22, 0.30, prog) - smoothstep(0.47, 0.55, prog);
  float phC = smoothstep(0.47, 0.55, prog) - smoothstep(0.72, 0.80, prog);
  float phD = smoothstep(0.72, 0.80, prog);
  float crystal = phC;

  vec3 fogCol = phA * vec3(0.012, 0.013, 0.020)
              + phB * vec3(0.008, 0.045, 0.012)
              + phC * vec3(0.055, 0.008, 0.028)
              + phD * vec3(0.008, 0.018, 0.062);
  vec3 emisCol = phA * vec3(1.00, 1.00, 1.05)
               + phB * vec3(0.55, 1.00, 0.15)
               + phC * vec3(1.00, 0.16, 0.50)
               + phD * vec3(0.35, 0.45, 1.00);

  // analytic ray/tube-wall intersection (camera inside the cylinder)
  float a = dot(rd.xy, rd.xy);
  float b = dot(ro.xy, rd.xy);
  float c = dot(ro.xy, ro.xy) - TUBE_R * TUBE_R;

  vec3 col;
  float dist = 1e5;
  if (a > 1e-5) {
    float disc = b * b - a * c;
    if (disc > 0.0) dist = (-b + sqrt(disc)) / a;
  }

  if (dist < 60.0) {
    vec3 p = ro + rd * dist;
    float ang = atan(p.y, p.x);
    float wall, stud;
    wallShade(ang, p.z, crystal, wall, stud);

    float atten = exp(-dist * 0.10);
    float grazing = 1.0 - abs(dot(normalize(rd.xy), normalize(p.xy)));

    float shade = wall * (0.25 + 0.75 * atten) + 0.22 * pow(grazing, 2.0);
    vec3 structCol = mix(vec3(0.90, 0.92, 0.98), emisCol, 0.35 * crystal + 0.12);

    col = fogCol + shade * structCol * 0.85;
    col += emisCol * stud * (0.7 + 1.6 * atten);
    col = mix(col, fogCol, 1.0 - exp(-dist * 0.075));
  } else {
    col = fogCol;
  }

  // the light at the end of the tunnel — hot core + bloom, phase-tinted
  vec2 endUV = (-sway / 30.0) * 1.45 - look;
  float endD = length(uv - endUV);
  col += emisCol * exp(-endD * 5.5) * 0.85;
  col += emisCol * exp(-endD * 1.6) * 0.22;

  // vignette + dither
  float vg = 1.0 - 0.38 * pow(length(uv * vec2(0.60, 0.85)), 1.4);
  col *= vg;
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.012;

  gl_FragColor = vec4(col * u_intensity, 1.0);
}
`;

interface ShaderCanvasProps {
  className?: string;
  variant?: "field" | "blob" | "jacks" | "nebula" | "tunnel";
  base?: string;
  c1?: string;
  c2?: string;
  intensity?: number;
  /** Live scroll progress (0–1) read every frame — drives u_progress (tunnel). */
  progressRef?: React.RefObject<number>;
  /** Override the devicePixelRatio cap — lower it for big full-bleed layers
   *  on weaker GPUs (the scene still renders, just fewer backing pixels). */
  dprCap?: number;
}

export function ShaderCanvas({
  className = "",
  variant = "field",
  base = "#050506",
  c1 = "#1e2126", // cool graphite
  c2 = "#646b7a", // blue-silver
  intensity = 1,
  progressRef,
  dprCap: dprCapProp,
}: ShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  // Keep the latest ref object without re-creating the GL program: the draw
  // loop reads through this stable handle every frame.
  const progressHandle = useRef(progressRef);
  progressHandle.current = progressRef;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl =
      (canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }) as WebGLRenderingContext | null) ??
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) {
      setFailed(true);
      return;
    }

    const frag =
      variant === "blob"
        ? FRAG_BLOB
        : variant === "jacks"
          ? FRAG_JACKS
          : variant === "nebula"
            ? FRAG_NEBULA
            : variant === "tunnel"
              ? FRAG_TUNNEL
              : FRAG_FIELD;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, frag);
    if (!vs || !fs) {
      setFailed(true);
      return;
    }
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFailed(true);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uPointer = gl.getUniformLocation(prog, "u_pointer");
    const uBase = gl.getUniformLocation(prog, "u_base");
    const uC1 = gl.getUniformLocation(prog, "u_c1");
    const uC2 = gl.getUniformLocation(prog, "u_c2");
    const uIntensity = gl.getUniformLocation(prog, "u_intensity");
    // Absent uniforms return null — uploading to a null location is a
    // documented no-op, so one shared location handle is safe for all variants.
    const uProgress = gl.getUniformLocation(prog, "u_progress");

    gl.uniform3fv(uBase, hexToRgb(base));
    gl.uniform3fv(uC1, hexToRgb(c1));
    gl.uniform3fv(uC2, hexToRgb(c2));
    gl.uniform1f(uIntensity, intensity);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = true;
    let start = performance.now();
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    // Pointer influence eases in only after a real pointermove — the nebula's
    // rest state stays a full field (no center void), the tunnel starts on a
    // neutral gaze. `neutral` is the pre-interaction stand-in per variant.
    const neutral = variant === "nebula" ? { x: 0.5, y: -2.5 } : { x: 0.5, y: 0.5 };
    let seen = false;
    let active = 0;

    const resize = () => {
      const dprCap =
        dprCapProp ??
        (variant === "jacks" || variant === "tunnel" ? 1.2 : 1.6); // raymarch-heavy scenes
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const w = Math.floor(canvas.clientWidth * dpr);
      const h = Math.floor(canvas.clientHeight * dpr);
      if (w === 0 || h === 0) return;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const onPointer = (e: PointerEvent) => {
      pointer.tx = e.clientX / window.innerWidth;
      pointer.ty = 1 - e.clientY / window.innerHeight;
      seen = true;
    };

    const draw = (now: number) => {
      if (!running) return;
      resize();
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      active += ((seen ? 1 : 0) - active) * 0.035;
      const px = neutral.x + (pointer.x - neutral.x) * active;
      const py = neutral.y + (pointer.y - neutral.y) * active;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uPointer, px, py);
      gl.uniform1f(uProgress, progressHandle.current?.current ?? 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting;
        if (visible && !running) {
          running = true;
          start = performance.now() - 12000; // avoid time jump
          raf = requestAnimationFrame(draw);
        } else if (!visible && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.02 },
    );

    // GPU reset resilience: fall back to the static gradient rather than
    // freezing on a dead context.
    const onContextLost = (e: Event) => {
      e.preventDefault();
      running = false;
      cancelAnimationFrame(raf);
      setFailed(true);
    };

    io.observe(canvas);
    canvas.addEventListener("webglcontextlost", onContextLost);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(draw);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", resize);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [base, c1, c2, intensity, variant]);

  if (failed) {
    // Graceful static fallback — keeps composition intact without WebGL
    const fallback =
      variant === "nebula"
        ? `radial-gradient(90% 70% at 50% 42%, #16182a 0%, ${base} 62%), radial-gradient(12% 12% at 58% 36%, ${c1}66 0%, transparent 70%), radial-gradient(8% 8% at 40% 52%, #ffffff30 0%, transparent 70%)`
        : variant === "tunnel"
          ? `radial-gradient(40% 52% at 50% 50%, #24315e 0%, #101a3a 38%, ${base} 78%), radial-gradient(18% 24% at 50% 50%, #c1ff0022 0%, transparent 70%), radial-gradient(10% 14% at 50% 50%, #ff2f8833 0%, transparent 72%)`
          : variant === "blob"
            ? `radial-gradient(38% 44% at 50% 50%, ${c2} 0%, ${c1} 46%, ${base} 80%)`
            : variant === "jacks"
              ? `radial-gradient(34% 40% at 38% 42%, ${c2} 0%, ${c1} 40%, ${base} 82%), radial-gradient(28% 34% at 74% 68%, #1a2fd4 0%, transparent 70%), radial-gradient(24% 30% at 18% 74%, #3c3f47 0%, transparent 72%)`
              : `radial-gradient(120% 90% at 42% 38%, ${c2} 0%, ${c1} 38%, ${base} 78%)`;
    return <div aria-hidden className={className} style={{ background: fallback }} />;
  }

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
