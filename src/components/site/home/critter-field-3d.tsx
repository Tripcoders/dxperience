"use client";

/**
 * CRITTER FIELD 3D — the fuzzy crew, alive in the hero canvas.
 *
 * The six residents from the reference cast (ui/fuzzy-critters) replace
 * the old agent sprites: a leaning tower of three stacked on the lower
 * left — cube on the ground, cloud on the cube, puff on the cloud —
 * with the flower, the bean and the triangle drifting orbits around
 * the sides. Same composition language the chrome jacks and the robot
 * crew owned before them; now it's the real characters.
 *
 * Interactions (one useFrame over an effect-built scene — React never
 * re-renders on ticks):
 *  - IDLE   the tower bobs as one unit and each floor lags the one
 *           below it (a soft spring chain — the pile jiggles like a
 *           jelly when it hops), the orbiters circle their slots, and
 *           everyone blinks and gazes at the pointer.
 *  - ENTRY  staggered underdamped spring pop (the dealt-rise) as the
 *           hero panel lands.
 *  - HOVER  the pointer carries a light: nearby critters scale up,
 *           their backing glow breathes brighter, and their fur
 *           brushes away from the hand.
 *  - EXIT   the signature move — as the panel expands away from the
 *           hero, the crew POPS OUT of the box toward the viewer
 *           (scaling up, rushing the camera, holding their screen
 *           position) and dissolves mid-pop — handing off to the DOM
 *           sprites (./critter-handoff) that carry each character across
 *           the page into their workspace avatar. Driven by the shared
 *           handoff progress q, so the whole storyline is one scrubbed,
 *           fully reversible scroll choreography.
 *
 * The canvas is transparent, never takes pointer events (the panel
 * stays click-to-reel), is IntersectionObserver-gated, and
 * reduced-motion users get the posed still.
 */

