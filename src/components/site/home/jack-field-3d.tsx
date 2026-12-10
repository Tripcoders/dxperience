"use client";

/**
 * JACK FIELD 3D — the uploaded reference render, translated into real geometry.
 *
 * Five glossy plastic "jacks" — a central sphere hub with six stout capsule
 * arms along the ±X/±Y/±Z axes (octahedral, exactly the source image's
 * proportions: arm reach ≈ 2× hub diameter, ~2.7 arm-diameters exposed) —
 * float in the hero's dark canvas around the wordmark: a large black jack
 * lower-left, a large white jack upper-center-left, a large royal-blue jack
 * right, and two small depth jacks (white, navy) behind.
 *
 * Interactions (all imperative inside ONE useFrame — React never re-renders
 * on scroll or pointer ticks):
 *  - IDLE   each jack tumbles slowly on its own axis triple and bobs on a
 *           sine phase, suspended in the nebula.
 *  - ENTRY  staggered underdamped spring pop (the dealt-rise's overshoot
 *           language) as the hero panel lands, each jack unwinding as it
 *           settles — same stiffness family as the agentic totem swaps.
 *  - SCROLL as the hero scrolls away the field spreads outward, every jack
 *           tumbles along its own scroll vector, and the camera pushes in
 *           slightly — depth parallax against the swelling nebula.
 *  - HOVER  the pointer carries a light; jacks near it scale up, spin faster
 *           and catch a low emissive glow in their own hue, while the whole
 *           field parallax-tilts toward the cursor (fine pointers only).
 *
 * The canvas is transparent (the nebula shader shows through), never takes
 * pointer events (the panel stays click-to-reel), is gated by
 * IntersectionObserver, and reduced-motion users get the static sculpture.
 */

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* ============================================================
   GEOMETRY — one merged jack, shared by every instance
   ============================================================ */

/** Source-render proportions: hub radius 0.5 · arm capsule radius 0.27 ·
 *  arms reach 2.0 from center (exposed ≈ 1.5 × hub diameter — short and
 *  stout, about 2.7 arm-diameters long, the classic jack silhouette). */
const HUB_R = 0.5;
const ARM_R = 0.27;
const ARM_REACH = 2.0;
const JACK_SPAN = ARM_REACH * 2 + ARM_R * 2; // tip-to-tip ≈ 4.54

const geometryCache = new Map<string, THREE.BufferGeometry | null>();
function getJackGeometry(): THREE.BufferGeometry | null {
  const cached = geometryCache.get("jack");
  if (cached !== undefined) return cached;

  let merged: THREE.BufferGeometry | null = null;
  try {
    const parts: THREE.BufferGeometry[] = [
      new THREE.SphereGeometry(HUB_R, 40, 28),
    ];
    const arm = new THREE.CapsuleGeometry(ARM_R, ARM_REACH - ARM_R * 2, 6, 28);
    arm.translate(0, ARM_REACH / 2, 0); // spans 0 → 2.0 along +Y
    parts.push(
      arm, // +Y
      arm.clone().rotateX(Math.PI), // -Y
      arm.clone().rotateZ(-Math.PI / 2), // +X
      arm.clone().rotateZ(Math.PI / 2), // -X
      arm.clone().rotateX(Math.PI / 2), // +Z
      arm.clone().rotateX(-Math.PI / 2), // -Z
    );
    merged = mergeGeometries(parts);
    parts.forEach((p) => p.dispose()); // merge copies the buffer data
  } catch {
    merged = null;
  }
  geometryCache.set("jack", merged);
  return merged;
}

/* ============================================================
   MATERIALS — glossy plastic, per the render
   ============================================================ */

const materialCache = new Map<string, THREE.MeshPhysicalMaterial>();
function getBaseMaterial(color: string, env: number): THREE.MeshPhysicalMaterial {
  const key = `${color}|${env}`;
  let material = materialCache.get(key);
  if (!material) {
    material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),
      metalness: 0, // plastic, not chrome — the agentic totems own metal
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.18,
      envMapIntensity: env,
      emissive: new THREE.Color(color),
      emissiveIntensity: 0,
    });
    materialCache.set(key, material);
  }
  return material;
}

