"use client";

/**
 * Critter portraits — the avatar face of each agent.
 *
 * The fuzzy characters are procedural THREE objects, not image files,
 * so every chip that presents an agent (workspace bubbles, IDE chat)
 * uses a portrait snapshot rendered once offscreen: the agent's own
 * critter, posed and lit, captured to a data URL and cached for the
 * page's lifetime. One tiny 256px WebGL context serves all of them;
 * if WebGL is unavailable the avatar falls back to a hue tile.
 */

import * as THREE from "three";
import {
  buildCritterRig,
  type CritterSceneShared,
} from "@/components/ui/fuzzy-critters";
import { AGENTS, type AgentId } from "@/content/agents";

const SIZE = 256;
let renderer: THREE.WebGLRenderer | null = null;
let failed = false;
const cache = new Map<AgentId, string>();

function snapshot(spec: (typeof AGENTS)[number]): string | null {
  if (failed) return null;
  try {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
      renderer.setPixelRatio(1);
      renderer.setSize(SIZE, SIZE, false);
      renderer.setClearColor(0x000000, 0);
    }
    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
    cam.position.z = 10;
    const shared: CritterSceneShared = {
      uTime: { value: 0.4 },
      uWind: { value: 0.35 },
      uSun: { value: new THREE.Vector3(0.4, 1, 0.8) },
    };
    const rig = buildCritterRig(spec, 3, 2400, shared);
    scene.add(rig.outer);
    // the body — fur included — fills ~88% of the square
    rig.outer.scale.setScalar(0.88 / rig.reach);
    renderer.render(scene, cam);
    const url = renderer.domElement.toDataURL("image/png");
    rig.dispose();
    return url;
  } catch {
    failed = true;
    return null;
  }
}

/** The agent's portrait as a PNG data URL (null if WebGL is unavailable). */
export function critterPortrait(id: AgentId): string | null {
  const hit = cache.get(id);
  if (hit) return hit;
  const spec = AGENTS.find((a) => a.id === id);
  if (!spec) return null;
  const url = snapshot(spec);
  if (url) cache.set(id, url);
  return url;
}