import { Suspense, useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import {
  DEFAULT_CRITTERS,
  buildCritterRig,
  makeGlowTexture,
  type CritterRig,
  type CritterSceneShared,
} from "@/components/ui/fuzzy-critters";
import { AGENTS, type AgentId } from "@/content/agents";
import { heroRuntime } from "./hero-progress";

/* ============================================================
   LAYOUT — who stands where
   ============================================================ */

type Role = "stack-base" | "stack-mid" | "stack-top" | "orbit";

interface SlotSpec {
  /** Index into DEFAULT_CRITTERS: 0 cloud, 1 flower, 2 cube, 3 triangle, 4 bean, 5 puff */
  cast: number;
  role: Role;
  /** Slot centre as fractions of the half-width / half-height at its depth. */
  fx: number;
  fy: number;
  z: number;
  /** Sprite height as a fraction of the panel height. */
  sizeFrac: number;
  /** Idle motion phase. */
  phase: number;
  /** Entry spring delay, s. */
  delay: number;
  /** Exit choreography — 0 falls out of the box first. */
  exitOrder: number;
  /** Sideways drift over the fall, world units at z. */
  fallDrift: number;
  /** Radians of tumble added over the fall. */
  tumble: number;
  /** Little sideways character offsets for the tower floors. */
  lean?: number;
  /** Orbit radii as fractions of the half extents (orbit role only). */
  orbit?: { rx: number; ry: number; speed: number };
}

/** Desktop — the tower lower-left (cube → cloud → puff), the flower,
 *  the bean and the triangle orbiting the sides and the far field. */
const DESKTOP_SLOTS: SlotSpec[] = [
  {
    cast: 2, role: "stack-base",
    fx: -0.42, fy: -0.35, z: 0.3, sizeFrac: 0.245,
    phase: 0.0, delay: 0.78, exitOrder: 2,
    fallDrift: -0.85, tumble: -0.6,
  },
  {
    cast: 0, role: "stack-mid",
    fx: -0.42, fy: -0.35, z: 0.42, sizeFrac: 0.19,
    phase: 1.4, delay: 0.96, exitOrder: 1,
    fallDrift: -0.6, tumble: 0.85, lean: 0.05,
  },
  {
    cast: 5, role: "stack-top",
    fx: -0.42, fy: -0.35, z: 0.54, sizeFrac: 0.14,
    phase: 2.6, delay: 1.12, exitOrder: 0,
    fallDrift: -0.35, tumble: -1.15, lean: -0.035,
  },
  {
    cast: 1, role: "orbit",
    fx: 0.33, fy: 0.16, z: -0.7, sizeFrac: 0.17,
    phase: 3.2, delay: 1.26, exitOrder: 3,
    fallDrift: 0.65, tumble: 0.95,
    orbit: { rx: 0.1, ry: 0.08, speed: 0.055 },
  },
  {
    cast: 4, role: "orbit",
    fx: 0.47, fy: -0.28, z: 0.1, sizeFrac: 0.215,
    phase: 4.4, delay: 1.38, exitOrder: 4,
    fallDrift: 0.95, tumble: -0.75,
    orbit: { rx: 0.07, ry: 0.05, speed: -0.042 },
  },
  {
    cast: 3, role: "orbit",
    fx: -0.04, fy: 0.48, z: -2.3, sizeFrac: 0.125,
    phase: 5.3, delay: 1.5, exitOrder: 5,
    fallDrift: 0.3, tumble: 0.6,
    orbit: { rx: 0.1, ry: 0.07, speed: 0.036 },
  },
];

/** Mobile — the FULL cast, six for six (the box never drops a resident):
 *  the tower trio lower-left (cube → cloud → puff) with the flower, the
 *  bean and the triangle orbiting the sides at compressed depths. Every
 *  sizeFrac is tuned down so all six fit the narrow panel with breathing
 *  room — nobody clipped at the edges, nobody missing. */
const MOBILE_SLOTS: SlotSpec[] = [
  {
    cast: 2, role: "stack-base",
    fx: -0.33, fy: -0.4, z: 0.3, sizeFrac: 0.2,
    phase: 0.0, delay: 0.78, exitOrder: 2,
    fallDrift: -0.7, tumble: -0.6,
  },
  {
    cast: 0, role: "stack-mid",
    fx: -0.33, fy: -0.4, z: 0.44, sizeFrac: 0.155,
    phase: 1.4, delay: 0.96, exitOrder: 1,
    fallDrift: -0.55, tumble: 0.85, lean: 0.04,
  },
  {
    cast: 5, role: "stack-top",
    fx: -0.33, fy: -0.4, z: 0.56, sizeFrac: 0.12,
    phase: 2.6, delay: 1.12, exitOrder: 0,
    fallDrift: -0.35, tumble: -1.15, lean: -0.03,
  },
  {
    cast: 1, role: "orbit",
    fx: 0.4, fy: 0.18, z: -0.6, sizeFrac: 0.14,
    phase: 3.2, delay: 1.26, exitOrder: 3,
    fallDrift: 0.55, tumble: 0.95,
    orbit: { rx: 0.08, ry: 0.045, speed: 0.06 },
  },
  {
    cast: 4, role: "orbit",
    fx: 0.41, fy: -0.34, z: 0.05, sizeFrac: 0.17,
    phase: 4.4, delay: 1.38, exitOrder: 4,
    fallDrift: 0.9, tumble: -0.75,
    orbit: { rx: 0.06, ry: 0.05, speed: -0.045 },
  },
  {
    cast: 3, role: "orbit",
    fx: -0.06, fy: 0.42, z: -2.0, sizeFrac: 0.11,
    phase: 5.3, delay: 1.5, exitOrder: 5,
    fallDrift: 0.3, tumble: 0.6,
    orbit: { rx: 0.09, ry: 0.04, speed: 0.04 },
  },
];

/* ============================================================
   CAMERA — the rig's own stage
   ============================================================ */

const CAM_Z = 7.5;
const CAM_FOV = 38;
const HALF_TAN = Math.tan(THREE.MathUtils.degToRad(CAM_FOV) / 2);
/** Panel height in world units at z=0 — the size every fraction keys off. */
const VH = 2 * HALF_TAN * CAM_Z;

/* Entry + hop spring — the dealt-rise family: settles ~350ms, slight overshoot. */
const STIFFNESS = 200;
const DAMPING = 21;
/* The tower's follower chain — each floor lags the one below. */
const CHAIN_STIFF = 150;
const CHAIN_DAMP = 13;

/* ============================================================
   THE EXIT — the hop-out-of-the-box schedule (shared with the DOM
   handoff sprites and the slot projection, so all three layers move the
   SAME character through the SAME motion).
   ============================================================ */

/** Each critter starts hopping out at q = 0.025 + order × 0.05 — one by
 *  one, starting as soon as the page scrolls — and the pop itself lasts
 *  0.16 of q. By q ≈ 0.44 everyone is out of the box. */
export const critterPopSpec = (exitOrder: number) => ({
  start: 0.025 + exitOrder * 0.05,
  dur: 0.16,
});
/** Where on the pop the DOM sprite takes over (co-located, opaque — a
 *  relay baton pass, not a crossfade: the sprite appears exactly on top
 *  of the 3D body and the body melts away UNDER it, hidden by it). */
const POP_HANDOFF = 0.8;

/* ============================================================
   THE RIG — one effect builds the cast, one frame loop animates it
   ============================================================ */

interface PointerState {
  x: number; // -1..1 across the panel
  y: number;
  inside: boolean;
  presence: number; // damped 0..1
}

interface CritterState {
  v: number; // entry spring value
  vel: number; // entry spring velocity
  hop: number; // hop spring value (own)
  hopVel: number;
  nextHopAt: number;
  chain: number; // follower spring value (tower floors)
  chainVel: number;
  boost: number; // damped hover influence
}

/** The whole imperative scene, built once per mount inside the effect. */
interface FieldCtx {
  field: THREE.Group;
  shared: CritterSceneShared;
  company: { rig: CritterRig; glowMat: THREE.MeshBasicMaterial; slot: SlotSpec }[];
  scales: number[];
  slotY: number[];
  states: CritterState[];
  t: number;
  laidKey: string;
  laid: boolean;
}

function CritterRigField({
  slots,
  pointerRef,
  reduced,
  strands,
}: {
  slots: SlotSpec[];
  pointerRef: RefObject<PointerState>;
  reduced: boolean;
  strands: number;
}) {
  const fieldRef = useRef<THREE.Group>(null);
  const ctxRef = useRef<FieldCtx | null>(null);

  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;

    const glowTex = makeGlowTexture();
    const shared: CritterSceneShared = {
      uTime: { value: 0 },
      uWind: { value: reduced ? 0 : 1 },
      uSun: { value: new THREE.Vector3(0.4, 1, 0.8) },
    };

    // The cast — one rig per slot, each with its own glow plane (the
    // additive tinted sprite that keeps them legible on the night canvas).
    const company = slots.map((slot) => {
      const rig = buildCritterRig(DEFAULT_CRITTERS[slot.cast], slot.cast, strands, shared);
      const glowMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        color: new THREE.Color(DEFAULT_CRITTERS[slot.cast].colors[1]),
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), glowMat);
      glow.position.z = -0.5;
      rig.outer.add(glow);
      field.add(rig.outer);
      return { rig, glow, glowMat, slot };
    });

    // World scale per critter — sizeFrac of the panel height.
    const scales = company.map(({ slot }) => slot.sizeFrac * VH);

    // Tower floor heights — each floor rests on the one below, sunk into
    // its fur a touch (reach × scale ≈ visual half-height, fur included).
    // The 0.5 spacing keeps the whole tower comfortably inside the panel:
    // the top floor's crest (fur + idle bob) stays clear of the top edge.
    const slotY: number[] = [];
    let prevHalf = 0;
    company.forEach(({ slot, rig }, i) => {
      const half = rig.reach * scales[i];
      if (slot.role === "stack-base") {
        slotY[i] = 0;
        prevHalf = half;
      } else if (slot.role === "stack-mid" || slot.role === "stack-top") {
        slotY[i] = slotY[i - 1] + (prevHalf + half) * 0.5;
        prevHalf = half;
      } else {
        slotY[i] = 0;
      }
    });

    const states: CritterState[] = slots.map((s, i) => ({
      v: 0,
      vel: 0,
      hop: 0,
      hopVel: 0,
      nextHopAt: 2.8 + i * 1.3 + s.phase * 0.4,
      chain: 0,
      chainVel: 0,
      boost: 0,
    }));

    ctxRef.current = { field, shared, company, scales, slotY, states, t: 0, laidKey: "", laid: false };

    return () => {
      ctxRef.current = null;
      company.forEach(({ rig, glow, glowMat }) => {
        field.remove(rig.outer);
        rig.dispose();
        glow.geometry.dispose();
        glowMat.dispose();
      });
      glowTex.dispose();
    };
  }, [slots, reduced, strands]);

  useFrame((state, delta) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const dt = Math.min(delta, 1 / 20); // guard tab-switch spikes
    const aspect = state.size.width / state.size.height;
    const halfH = (z: number) => HALF_TAN * (CAM_Z - z);
    const halfW = (z: number) => halfH(z) * aspect;

    // Reduced motion — the posed still, laid out once per size.
    if (reduced) {
      const key = `${state.size.width}x${state.size.height}`;
      if (ctx.laidKey === key) return;
      ctx.laidKey = key;
      ctx.company.forEach(({ rig, glowMat, slot }, i) => {
        const s = ctx.scales[i];
        const x = slot.fx * halfW(slot.z) + (slot.lean ?? 0) * s * 3;
        const y = slot.fy * halfH(slot.z) + ctx.slotY[i];
        rig.outer.visible = true;
        rig.outer.position.set(x, y, slot.z);
        rig.outer.rotation.set(0, 0, 0);
        rig.outer.scale.setScalar(s);
        glowMat.opacity = 0.2;
      });
      return;
    }

    ctx.t += dt;
    const t = ctx.t;
    ctx.shared.uTime.value = t;
    const p = heroRuntime.open; // live hero openness (0..1)
    const q = heroRuntime.q; // live handoff progress (0..1)
    const ptr = pointerRef.current;
    ptr.presence += ((ptr.inside ? 1 : 0) - ptr.presence) * Math.min(1, dt * 7);

    // Pointer in world space on the z=0 plane.
    const wx = ptr.x * halfW(0);
    const wy = ptr.y * halfH(0);

    // Field parallax — the crew leans toward the cursor.
    {
      const ty = ptr.x * 0.05 * ptr.presence;
      const tx = -ptr.y * 0.04 * ptr.presence;
      ctx.field.rotation.y += (ty - ctx.field.rotation.y) * Math.min(1, dt * 5);
      ctx.field.rotation.x += (tx - ctx.field.rotation.x) * Math.min(1, dt * 5);
    }

    let prevChain = 0;
    for (let i = 0; i < ctx.company.length; i++) {
      const { rig, glowMat, slot } = ctx.company[i];
      const st = ctx.states[i];
      const s = ctx.scales[i];

      // Entry spring — staggered as the panel lands.
      const target = t >= slot.delay ? 1 : 0;
      st.vel += (STIFFNESS * (target - st.v) - DAMPING * st.vel) * dt;
      st.v += st.vel * dt;
      if (target === 0 && st.v < 1e-3) {
        st.v = 0;
        st.vel = 0;
      }
      const v = st.v;
      const show = v > 0.002;

      // Layout at this depth.
      const baseX = slot.fx * halfW(slot.z) + (slot.lean ?? 0) * s * 3;
      const baseY = slot.fy * halfH(slot.z) + ctx.slotY[i];

      // Hover proximity — pointer vs the critter's base.
      const dx = baseX - wx;
      const dy = baseY - wy;
      const dz = slot.z * 0.55;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const radius = s * 1.35 + 0.55;
      let inf = THREE.MathUtils.clamp(1 - d / radius, 0, 1);
      inf = inf * inf * (3 - 2 * inf); // smoothstep
      st.boost += (inf * ptr.presence - st.boost) * Math.min(1, dt * 9);
      const boost = st.boost;

      // Idle hops — a random critter pops every few seconds (the tower
      // base included: the whole pile bounces through the chain).
      if (t >= st.nextHopAt && p < 0.1) {
        st.nextHopAt = t + 3.4 + Math.random() * 4.6;
        st.hopVel += 3.2;
      }
      st.hopVel += (-STIFFNESS * 0.55 * st.hop - DAMPING * 0.5 * st.hopVel) * dt;
      st.hop += st.hopVel * dt;
      const hop = st.hop;

      // The follower chain — tower floors track the floor below, late.
      if (slot.role === "stack-base") {
        prevChain = hop;
      } else if (slot.role === "stack-mid" || slot.role === "stack-top") {
        st.chainVel += (CHAIN_STIFF * (prevChain - st.chain) - CHAIN_DAMP * st.chainVel) * dt;
        st.chain += st.chainVel * dt;
        prevChain = st.chain;
      }

      // Idle motion — the orbiters circle; everyone bobs and sways.
      const sway = 1 + 1.6 * boost;
      let ox = 0;
      let oy = Math.sin(t * 0.72 * sway + slot.phase) * s * 0.045;
      if (slot.orbit) {
        const a = t * slot.orbit.speed + slot.phase;
        ox += Math.cos(a) * slot.orbit.rx * halfW(slot.z);
        oy += Math.sin(a * 0.8) * slot.orbit.ry * halfH(slot.z);
      }
      const rotZ = Math.sin(t * 0.5 * sway + slot.phase) * 0.055;
      const rotY = Math.sin(t * 0.33 * sway + slot.phase * 0.6) * 0.11;

      // THE POP — the exit out of the box as the handoff begins. Each
      // critter rushes the camera (z → near, scale up) while holding its
      // screen position. The exits are staggered one by one, and every
      // critter pops to its OWN depth (nearer for some, farther for
      // others) drifting to its own side — a scatter of parallax planes,
      // not a single sheet. The DOM sprite of ./critter-handoff takes
      // over at POP_HANDOFF (exactly co-located and opaque — a relay
      // swap, never a fade-in/fade-out), and only then does the 3D body
      // melt away UNDER the sprite, hidden by it: the character you
      // watch never flickers, it just keeps falling out of the box.
      const pop = critterPopSpec(slot.exitOrder);
      const popT = THREE.MathUtils.clamp((q - pop.start) / pop.dur, 0, 1);
      const pe = popT * popT * (3 - 2 * popT); // smoothstep — weightless push
      const popDepth = 1.55 + (slot.exitOrder % 3) * 0.3;
      const popZ = slot.z + pe * (CAM_Z - popDepth - slot.z);
      // Keep the NDC position constant while the depth rushes the camera
      // (the FOV cone widens — rescale the world offsets to match).
      const depthK = (CAM_Z - popZ) / (CAM_Z - slot.z);
      const popScale = 1 + pe * (0.75 + (slot.exitOrder % 3) * 0.16);
      const driftX = pe * (slot.exitOrder % 2 === 0 ? 0.06 : -0.06);
      /* The relay melt — fully opaque through the pop, then a fast
         dissolve in the final stretch, entirely covered by the sprite
         that has already taken its exact place. */
      const fade =
        1 - THREE.MathUtils.clamp((popT - POP_HANDOFF) / 0.16, 0, 1);

      // Entry rises from just below the slot (dealt-rise).
      const entryY = (1 - Math.min(v, 1)) * -s * 0.55;

      // Which hop drives the floor: its own, or the chain below it.
      const hopDrive =
        slot.role === "stack-mid" || slot.role === "stack-top" ? st.chain : hop;

      rig.outer.visible = show && fade > 0.004;
      if (rig.outer.visible) {
        rig.outer.position.set(
          (baseX + ox) * depthK + driftX,
          (baseY + oy + hopDrive * s * 0.12 + entryY) * depthK,
          popZ,
        );
        rig.outer.rotation.set(0, rotY, rotZ + hopDrive * 0.08 + pe * slot.tumble * 0.35);
        rig.outer.scale.setScalar(Math.max(s * v * popScale * (1 + 0.16 * boost), 1e-3));
        rig.setFade(fade);

        // The glow: ambient light + hover breath, dimmed as they fall.
        glowMat.opacity = fade * (0.18 + 0.55 * boost);
      }

      // Gaze + blink — the eyes follow the pointer across the panel.
      const gdx = wx - baseX;
      const gdy = wy - baseY;
      const gd = Math.hypot(gdx, gdy);
      const look = Math.min(1, gd / 240);
      const gx = gd > 1 ? (gdx / gd) * look : 0;
      const gy = gd > 1 ? (gdy / gd) * look : 0;
      if (rig.blink < 0 && t >= rig.blinkAt) rig.blink = 0;
      let lid = 0;
      if (rig.blink >= 0) {
        rig.blink += dt / 0.14;
        if (rig.blink >= 1) {
          rig.blink = -1;
          rig.blinkAt = t + 1.8 + Math.random() * 4.2;
        } else lid = Math.sin(rig.blink * Math.PI);
      }
      for (let e = 0; e < rig.pupils.length; e++) {
        rig.pupils[e].position.set(gx * 0.026, gy * 0.02, 0);
        rig.pupils[e].scale.y = 1 - 0.85 * lid;
      }

      // Fur brushing — the hand parts the strands when it's close.
      const brushing = ptr.inside && inf > 0.15 && p < 0.4 ? 1 : 0;
      rig.u.uStroke.value += (brushing - rig.u.uStroke.value) * Math.min(1, dt * 8);
      rig.u.uHand.value.set((wx - baseX) / s, (wy - baseY) / s, 0.42);
    }

    // Camera push-in on scroll — depth against the receding panel.
    state.camera.position.z = CAM_Z - p * 0.5;
  });

  return <group ref={fieldRef} />;
}