/* ============================================================
   LAYOUT — the source image's composition, in screen fractions
   ============================================================ */

interface JackSpec {
  color: string;
  /** Low hover glow (near-black jacks need a lit variant to read). */
  glow: string;
  env: number;
  /** Position as fractions of the half-width / half-height at its depth. */
  fx: number;
  fy: number;
  z: number;
  /** Jack tip-to-tip as a fraction of the panel height. */
  sizeFrac: number;
  /** Resting orientation (also the reduced-motion pose). */
  rest: [number, number, number];
  /** Idle tumble rates, rad/s. */
  spin: [number, number, number];
  /** Extra rotation added at hero scroll progress = 1. */
  tumble: [number, number, number];
  /** Bob sine phase, rad. */
  phase: number;
  /** Entry spring delay, s. */
  delay: number;
  /** Scroll spread multiplier. */
  spread: number;
}

/** Desktop — the image's five-jack arrangement, scaled to the wide panel. */
const DESKTOP_JACKS: JackSpec[] = [
  {
    color: "#0d0d0d", glow: "#3d4bdb", env: 1.9,
    fx: -0.36, fy: -0.3, z: 0.7, sizeFrac: 0.4,
    rest: [0.3, 0.5, 0.1], spin: [0.11, 0.21, 0.07],
    tumble: [0.7, -1.1, 0.4], phase: 0, delay: 0.8, spread: 0.2,
  },
  {
    color: "#f5f5f5", glow: "#ffffff", env: 1.35,
    fx: -0.07, fy: 0.31, z: -0.35, sizeFrac: 0.335,
    rest: [-0.4, -0.2, 0.3], spin: [-0.09, 0.16, 0.12],
    tumble: [-0.9, 0.8, -0.5], phase: 1.9, delay: 0.92, spread: 0.24,
  },
  {
    color: "#1e2ffc", glow: "#4b5be8", env: 1.5,
    fx: 0.37, fy: -0.17, z: 0.35, sizeFrac: 0.36,
    rest: [0.2, 0.8, -0.3], spin: [0.14, -0.19, -0.08],
    tumble: [1.0, 1.2, 0.6], phase: 3.7, delay: 1.04, spread: 0.18,
  },
  {
    color: "#f5f5f5", glow: "#ffffff", env: 1.15,
    fx: 0.15, fy: 0.44, z: -3.4, sizeFrac: 0.165,
    rest: [0.5, 0.1, 0.2], spin: [0.07, 0.12, -0.05],
    tumble: [0.5, -0.7, 0.3], phase: 5.1, delay: 1.16, spread: 0.3,
  },
  {
    color: "#151560", glow: "#4b5be8", env: 1.6,
    fx: 0.47, fy: 0.36, z: -4.2, sizeFrac: 0.145,
    rest: [-0.3, 0.4, 0.1], spin: [-0.06, 0.1, 0.06],
    tumble: [-0.4, 0.6, -0.3], phase: 2.6, delay: 1.26, spread: 0.34,
  },
];

/** Mobile — the three heroes plus one depth jack, rebalanced for the
 *  portrait-ish panel (the two small background jacks collapse into one). */
