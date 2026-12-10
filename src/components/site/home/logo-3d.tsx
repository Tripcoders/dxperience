"use client";

/**
 * ICON 3D STAGE — real extruded chrome tool marks for the agentic loop.
 *
 * One persistent React-Three-Fiber canvas renders the current beat's official
 * logo(s) as polished 3D metal. Each 24×24 SVG path is extruded exactly once
 * (memoized in a module-level cache so it survives re-renders and remounts),
 * lit by a fully procedural Lightformer environment (no HDR files, no network
 * presets — the preview may run offline) with a brand-tinted bounce light that
 * follows the live tool, plus soft contact shadows on desktop.
 *
 * The whole scroll choreography (beat swaps, idle spin, bob, scroll rotation)
 * is an imperative per-frame integrator inside `useFrame` — React never
 * re-renders per scroll tick, it only flips the `active` index.
 */

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

/* ============================================================
   TYPES — structural subsets of AgenticLoop's Beat/Tool
   ============================================================ */

export interface ToolMark3D {
  name: string;
  d: string;
  color: string;
}

export interface Beat3D {
  role: string;
  tools: ToolMark3D[];
}

export interface Icon3DStageProps {
  beats: Beat3D[];
  /** Index of the live beat; -1 while the intro title owns the screen. */
  active: number;
  /** Live 0..1 section scroll progress (mutated outside React, read per frame). */
  progressRef: RefObject<number>;
  beatStart: (i: number) => number;
  beatEnd: (i: number) => number;
}

/* ============================================================
   GEOMETRY — official marks extruded into polished metal
   ============================================================ */

const EXTRUDE_OPTS = {
  depth: 2.4,
  bevelEnabled: true,
  bevelThickness: 0.55,
  bevelSize: 0.45,
  bevelSegments: 5,
  curveSegments: 14,
};

/** Largest world-space dimension a normalized logo may occupy. */
const TARGET_SIZE = 3.6;

/**
 * Module-level caches — geometries/materials are created once per tool and
 * shared for the life of the page (they are passed as props, so r3f never
 * disposes them; the WebGL side is freed with the renderer when the canvas
 * unmounts, the CPU side stays valid for the next mount).
 */
const geometryCache = new Map<string, THREE.ExtrudeGeometry | null>();
const materialCache = new Map<string, THREE.MeshPhysicalMaterial>();

function getLogoGeometry(d: string): THREE.ExtrudeGeometry | null {
  const cached = geometryCache.get(d);
  if (cached !== undefined) return cached;

  let geometry: THREE.ExtrudeGeometry | null = null;
  try {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
    const parsed = new SVGLoader().parse(svg);
    const raw = parsed.paths.flatMap((p) => p.toShapes());

    if (raw.length > 0) {
      // SVGLoader emits shapes in SVG coordinates, where Y grows DOWNWARD.
      // Mirroring the sampled contours before extrusion keeps the mark upright
      // in three's Y-up space AND keeps triangle winding front-facing — a
      // post-extrude geometry.scale(1, -1, 1) would flip winding and render
      // the metal inside-out (or force DoubleSide). ExtrudeGeometry normalizes
      // contour direction itself, so rebuilt polylines stay watertight.
      const shapes = raw.map((shape) => {
        const { shape: outline, holes } = shape.extractPoints(
          EXTRUDE_OPTS.curveSegments,
        );
        const mirrored = new THREE.Shape(
          outline.map((pt) => new THREE.Vector2(pt.x, -pt.y)),
        );
        for (const hole of holes) {
          mirrored.holes.push(
            new THREE.Path(hole.map((pt) => new THREE.Vector2(pt.x, -pt.y))),
          );
        }
        return mirrored;
      });

      geometry = new THREE.ExtrudeGeometry(shapes, EXTRUDE_OPTS);

      // Normalize once per tool: uniform scale so the largest dimension is
      // ~3.6 world units, then center on all axes — this also centers the
      // extrusion depth (Z) around the origin.
      geometry.computeBoundingBox();
      const size = geometry.boundingBox?.getSize(new THREE.Vector3());
      const maxDim = size ? Math.max(size.x, size.y, size.z) : 0;
      const s = maxDim > 0 ? TARGET_SIZE / maxDim : 1;
      geometry.scale(s, s, s);
      geometry.center();
    }
  } catch {
    geometry = null;
  }

  geometryCache.set(d, geometry);
  return geometry;
}

/** Colored-chrome PBR material per brand color (shared + cached). */
function getLogoMaterial(color: string): THREE.MeshPhysicalMaterial {
  let material = materialCache.get(color);
  if (!material) {
    material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),
      metalness: 1,
      roughness: 0.16,
      envMapIntensity: 1.6,
      clearcoat: 1,
      clearcoatRoughness: 0.28,
    });
    materialCache.set(color, material);
  }
  return material;
}

function LogoMark({ d, color }: { d: string; color: string }) {
  const geometry = useMemo(() => getLogoGeometry(d), [d]);
  const material = useMemo(() => getLogoMaterial(color), [color]);
  if (!geometry) return null;
  return <mesh geometry={geometry} material={material} />;
}