/** Demand-mode nudge — renders the reduced-motion still once. */
function InvalidateOnce() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const id = requestAnimationFrame(() => invalidate());
    return () => cancelAnimationFrame(id);
  }, [invalidate]);
  return null;
}

/* ============================================================
   THE FIELD — transparent canvas layered over the ripple surface
   ============================================================ */

const DPR_DESKTOP: [number, number] = [1, 2];
const DPR_MOBILE: [number, number] = [1, 1.5];

export function CritterField3D({
  className,
}: {
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const [mobile, setMobile] = useState(false);
  const [visible, setVisible] = useState(true);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<PointerState>({
    x: 0,
    y: 0,
    inside: false,
    presence: 0,
  });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 812px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Visibility gating — the rAF only runs while the hero panel is near.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "120px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pointer tracking — window-level (the canvas never takes pointer
  // events; the panel stays click-to-reel).
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = wrapRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const inside =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
      pointerRef.current.inside = inside;
      if (inside) {
        pointerRef.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        pointerRef.current.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      }
    };
    const onEnd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") pointerRef.current.inside = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("pointerup", onEnd, { passive: true });
    window.addEventListener("pointercancel", onEnd, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }, []);

  const slots = mobile ? MOBILE_SLOTS : DESKTOP_SLOTS;
  // Six rigs on mobile now (the full cast) — the per-rig strand budget
  // steps down so the TOTAL instance count stays near the old 3-rig cost
  // (6 × 2600 ≈ 15.6k vs the old 3 × 4200 = 12.6k); the cast reads just
  // as fuzzy at the smaller mobile sizes.
  const strands = mobile ? 2600 : 9000;

  return (
    <div ref={wrapRef} className={className ?? "hero-agent-field"} aria-hidden>
      <Canvas
        dpr={mobile ? DPR_MOBILE : DPR_DESKTOP}
        camera={{ position: [0, 0, CAM_Z], fov: CAM_FOV }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={visible ? (reduced ? "demand" : "always") : "never"}
        style={{ pointerEvents: "none" }}
      >
        <Suspense fallback={null}>
          <CritterRigField
            key={mobile ? "mobile" : "desktop"}
            slots={slots}
            pointerRef={pointerRef}
            reduced={reduced}
            strands={strands}
          />
        </Suspense>
        {reduced && <InvalidateOnce />}
      </Canvas>
    </div>
  );
}