const MOBILE_JACKS: JackSpec[] = [
  {
    color: "#0d0d0d", glow: "#3d4bdb", env: 1.9,
    fx: -0.34, fy: -0.26, z: 0.6, sizeFrac: 0.32,
    rest: [0.3, 0.5, 0.1], spin: [0.11, 0.21, 0.07],
    tumble: [0.7, -1.1, 0.4], phase: 0, delay: 0.8, spread: 0.22,
  },
  {
    color: "#f5f5f5", glow: "#ffffff", env: 1.35,
    fx: 0.32, fy: 0.27, z: -0.3, sizeFrac: 0.27,
    rest: [-0.4, -0.2, 0.3], spin: [-0.09, 0.16, 0.12],
    tumble: [-0.9, 0.8, -0.5], phase: 1.9, delay: 0.92, spread: 0.26,
  },
  {
    color: "#1e2ffc", glow: "#4b5be8", env: 1.5,
    fx: -0.02, fy: 0.0, z: -1.6, sizeFrac: 0.29,
    rest: [0.2, 0.8, -0.3], spin: [0.14, -0.19, -0.08],
    tumble: [1.0, 1.2, 0.6], phase: 3.7, delay: 1.04, spread: 0.2,
  },
  {
    color: "#f5f5f5", glow: "#ffffff", env: 1.15,
    fx: 0.22, fy: 0.45, z: -3.6, sizeFrac: 0.14,
    rest: [0.5, 0.1, 0.2], spin: [0.07, 0.12, -0.05],
    tumble: [0.5, -0.7, 0.3], phase: 5.1, delay: 1.16, spread: 0.32,
  },
];

/* ============================================================
   CAMERA MATH — the rig's own stage
   ============================================================ */

const CAM_Z = 7.5;
const CAM_FOV = 38;
const HALF_TAN = Math.tan(THREE.MathUtils.degToRad(CAM_FOV) / 2);

/* ============================================================
   RIG — the whole choreography in one frame loop
   ============================================================ */

interface PointerState {
  x: number; // -1..1 across the panel
  y: number;
  inside: boolean;
  presence: number; // damped 0..1
}

interface SlotState {
  v: number; // entry spring value
  vel: number; // entry spring velocity
  rot: [number, number, number]; // accumulated idle rotation
  boost: number; // damped hover influence
}

/** Entry spring — same family as the agentic totem swaps: settles ~350ms
 *  with a slight overshoot, the dealt-rise's pop. */
const ENTRY_STIFFNESS = 200;
const ENTRY_DAMPING = 21;