/* ============================================================
   STAGE RIG — per-frame swap + life
   ============================================================ */

interface SlotState {
  /** 0..1 presence (spring value). */
  value: number;
  velocity: number;
  /** Clock time when this beat (re)entered — idle spin restarts per entry. */
  born: number;
  /** Was this slot the target on the previous frame. */
  on: boolean;
}

/** Underdamped spring — entry settles in ~300ms with a slight overshoot. */
const ENTRY_STIFFNESS = 256;
const ENTRY_DAMPING = 20;
/** Exponential exit — collapses to ~5% in ~180ms, never undershoots. */
const EXIT_LAMBDA = 17;

/** Composition (camera: [0, 0.2, 7.5] / fov 38 → ~5.16 world units tall). */
const DESKTOP = { primaryY: 0.5, primaryScale: 0.72 };
const MOBILE = { primaryY: 0.95, primaryScale: 0.5 };
const SECONDARY_RATIO = 0.62;
const SECONDARY_POS_DESKTOP: [number, number, number] = [2.6, 0.95, -1.4];
const SECONDARY_POS_MOBILE: [number, number, number] = [0.62, 1.42, -1.0];

function StageRig({
  beats,
  active,
  progressRef,
  beatStart,
  beatEnd,
  reduced,
  mobile,
}: Icon3DStageProps & {
  reduced: boolean;
  mobile: boolean;
}) {
  const primaryGroups = useRef<Array<THREE.Group | null>>([]);
  const secondaryGroups = useRef<Array<THREE.Group | null>>([]);
  const clock = useRef(0);
  // Imperative per-frame swap state (mutated inside useFrame, so it lives in
  // a ref, not state — React never re-renders on scroll, only on `active`).
  const slotsRef = useRef<SlotState[] | null>(null);
  if (slotsRef.current == null) {
    slotsRef.current = beats.map(() => ({ value: 0, velocity: 0, born: 0, on: false }));
  }
  const slots = slotsRef.current;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20); // guard against tab-switch spikes
    if (!reduced) clock.current += dt;
    const t = clock.current;
    const progress = progressRef.current;

    const primaryY = mobile ? MOBILE.primaryY : DESKTOP.primaryY;
    const primaryScale = mobile ? MOBILE.primaryScale : DESKTOP.primaryScale;
    const secondaryPos = mobile ? SECONDARY_POS_MOBILE : SECONDARY_POS_DESKTOP;

    for (let i = 0; i < beats.length; i++) {
      const start = beatStart(i);
      const end = beatEnd(i);
      const span = end - start || 1;
      // A beat owns the stage exactly while it is the active beat. The swap
      // happens at the beat boundary: the outgoing logo damp-collapses
      // (~180ms) while the incoming one springs up — a tight crossfade, both
      // visible for ~150ms, never stacked at full scale. The final beat
      // additionally clears itself once the outro begins (active stays on it
      // through the tail, so it needs the explicit progress gate).
      const isLast = i === beats.length - 1;
      const target = i === active && (!isLast || progress < end) ? 1 : 0;

      const slot = slots[i];
      if (target === 1 && !slot.on && slot.value < 0.05) {
        slot.born = t; // fresh entry — restart the idle spin from zero
      }
      slot.on = target === 1;

      if (reduced) {
        // Reduced motion: instant swaps, no dynamics.
        slot.value = target;
        slot.velocity = 0;
      } else if (target === 1) {
        // Underdamped spring — scales in 0→1 with a slight overshoot.
        const force =
          ENTRY_STIFFNESS * (target - slot.value) - ENTRY_DAMPING * slot.velocity;
        slot.velocity += force * dt;
        slot.value += slot.velocity * dt;
      } else {
        // Fast exponential collapse (THREE.MathUtils.damp), clamped at zero.
        slot.velocity = 0;
        slot.value = THREE.MathUtils.damp(slot.value, 0, EXIT_LAMBDA, dt);
        if (slot.value < 1e-3) slot.value = 0;
      }

      const p = slot.value;
      const show = p > 0.002;
      // Where we are inside this beat's window (0..1), clamped.
      const local = THREE.MathUtils.clamp((progress - start) / span, 0, 1);

      const main = primaryGroups.current[i];
      if (main) {
        main.visible = show;
        if (show) {
          const settle = Math.min(p, 1);
          const entrySpin = (1 - settle) * -1.05;
          const scrollY = THREE.MathUtils.lerp(-0.85, 0.85, local);
          const scrollX = THREE.MathUtils.lerp(0.35, -0.35, local);
          main.rotation.y = reduced ? -0.5 : (t - slot.born) * 0.25 + scrollY + entrySpin;
          main.rotation.x = reduced ? 0.18 : scrollX;
          const bob = reduced ? 0 : Math.sin(t * 0.8 + i * 1.7) * 0.18;
          main.position.set(0, primaryY + bob, 0);
          main.scale.setScalar(Math.max(p * primaryScale, 1e-3));
        }
      }

      const alt = secondaryGroups.current[i];
      if (alt) {
        alt.visible = show;
        if (show) {
          const settle = Math.min(p, 1);
          const entrySpin = (1 - settle) * 0.85;
          // Counter-rotate against the primary across the beat window.
          const scrollY = THREE.MathUtils.lerp(0.6, -0.6, local);
          const scrollX = THREE.MathUtils.lerp(-0.28, 0.28, local);
          alt.rotation.y = reduced ? 0.5 : -(t - slot.born) * 0.18 + scrollY + entrySpin;
          alt.rotation.x = reduced ? -0.18 : scrollX;
          const bob = reduced ? 0 : Math.sin(t * 0.8 + i * 1.7 + 2.6) * 0.22;
          alt.position.set(secondaryPos[0], secondaryPos[1] + bob, secondaryPos[2]);
          alt.scale.setScalar(Math.max(p * primaryScale * SECONDARY_RATIO, 1e-3));
        }
      }
    }
  });

  return (
    <group>
      {beats.map((beat, i) => {
        const [main, alt] = beat.tools;
        return (
          <group key={beat.role}>
            <group
              ref={(el) => {
                primaryGroups.current[i] = el;
              }}
            >
              <LogoMark d={main.d} color={main.color} />
            </group>
            {alt ? (
              <group
                ref={(el) => {
                  secondaryGroups.current[i] = el;
                }}
              >
                <LogoMark d={alt.d} color={alt.color} />
              </group>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}

/* ============================================================
   THE STAGE — one canvas for the whole section
   ============================================================ */

const DPR_DESKTOP: [number, number] = [1, 2];
const DPR_MOBILE: [number, number] = [1, 1.4];

export function Icon3DStage({
  beats,
  active,
  progressRef,
  beatStart,
  beatEnd,
}: Icon3DStageProps) {
  const reduced = useReducedMotion() ?? false;
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 812px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Brand-tinted bounce light follows the live tool (falls back to a neutral
  // slate while the intro owns the screen). Changing `active` re-renders this
  // component, which re-renders the procedural env map once with the new tint.
  const accent = active >= 0 ? beats[active].tools[0].color : "#aab3c8";

  return (
    <Canvas
      dpr={mobile ? DPR_MOBILE : DPR_DESKTOP}
      camera={{ position: [0, 0.2, 7.5], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop="always"
      style={{ pointerEvents: "none" }}
    >
      {/* Key light — crisp specular hits on the bevels; the env map does ambience. */}
      <directionalLight position={[4, 6, 6]} intensity={1.2} />

      <StageRig
        beats={beats}
        active={active}
        progressRef={progressRef}
        beatStart={beatStart}
        beatEnd={beatEnd}
        reduced={reduced}
        mobile={mobile}
      />

      {/* Procedural studio environment — rendered locally from Lightformers
          (no HDR files, no network presets). Chrome mirrors its surroundings,
          so the env is a light-box laid out for the camera: broad white panels
          above and over the viewer's shoulder wrap the faces in sheen, a hot
          left strip and a cool right strip cut crisp streaks, a brand-tinted
          panel bounces color from below, and a single dim slate zone at the
          back keeps just enough dark banding for the metal to read as metal. */}
      <Environment resolution={512} frames={1}>
        {/* overhead wash */}
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#ffffff"
          scale={[10, 10, 1]}
          position={[0, 8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* slatted softbox over the viewer's shoulder — the gaps between the
            strips band the chrome faces with bright/dark/bright sweeps */}
        <Lightformer
          form="rect"
          intensity={4.5}
          color="#ffffff"
          scale={[14, 1.6, 1]}
          position={[0, 4, 6]}
        />
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#fff4e8"
          scale={[14, 2.2, 1]}
          position={[0, 1.2, 6.5]}
        />
        <Lightformer
          form="rect"
          intensity={3}
          color="#ffffff"
          scale={[14, 1.8, 1]}
          position={[0, -1.6, 6.5]}
        />
        {/* hot + cool side strips cut crisp streaks across the bevels */}
        <Lightformer
          form="rect"
          intensity={5}
          color="#ffffff"
          scale={[4, 10, 1]}
          position={[-6, 2, 3]}
        />
        <Lightformer
          form="rect"
          intensity={3}
          color="#dfe8ff"
          scale={[3, 9, 1]}
          position={[6, 1, 2]}
        />
        {/* brand-tinted bounce from below */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color={accent}
          scale={[12, 4, 1]}
          position={[0, -5, -2]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
        {/* the one dim zone — keeps dark banding so metal reads as metal */}
        <Lightformer
          form="rect"
          intensity={0.85}
          color="#6a7180"
          scale={[10, 6, 1]}
          position={[0, 2, -7]}
        />
      </Environment>

      {/* Soft contact shadow pool grounding the floating sculpture.
          Disabled on mobile to protect the GPU. */}
      {!mobile && (
        <ContactShadows
          position={[0, -2.1, 0]}
          opacity={0.55}
          scale={12}
          blur={2.6}
          far={5}
          color="#05060d"
        />
      )}
    </Canvas>
  );
}