/* ============================================================
   PROJECTION — where each critter sits on screen (for the handoff)
   ============================================================ */

/** cast index → agent id (the bean has no agent — every crew needs a friend). */
const CAST_AGENT: Record<number, AgentId | null> = {};
for (const a of AGENTS) {
  const cast = DEFAULT_CRITTERS.findIndex((c) => c.shape === a.shape);
  if (cast >= 0) CAST_AGENT[cast] = a.id;
}

export interface SlotProjection {
  /** The character's slot index in the field layout. */
  slot: number;
  /** Cast index into DEFAULT_CRITTERS. */
  cast: number;
  /** The agent this character becomes (null = the bean, no avatar). */
  agent: AgentId | null;
  /** Viewport centre of the character, px. */
  x: number;
  y: number;
  /** On-screen height of the character, px (post-pop it reads ~1.5×). */
  size: number;
  /** Exit choreography order (0 pops first). */
  order: number;
}

/**
 * Project the field's slot layout onto the live hero canvas rect — the
 * same world→NDC math the rig uses, with the tower floors and leans
 * approximated (the pop-out masks the handoff, so approximations are
 * invisible). This is where the DOM sprites of the handoff pick each
 * character up.
 *
 * Pass the live handoff progress `q` to include each character's POP —
 * the projection then returns exactly where the 3D body is at that
 * moment (rushed toward the camera, scaled up, drifted to its side),
 * which is what makes the sprite swap invisible: the sprite appears on
 * the very pixel the 3D body occupies.
 */