function JackRig({
  specs,
  progressRef,
  pointerRef,
  reduced,
}: {
  specs: JackSpec[];
  progressRef: RefObject<number>;
  pointerRef: RefObject<PointerState>;
  reduced: boolean;
}) {
  const geometry = useMemo(() => getJackGeometry(), []);
  // Per-jack material clones — each needs its own emissive channel for the
  // hover glow (the module-cached base materials stay pristine). The frame
  // loop reaches them through the mesh refs, never through this array.
  const materials = useMemo(
    () =>
      specs.map((spec) => {
        const material = getBaseMaterial(spec.color, spec.env).clone();
        material.emissive = new THREE.Color(spec.glow);
        return material;
      }),
    [specs],
  );
  useEffect(
    () => () => materials.forEach((m) => m.dispose()),
    [materials],
  );

  const groups = useRef<Array<THREE.Group | null>>([]);
  const field = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const clock = useRef(0);
  const laidKey = useRef("");

  const slotsRef = useRef<SlotState[] | null>(null);
  if (slotsRef.current == null) {
    slotsRef.current = specs.map((s) => ({
      v: 0,
      vel: 0,
      rot: [...s.rest] as [number, number, number],
      boost: 0,
    }));
  }
  const slots = slotsRef.current;

  useFrame((state, delta) => {
    if (!geometry) return;
    const dt = Math.min(delta, 1 / 20); // guard against tab-switch spikes
    const aspect = state.size.width / state.size.height;
    const halfH = (z: number) => HALF_TAN * (CAM_Z - z);
    const halfW = (z: number) => halfH(z) * aspect;
    const vh = halfH(0) * 2;

    // Reduced motion — the static sculpture, laid out once per size.
    if (reduced) {
      const key = `${state.size.width}x${state.size.height}`;
      if (laidKey.current === key) return;
      laidKey.current = key;
      specs.forEach((s, i) => {
        const g = groups.current[i];
        if (!g) return;
        g.visible = true;
        g.position.set(s.fx * halfW(s.z), s.fy * halfH(s.z), s.z);
        g.scale.setScalar((s.sizeFrac * vh) / JACK_SPAN);
        g.rotation.set(s.rest[0], s.rest[1], s.rest[2]);
      });
      return;
    }

    clock.current += dt;
    const t = clock.current;
    const p = progressRef.current ?? 0;
    const ptr = pointerRef.current;
    ptr.presence +=
      ((ptr.inside ? 1 : 0) - ptr.presence) * Math.min(1, dt * 7);

    // Pointer in world space on the z=0 plane.
    const wx = ptr.x * halfW(0);
    const wy = ptr.y * halfH(0);

    // Field parallax — the whole sculpture tilts toward the cursor.
    if (field.current) {
      const ty = ptr.x * 0.045 * ptr.presence;
      const tx = -ptr.y * 0.035 * ptr.presence;
      field.current.rotation.y +=
        (ty - field.current.rotation.y) * Math.min(1, dt * 5);
      field.current.rotation.x +=
        (tx - field.current.rotation.x) * Math.min(1, dt * 5);
    }

    // The pointer light rides just above the z=0 plane.
    if (light.current) {
      light.current.position.set(wx, wy, 2.4);
      light.current.intensity = 30 * ptr.presence;
    }

    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const slot = slots[i];
      const g = groups.current[i];
      // Defensive: never index past a stale slot array (layout swaps remount
      // the rig via key, this guards any remnant race during the swap).
      if (!slot || !g) continue;

      // Entry spring (delayed per jack — staggered as the panel lands).
      const target = t >= s.delay ? 1 : 0;
      slot.vel +=
        (ENTRY_STIFFNESS * (target - slot.v) - ENTRY_DAMPING * slot.vel) * dt;
      slot.v += slot.vel * dt;
      if (target === 0 && slot.v < 1e-3) {
        slot.v = 0;
        slot.vel = 0;
      }
      const v = slot.v;
      const show = v > 0.002;

      // Layout at this depth.
      const baseX = s.fx * halfW(s.z);
      const baseY = s.fy * halfH(s.z);
      const scale = (s.sizeFrac * vh) / JACK_SPAN;

      // Hover proximity — pointer world position vs the jack's base.
      const dx = baseX - wx;
      const dy = baseY - wy;
      const dz = s.z * 0.55; // depth penalty: far jacks hover less
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const radius = scale * 2.6 + 0.5;
      let inf = THREE.MathUtils.clamp(1 - d / radius, 0, 1);
      inf = inf * inf * (3 - 2 * inf); // smoothstep
      slot.boost +=
        (inf * ptr.presence - slot.boost) * Math.min(1, dt * 9);
      const boost = slot.boost;

      // Idle tumble, magnetized by hover.
      const spinRate = 1 + 2.6 * boost;
      slot.rot[0] += s.spin[0] * dt * spinRate;
      slot.rot[1] += s.spin[1] * dt * spinRate;
      slot.rot[2] += s.spin[2] * dt * spinRate;

      // Scroll spread + tumble + the entry unwind.
      const sp = 1 + s.spread * p;
      const settle = Math.min(v, 1);
      const entrySpinY = (1 - settle) * -1.0;
      const entrySpinX = (1 - settle) * 0.35;
      const bobAmp =
        vh * 0.05 * THREE.MathUtils.clamp(scale * 2.2, 0.35, 1);
      const bob = Math.sin(t * 0.75 + s.phase) * bobAmp;

      g.visible = show;
      if (show) {
        g.position.set(baseX * sp, baseY * sp + bob, s.z);
        g.rotation.set(
          slot.rot[0] + p * s.tumble[0] + entrySpinX,
          slot.rot[1] + p * s.tumble[1] + entrySpinY,
          slot.rot[2] + p * s.tumble[2],
        );
        g.scale.setScalar(Math.max(scale * v * (1 + 0.2 * boost), 1e-3));
        // Hover glow — reached through the mesh instance (the material
        // array itself stays an immutable hook output).
        const mesh = g.children[0] as THREE.Mesh | undefined;
        if (mesh) {
          (mesh.material as THREE.MeshPhysicalMaterial).emissiveIntensity =
            boost * 0.22;
        }
      }
    }

    // Camera push-in on scroll — depth against the receding panel.
    state.camera.position.z = CAM_Z - p * 0.55;
  });

  if (!geometry) return null;

  return (
    <group ref={field}>
      {specs.map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            groups.current[i] = el;
          }}
        >
          <mesh geometry={geometry} material={materials[i]} />
        </group>
      ))}
      <pointLight ref={light} color="#e9edff" intensity={0} decay={2} />
    </group>
  );
}

