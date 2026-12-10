"use client";

/**
 * END CHARACTER — the finale's host.
 *
 * A real 3D fuzzy critter (the site's own character system —
 * buildCritterRig) floating behind the "Let's work together" headline:
 * brand-blue fur breathing in the wind, both eyes blinking on their own
 * clocks, a slow WINK every few seconds, the mouth talking in a natural
 * say–pause cadence, and the gaze following the pointer. One tiny
 * transparent WebGL canvas; the loop pauses off-screen and under
 * reduced-motion the character renders as a single still frame. If
 * WebGL is unavailable the old portrait image floats in, circle-free.
 */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  buildCritterRig,
  type Critter,
  type CritterSceneShared,
} from "@/components/ui/fuzzy-critters";

/** The director — a brand-blue cloud with big eyes. */
const SPEC: Critter = { shape: "cloud", colors: ["#1a2ffb", "#a8b4ff"], eyes: "big", size: 1 };

const STRANDS = 2600;

export function EndCharacter({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      // Deferred so the effect body never calls setState synchronously.
      const t = window.setTimeout(() => setFailed(true), 0);
      return () => window.clearTimeout(t);
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
    cam.position.z = 10;

    const shared: CritterSceneShared = {
      uTime: { value: 0.4 },
      uWind: { value: 0.5 },
      uSun: { value: new THREE.Vector3(0.35, 1, 0.85) },
    };
    const rig = buildCritterRig(SPEC, 3, STRANDS, shared);
    scene.add(rig.outer);
    // Fill ~84% of the square stage, fur included.
    rig.outer.scale.setScalar(0.84 / rig.reach);

    /* The mouth — a soft dark capsule riding the face plane (the same
       group the eyes live in), talking in a say–pause cadence. */
    const face = rig.eyes[0].parent as THREE.Group | null;
    let mouth: THREE.Mesh | null = null;
    if (face) {
      mouth = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.052, 0.06, 6, 14),
        new THREE.MeshBasicMaterial({ color: 0x14162b, toneMapped: false }),
      );
      mouth.rotation.z = Math.PI / 2; // lie flat — a wide little mouth
      mouth.position.set(0, -0.165, 0.02);
      mouth.scale.set(1, 0.22, 1);
      face.add(mouth);
    }

    const fit = () => {
      const r = host.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width));
      const h = Math.max(1, Math.round(r.height));
      renderer.setSize(w, h, false);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);

    let visible = true;
    const io = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? true;
      if (visible) last = -1; // resync the clock after a pause
    });
    io.observe(host);

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* The gaze — where the pointer is, relative to the stage's center. */
    let gx = 0;
    let gy = 0;
    const onPointer = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      gx = Math.max(-1, Math.min(1, x));
      gy = Math.max(-1, Math.min(1, -y));
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    /** The talking envelope — says for ~1.9s (3 Hz open/close with a
     * breath), rests nearly closed for ~1.4s, repeats. */
    const talk = (t: number) => {
      const c = 3.3;
      const p = t % c;
      if (p < 1.9) {
        const s = p / 1.9;
        const env = Math.min(1, s * 7) * Math.min(1, (1 - s) * 7);
        return (0.45 + 0.55 * Math.sin(p * Math.PI * 2 * 3.05)) * env;
      }
      return 0.05;
    };
    /** The wink — the viewer's left eye closes and holds a beat every
     * ~4.8s; slow enough to read as a wink, never as a blink. */
    const wink = (t: number) => {
      const c = 4.8;
      const p = (t % c) / c;
      if (p < 0.1 || p > 0.24) return 0;
      return Math.sin(((p - 0.1) / 0.14) * Math.PI);
    };

    let raf = 0;
    let last = -1;
    const t0 = performance.now();

    const renderFrame = (t: number, dt: number) => {
      shared.uTime.value = 0.4 + t;

      // The idle — a gentle float, sway and breath, never still.
      const bob = Math.sin(t * 1.15) * 0.045;
      const sway = Math.sin(t * 0.45) * 0.16;
      const breath = 1 + Math.sin(t * 2.2) * 0.016;
      rig.outer.position.y = bob;
      rig.inner.rotation.set(0.14 + Math.sin(t * 0.6) * 0.05, rig.yaw + sway, Math.sin(t * 0.8) * 0.035);
      rig.outer.scale.setScalar((0.84 / rig.reach) * breath);

      // Blink — both eyes on their own clock.
      if (rig.blink < 0 && t >= rig.blinkAt) rig.blink = 0;
      let lid = 0;
      if (rig.blink >= 0) {
        rig.blink += dt / 0.14;
        if (rig.blink >= 1) {
          rig.blink = -1;
          rig.blinkAt = t + 2 + Math.random() * 3.6;
        } else lid = Math.sin(rig.blink * Math.PI);
      }
      const wk = wink(t);
      for (let e = 0; e < rig.pupils.length; e++) {
        rig.pupils[e].position.set(gx * 0.03, gy * 0.022, 0);
        // eye 0 carries the wink channel; both carry the blink.
        rig.pupils[e].scale.y = 1 - 0.88 * Math.max(lid, e === 0 ? wk : 0);
      }

      // The mouth — talking.
      if (mouth) {
        const open = talk(t);
        mouth.scale.y = 0.18 + 0.72 * open;
        mouth.scale.x = 1 - 0.22 * open;
      }

      renderer.render(scene, cam);
    };

    if (reduced) {
      // One still frame — eyes open, mouth resting, the rig's own pose.
      renderFrame(0.4, 1 / 60);
      rig.pupils.forEach((p) => (p.scale.y = 1));
      if (mouth) mouth.scale.set(1, 0.3, 1);
      renderer.render(scene, cam);
    } else {
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (!visible || document.hidden) return;
        if (last < 0) last = now;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        renderFrame((now - t0) / 1000, dt);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      rig.dispose();
      mouth?.geometry.dispose();
      (mouth?.material as THREE.Material | undefined)?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) {
    // No WebGL — the portrait floats in, circle-free.
    return (
      <div className={className} ref={hostRef}>
        <img
          src="/media/avatar.png"
          alt=""
          draggable={false}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </div>
    );
  }

  return <div className={className} ref={hostRef} aria-hidden />;
}

export default EndCharacter;