export function projectCritterSlots(
  field: { left: number; top: number; width: number; height: number },
  mobile: boolean,
  q = -1,
): SlotProjection[] {
  const slots = mobile ? MOBILE_SLOTS : DESKTOP_SLOTS;
  const aspect = field.width / Math.max(1, field.height);
  const halfH = (z: number) => HALF_TAN * (CAM_Z - z);
  const halfW = (z: number) => halfH(z) * aspect;
  // Tower floor stacking (approximated from the rig's reach math).
  const TOWER_Y: Record<Role, number> = {
    "stack-base": 0,
    "stack-mid": 0.15 * VH,
    "stack-top": 0.27 * VH,
    orbit: 0,
  };
  return slots.map((slot, i) => {
    const s = slot.sizeFrac * VH;
    const baseX = slot.fx * halfW(slot.z) + (slot.lean ?? 0) * s * 3;
    const baseY = slot.fy * halfH(slot.z) + TOWER_Y[slot.role];
    let ndcX = baseX / halfW(slot.z);
    let ndcY = baseY / halfH(slot.z);
    let size = (s / (2 * halfH(slot.z))) * field.height;
    if (q >= 0) {
      // The live pop (the same math the rig runs per frame).
      const pop = critterPopSpec(slot.exitOrder);
      const popT = Math.min(1, Math.max(0, (q - pop.start) / pop.dur));
      const pe = popT * popT * (3 - 2 * popT);
      const popDepth = 1.55 + (slot.exitOrder % 3) * 0.3;
      const popZ = slot.z + pe * (CAM_Z - popDepth - slot.z);
      const depthK = (CAM_Z - popZ) / (CAM_Z - slot.z);
      const popScale = 1 + pe * (0.75 + (slot.exitOrder % 3) * 0.16);
      const driftX = pe * (slot.exitOrder % 2 === 0 ? 0.06 : -0.06);
      ndcX = ndcX + driftX / (halfW(slot.z) * depthK);
      ndcY = ndcY; // the pop holds the screen height
      size = (s * popScale / (2 * halfH(popZ))) * field.height;
    }
    return {
      slot: i,
      cast: slot.cast,
      agent: CAST_AGENT[slot.cast] ?? null,
      x: field.left + (ndcX * 0.5 + 0.5) * field.width,
      y: field.top + (1 - (ndcY * 0.5 + 0.5)) * field.height,
      size,
      order: slot.exitOrder,
    };
  });
}