/** Demand-mode nudge — renders the reduced-motion sculpture once. */
function InvalidateOnce() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const id = requestAnimationFrame(() => invalidate());
    return () => cancelAnimationFrame(id);
  }, [invalidate]);
  return null;
}

/* ============================================================
   THE FIELD — transparent canvas layered over the nebula
   ============================================================ */

const DPR_DESKTOP: [number, number] = [1, 2];
const DPR_MOBILE: [number, number] = [1, 1.5];

export function JackField3D({
  progressRef,
  className,
}: {
  /** Live 0..1 hero scroll progress (mutated outside React, read per frame). */
  progressRef: RefObject<number>;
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

  // Visibility gating — the rAF only runs while the hero panel is on screen.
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

  // Pointer tracking — window-level (the canvas never takes pointer events,
  // the panel stays click-to-reel). Desktop cursors hover; touch drags
  // magnetize the field while the finger is down, and lifting releases it
  // (no stale glow) — mouse hover persists until the cursor leaves.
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

  const specs = mobile ? MOBILE_JACKS : DESKTOP_JACKS;

  return (
    <div ref={wrapRef} className={className ?? "hero-jack-field"} aria-hidden>
      <Canvas
        dpr={mobile ? DPR_MOBILE : DPR_DESKTOP}
        camera={{ position: [0, 0, CAM_Z], fov: CAM_FOV }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={visible ? (reduced ? "demand" : "always") : "never"}
        style={{ pointerEvents: "none" }}
      >
        {/* Key light — crisp specular hits on the capsule tips. */}
        <directionalLight position={[4, 6, 6]} intensity={1.1} />

        {/* Keyed by layout — crossing the mobile breakpoint swaps the spec
            set (different jack count), so the rig remounts with fresh slots
            and materials instead of indexing stale arrays. */}
        <JackRig
          key={mobile ? "mobile" : "desktop"}
          specs={specs}
          progressRef={progressRef}
          pointerRef={pointerRef}
          reduced={reduced}
        />

        {/* Procedural studio environment — glossy plastic mirrors its
            surroundings, so the env is a light-box laid out for the camera:
            a white overhead wash and front softbox sheen the faces, a hot
            left strip and a cool right strip streak the capsules (the
            source render's bright arm-tip highlights), a blue bounce from
            below ties the sculpture to the nebula, and one dim back zone
            keeps the black jack reading as glossy, not flat. */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={3}
            color="#ffffff"
            scale={[10, 10, 1]}
            position={[0, 8, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={3.4}
            color="#ffffff"
            scale={[12, 3, 1]}
            position={[0, 3, 6]}
          />
          <Lightformer
            form="rect"
            intensity={4.2}
            color="#ffffff"
            scale={[3, 9, 1]}
            position={[-6, 2, 3]}
          />
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#dfe8ff"
            scale={[2.5, 8, 1]}
            position={[6, 1, 2]}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#2e46f0"
            scale={[12, 4, 1]}
            position={[0, -5, -2]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.8}
            color="#6a7180"
            scale={[10, 6, 1]}
            position={[0, 2, -7]}
          />
        </Environment>

        {reduced && <InvalidateOnce />}
      </Canvas>
    </div>
  );
}
