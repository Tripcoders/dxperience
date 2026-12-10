"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import dynamic from "next/dynamic";
import {
  cubicBezier,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";
import { rectClip, type RestRect } from "@/components/ui/scroll-expand";
import { KaleidoTunnel } from "@/components/ui/kaleido-tunnel";
import { RevealPiece } from "../core/reveal-piece";
import { setForcedDarkZone, removeForcedDarkZone } from "../core/dark-zone";

/* ============================================================
   TOOL MARKS — official geometry (24×24). Extruded into real 3D
   chrome by <Icon3DStage>; kept flat as SVGs by <MetalIcon> for the
   reduced-motion static list.
   ============================================================ */

const PATHS = {
  figma:
    "M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zm.024 15.019c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z",
  claude:
    "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z",
  vscode:
    "M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z",
  cursor:
    "M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23",
  kiro: "M3 2h4.4v20H3V2zm17.9 0h-5.3l-6.2 8.9 2.6 3.3L20.9 2zm0 20h-5.3l-4.5-7 2.6-3.2L20.9 22z",
  penpot:
    "M7.654 0 5.13 3.554v2.01L2.934 6.608l-.02-.009v13.109l8.563 4.045L12 24l.523-.247 8.563-4.045V6.6l-.017.008-2.196-1.045V3.555l-.077-.108L16.349.001l-2.524 3.554v.004L11.989.973l-1.823 2.566-.065-.091zm.447 2.065.976 1.374H6.232l.964-1.358zm8.694 0 .976 1.374h-2.845l.965-1.358zm-4.36.971.976 1.375h-2.845l.965-1.359zM5.962 4.132h1.35v4.544l-1.35-.638Zm2.042 0h1.343v5.506l-1.343-.635zm6.652 0h1.35V9l-1.35.637V4.132zm2.042 0h1.343v3.905l-1.343.634zm-6.402.972h1.35v5.62l-1.35-.638zm2.042 0h1.343v4.993l-1.343.634zm6.534 1.493 1.188.486-1.188.561zM5.13 6.6v1.047l-1.187-.561ZM3.96 8.251l7.517 3.55v10.795l-7.516-3.55zm16.08 0v10.794l-7.517 3.55V11.802z",
  python:
    "M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z",
  react:
    "M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z",
  nextjs:
    "M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z",
  agent:
    "M9.8 12a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 1 0-4.4 0zM9.8 4.6a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 1 0-4.4 0zM2.8 17.4a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 1 0-4.4 0zM16.8 17.4a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 1 0-4.4 0zM11.45 9.7V6.9h1.1v2.8zM10.6 13.77 7.08 16.49 6.4 15.63 9.92 12.91ZM13.4 13.77l3.52 2.72.68-.86-3.52-2.72z",
} as const;

/* ============================================================
   THE STORY — seven choreographed beats. `~word~` marks flow in
   with the beat's brand color (hotColors, in order).
   ============================================================ */

interface Tool {
  name: string;
  d: string;
  color: string;
}

interface Beat {
  role: string;
  tools: Tool[];
  line: string;
  hotColors: string[];
}

const BEATS: Beat[] = [
  {
    role: "Design",
    tools: [{ name: "Figma", d: PATHS.figma, color: "#ff7262" }],
    line: "Every pixel starts in ~Figma~ — systems, prototypes and motion specs, primed for agents to read.",
    hotColors: ["#ff7262"],
  },
  {
    role: "Codegen",
    tools: [{ name: "Claude Code", d: PATHS.claude, color: "#d97757" }],
    line: "~Claude Code~ turns intent into production code — scaffolds, tests, refactors, reviews.",
    hotColors: ["#d97757"],
  },
  {
    role: "Pairing",
    tools: [
      { name: "VS Code", d: PATHS.vscode, color: "#0098ff" },
      { name: "Cursor", d: PATHS.cursor, color: "#9aa0ff" },
    ],
    line: "~VS Code~ and ~Cursor~ pair human review with machine edits — every diff earned.",
    hotColors: ["#0098ff", "#9aa0ff"],
  },
  {
    role: "Agents",
    tools: [{ name: "Kiro", d: PATHS.kiro, color: "#00d8a0" }],
    line: "~Kiro~ breaks specs into task graphs — agents chew through them while I steer.",
    hotColors: ["#00d8a0"],
  },
  {
    role: "Tokens",
    tools: [{ name: "Penpot", d: PATHS.penpot, color: "#8832f7" }],
    line: "Design tokens flow from ~Penpot~ straight into the runtime — one source of truth.",
    hotColors: ["#8832f7"],
  },
  {
    role: "Runtime",
    tools: [
      { name: "React", d: PATHS.react, color: "#61dafb" },
      { name: "Next.js", d: PATHS.nextjs, color: "#9db8ff" },
    ],
    line: "~React~ and ~Next.js~ render it all at the edge — typed, tested, instant.",
    hotColors: ["#61dafb", "#9db8ff"],
  },
  {
    role: "Automation",
    tools: [{ name: "Python", d: PATHS.python, color: "#ffd43b" }],
    line: "~Python~ is the glue — scripts, evals and scrapers keep the loop self-driving.",
    hotColors: ["#ffd43b"],
  },
  {
    role: "Workflow",
    tools: [{ name: "Agentic", d: PATHS.agent, color: "#c1ff00" }],
    line: "~Agentic~ by default. ~Human~ by design. This is the new workflow.",
    hotColors: ["#c1ff00", "#f0f1fa"],
  },
];

/* Story-window math (in story space): intro 0→0.10, seven equal beats,
   outro tail — identical to the original choreography. */
const INTRO_END = 0.1;
const OUTRO_START = 0.92;
const SEG = (OUTRO_START - INTRO_END) / BEATS.length;
const beatStart = (i: number) => INTRO_END + i * SEG;
const beatEnd = (i: number) => INTRO_END + (i + 1) * SEG;

/* ============================================================
   THE THREE-PHASE RUNWAY — expand → story → contract.
   P is the section's scroll progress (0-1):
     · EXPAND    P ∈ [0, PH_EXPAND]        the resting frame (the final
                                            image — the tunnel's own intro
                                            view, framed) opens to full
                                            bleed. It literally expands
                                            into the actual view.
     · STORY     P ∈ [PH_EXPAND, PH_CONTRACT]  the seven metallic beats.
     · CONTRACT  P ∈ [PH_CONTRACT, 1]      the reverse expand — the tunnel
                                            zooms back out into the framed
                                            image, then the runway releases
                                            and the page scrolls on into
                                            the Let's-Talk chamber + footer.
   ============================================================ */

const PH_EXPAND = 0.11;
const PH_CONTRACT = 0.89;

/** The resting frame — the workflow card sits CENTERED on the stage
 *  (a wide white card, the copy inside it) on every orientation. */
const REST_DESKTOP: RestRect = { x: 0.11, y: 0.23, w: 0.78, h: 0.54 };
const REST_PORTRAIT: RestRect = { x: 0.07, y: 0.3, w: 0.86, h: 0.4 };
const REST_RADIUS = 32;

/** The one-phase clip — the resting card is already centered, so the
 *  openness simply scales it up to full bleed (and the exact reverse on
 *  the way out). */
function loopClip(rest: RestRect, o: number): string {
  return rectClip(
    rest,
    { x: 0, y: 0, w: 1, h: 1 },
    o,
    REST_RADIUS,
    0,
  );
}

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const smoothstep = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

/** Openness at a given section progress (0 = resting frame, 1 = full bleed). */
function opennessAt(p: number): number {
  if (p <= 0) return 0;
  if (p < PH_EXPAND) return smoothstep(p / PH_EXPAND);
  if (p < PH_CONTRACT) return 1;
  return 1 - smoothstep((p - PH_CONTRACT) / (1 - PH_CONTRACT));
}

/* A chunk-load retry wrapper — in dev, Turbopack's HMR can invalidate a
   dynamic chunk between navigation and mount, the browser then 404s the
   stale URL and React surfaces a ChunkLoadError. Re-running the import
   resolves the specifier through the FRESH module graph, so a couple of
   quick retries (with a beat of backoff) heal it without a reload. */
async function withChunkRetry<T>(load: () => Promise<T>, tries = 3): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await load();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 350 * (i + 1)));
    }
  }
  throw lastErr;
}

/* The 3D chrome stage — real extruded tool logos on a second WebGL canvas.
   Client-only: three/SVGLoader need the DOM, and the chunk is heavy. */
const Icon3DStage = dynamic(
  () =>
    withChunkRetry(() => import("./logo-3d")).then((m) => m.Icon3DStage),
  { ssr: false },
);

interface Word {
  t: string;
  c?: string;
}

/** Parse `~hot~` markers into per-word brand colors. */
function parseWords(line: string, colors: string[]): Word[] {
  const out: Word[] = [];
  const parts = line.split(/(~[^~]+~)/g);
  let ci = 0;
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("~") && part.endsWith("~")) {
      out.push({ t: part.slice(1, -1), c: colors[Math.min(ci++, colors.length - 1)] });
    } else {
      for (const w of part.split(/\s+/)) if (w) out.push({ t: w });
    }
  }
  return out;
}

/* ============================================================
   METAL ICON — the official mark rendered as a flat chrome SVG
   (chrome gradient base + brand-color bloom + gloss streak + rim
   light). Used by the reduced-motion static list below.
   ============================================================ */

function MetalIcon({
  d,
  color,
  className,
}: {
  d: string;
  color: string;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div
      className={`metal-icon ${className ?? ""}`}
      style={{ "--metal": color } as CSSProperties}
    >
      <span className="metal-halo" aria-hidden />
      <svg viewBox="0 0 24 24" className="metal-svg" aria-hidden>
        <defs>
          <linearGradient id={`chrome-${uid}`} x1="0%" y1="0%" x2="82%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="20%" stopColor="#dde3ee" />
            <stop offset="38%" stopColor="#96a0b4" />
            <stop offset="52%" stopColor="#f1f4fa" />
            <stop offset="66%" stopColor="#a9b3c6" />
            <stop offset="84%" stopColor="#e7ebf3" />
            <stop offset="100%" stopColor="#fbfcfe" />
          </linearGradient>
          <linearGradient id={`sheen-${uid}`} x1="0%" y1="100%" x2="58%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* polished chrome base */}
        <path d={d} fill={`url(#chrome-${uid})`} />
        {/* brand-color bloom blended into the metal */}
        <path d={d} fill={color} opacity={0.5} style={{ mixBlendMode: "color" }} />
        {/* diagonal gloss streak */}
        <path
          d={d}
          fill={`url(#sheen-${uid})`}
          opacity={0.85}
          style={{ mixBlendMode: "soft-light" }}
        />
        {/* crisp rim light + underside occlusion */}
        <path d={d} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={0.14} />
        <path
          d={d}
          fill="none"
          stroke="rgba(8,10,22,0.55)"
          strokeWidth={0.11}
          transform="translate(0 0.14)"
        />
      </svg>
    </div>
  );
}

/* ============================================================
   BEAT LAYERS — the colored story words flowing in, scrubbed by
   the story progress (the 3D chrome logos live on the shared canvas)
   ============================================================ */

function FlowWord({
  progress,
  word,
  enter,
  leave,
}: {
  progress: MotionValue<number>;
  word: Word;
  enter: number;
  leave: number;
}) {
  const opacity = useTransform(progress, [enter, leave], [0, 1]);
  const y = useTransform(progress, [enter, leave], [22, 0]);
  return (
    <motion.span
      className={`ag-word ${word.c ? "is-hot" : ""}`}
      style={
        {
          opacity,
          y,
          "--hot": word.c ?? undefined,
        } as MotionStyle
      }
    >
      {word.t}
    </motion.span>
  );
}

function StoryFlow({
  progress,
  beat,
  index,
}: {
  progress: MotionValue<number>;
  beat: Beat;
  index: number;
}) {
  const start = beatStart(index);
  const words = parseWords(beat.line, beat.hotColors);
  // Words cascade across the first 62% of the beat window
  const flowStart = start + SEG * 0.08;
  const flowDur = SEG * 0.54;
  const step = (flowDur * 0.6) / Math.max(words.length - 1, 1);

  const plain = beat.line.replace(/~/g, "");

  return (
    <p className="ag-story" aria-label={plain}>
      {words.map((w, i) => (
        <FlowWord
          key={`${w.t}-${i}`}
          progress={progress}
          word={w}
          enter={flowStart + i * step}
          leave={flowStart + i * step + flowDur * 0.4}
        />
      ))}
    </p>
  );
}

function BeatLayer({
  progress,
  beat,
  index,
}: {
  progress: MotionValue<number>;
  beat: Beat;
  index: number;
}) {
  const start = beatStart(index);
  const end = beatEnd(index);
  // Story wrapper: 0 before the beat, ramps in as the beat opens, clears
  // just before the next beat's copy arrives (all beats share the same slot —
  // without the enter ramp every role label would stack).
  const storyOpacity = useTransform(
    progress,
    [start, start + SEG * 0.06, end - SEG * 0.28, end - SEG * 0.06],
    [0, 1, 1, 0],
  );
  // The role label settles AFTER the words finish flowing — otherwise the
  // still-entering last line dips into it.
  const flowEnd = start + SEG * 0.08 + SEG * 0.54;
  const roleOpacity = useTransform(
    progress,
    [flowEnd, flowEnd + SEG * 0.08],
    [0, 1],
  );
  const roleY = useTransform(progress, [flowEnd, flowEnd + SEG * 0.08], [12, 0]);
  return (
    <div className="ag-beat">
      <motion.div className="ag-story-wrap" style={{ opacity: storyOpacity }}>
        <StoryFlow progress={progress} beat={beat} index={index} />
        <motion.p className="ag-role" aria-hidden style={{ opacity: roleOpacity, y: roleY }}>
          {String(index + 1).padStart(2, "0")} — {beat.role}
        </motion.p>
      </motion.div>
    </div>
  );
}

/* ============================================================
   THE TUNNEL'S LIVING TINT — the KaleidoTunnel's walls follow the
   active beat's brand color, melting from hue to hue the way the
   old ring corridor's ramp flowed. The lerp runs in a rAF that
   re-renders ONLY while a transition is in flight (~0.8s per beat
   change); the tunnel reads the tint per frame through its settings
   ref, so the shader hue glides instead of snapping.
   ============================================================ */

const REST_TINT = "#1a2ffb";

function parseHex(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(rgb: readonly [number, number, number]): string {
  return (
    "#" +
    rgb
      .map((c) => Math.round(Math.min(255, Math.max(0, c)))
          .toString(16)
          .padStart(2, "0"))
      .join("")
  );
}

function TunnelTint({ target }: { target: string }) {
  const [smooth, setSmooth] = useState(target);
  const liveRef = useRef(target);

  useEffect(() => {
    const from = parseHex(liveRef.current);
    const to = parseHex(target);
    if (from[0] === to[0] && from[1] === to[1] && from[2] === to[2]) return;

    let raf = 0;
    let last = performance.now();
    let cur: [number, number, number] = [...from];

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // Exponential ease-out — the hue glides, arriving without a stop.
      const k = 1 - Math.exp(-dt * 5.5);
      cur = [
        cur[0] + (to[0] - cur[0]) * k,
        cur[1] + (to[1] - cur[1]) * k,
        cur[2] + (to[2] - cur[2]) * k,
      ];
      const settled =
        Math.abs(cur[0] - to[0]) +
          Math.abs(cur[1] - to[1]) +
          Math.abs(cur[2] - to[2]) <
        1.5;
      if (settled) {
        liveRef.current = target;
        setSmooth(target);
        return;
      }
      const hex = toHex(cur);
      liveRef.current = hex;
      setSmooth(hex);
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return <KaleidoTunnel className="agentic-tunnel-live" tint={smooth} />;
}

/* ============================================================
   THE SECTION — a three-phase scroll runway feeding a sticky
   full-viewport stage. The whole tunnel (the KaleidoTunnel shader
   corridor + 3D tool totems + story) lives inside a clipped frame
   that rests as the page's final image, expands into the full
   tunnel on scroll, plays the eight beats, then contracts back
   into the framed image — the reverse expand — before releasing
   into the finale.
   ============================================================ */

export function AgenticLoop() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  /** Story progress (0-1 across the beats window) — plain ref for the
   *  canvas consumers, MotionValue for the framer layers. */
  const storyRef = useRef(0);
  const [active, setActive] = useState(-1);
  const activeRef = useRef(-1);
  /** The resting layout — off-center on wide stages, stacked on portrait
   *  ones (kept in a ref so the scroll handler always reads the live
   *  rect; mirrored to CSS vars for the shadow / cue / side copy). */
  const portraitRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px), (max-aspect-ratio: 4/5)");
    const apply = () => {
      const p = mq.matches;
      portraitRef.current = p;
      const rest = p ? REST_PORTRAIT : REST_DESKTOP;
      const sticky = stickyRef.current;
      if (sticky) {
        sticky.style.setProperty("--ag-rest-x", `${(rest.x * 100).toFixed(2)}%`);
        sticky.style.setProperty("--ag-rest-y", `${(rest.y * 100).toFixed(2)}%`);
        sticky.style.setProperty("--ag-rest-w", `${(rest.w * 100).toFixed(2)}%`);
        sticky.style.setProperty("--ag-rest-h", `${(rest.h * 100).toFixed(2)}%`);
      }
      frameRef.current?.style.setProperty(
        "clip-path",
        loopClip(rest, opennessAt(0)),
      );
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // The story window, remapped from the three-phase runway.
  const storyValue = useTransform(
    scrollYProgress,
    [PH_EXPAND, PH_CONTRACT],
    [0, 1],
    { clamp: true },
  );

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const story = clamp01((v - PH_EXPAND) / (PH_CONTRACT - PH_EXPAND));
    storyRef.current = story;

    // The frame — the centered card scales up to full bleed on the way
    // in, and the exact reverse on the way out.
    const o = opennessAt(v);
    frameRef.current?.style.setProperty(
      "clip-path",
      loopClip(portraitRef.current ? REST_PORTRAIT : REST_DESKTOP, o),
    );

    // Phase flags for the CSS-choreographed captions. --ag-slide is the
    // PARALLAX EXIT: through the contract phase the whole stage rides up
    // ahead of the scroll (see .agentic-stage), so the zoom-out finishes
    // with the card sliding up and away — the liquid release.
    const sticky = stickyRef.current;
    if (sticky) {
      sticky.style.setProperty("--ag-o", o.toFixed(4));
      sticky.style.setProperty("--ag-closing", v >= PH_CONTRACT ? "1" : "0");
      sticky.style.setProperty(
        "--ag-slide",
        clamp01((v - PH_CONTRACT) / (1 - PH_CONTRACT)).toFixed(4),
      );
    }

    // THE DARK ZONE — while the tunnel holds the viewport the body flips
    // dark (the same registry the header pill and the DotField follow),
    // and the page-top white blur wash melts away over it (see
    // body.is-dark .gradual-blur in globals.css). The force releases the
    // MOMENT the contract phase begins — the frame starts scaling back
    // into the resting card and the body fades to white on its 0.6s
    // background transition, in lockstep with the image shrinking away.
    // No dark flash on the way out; the white arrives with the scale-out.
    setForcedDarkZone("agentic-tunnel", o > 0.5 && v < PH_CONTRACT);

    const next =
      story < INTRO_END
        ? -1
        : Math.min(Math.floor((story - INTRO_END) / SEG), BEATS.length - 1);
    if (next !== activeRef.current) {
      activeRef.current = next;
      setActive(next);
    }
  });

  // Apply the current phase state once on mount (the progress handler only
  // fires on changes — a section that loads already at rest would otherwise
  // keep the CSS defaults). The dark-zone force is also released on unmount
  // so a fast route away can never leave the body pinned dark.
  useEffect(() => {
    const p = scrollYProgress.get();
    const o = opennessAt(p);
    frameRef.current?.style.setProperty(
      "clip-path",
      loopClip(portraitRef.current ? REST_PORTRAIT : REST_DESKTOP, o),
    );
    stickyRef.current?.style.setProperty("--ag-o", o.toFixed(4));
    stickyRef.current?.style.setProperty(
      "--ag-closing",
      p >= PH_CONTRACT ? "1" : "0",
    );
    stickyRef.current?.style.setProperty(
      "--ag-slide",
      clamp01((p - PH_CONTRACT) / (1 - PH_CONTRACT)).toFixed(4),
    );
    setForcedDarkZone("agentic-tunnel", o > 0.5 && p < PH_CONTRACT);
    storyRef.current = clamp01((p - PH_EXPAND) / (PH_CONTRACT - PH_EXPAND));
    return () => removeForcedDarkZone("agentic-tunnel");
  }, []);

  // The active beat's brand color — the tunnel's tint follows the live
  // 3D icon, so each chapter's corridor breathes its own hue (brand
  // blue at rest and through the intro/outro windows).
  const tunnelTint =
    active >= 0 && BEATS[active].tools[0]
      ? BEATS[active].tools[0].color
      : REST_TINT;

  // The intro copy — the card's own content (eyebrow + title + caption,
  // centered inside the resting card). As the frame opens the copy holds
  // the center, swells a touch, then dissolves upward just before the
  // story's first words arrive — the choreographed hand-off (and the
  // exact reverse on the way back out).
  const FLIGHT = cubicBezier(0.22, 1, 0.36, 1);
  const introScale = useTransform(
    scrollYProgress,
    [0.02, 0.15],
    [1, 1.1],
    { ease: FLIGHT },
  );
  const introOpacity = useTransform(scrollYProgress, [0.118, 0.158], [1, 0]);
  // The kicker + helper line step off early — the title dissolves alone.
  const introAux = useTransform(scrollYProgress, [0.012, 0.05], [1, 0]);
  // The continue pill fades in on entry and out across the outro
  const pillOpacity = useTransform(
    storyValue,
    [-0.02, 0.02, OUTRO_START - 0.04, OUTRO_START + 0.05],
    [1, 1, 1, 0],
  );

  // Reduced motion — a static stack of all beats, no scroll theatre
  if (reduced) {
    return (
      <section ref={sectionRef} className="agentic-static" aria-label="The agentic workflow">
        <div className="agentic-static-inner">
          <p className="agentic-static-kicker u-mono">✳ THE AGENTIC WORKFLOW</p>
          <h3 className="agentic-static-title">How I design, build and ship now</h3>
          <ol className="agentic-static-list">
            {BEATS.map((b) => (
              <li key={b.role}>
                <span className="agentic-static-icon">
                  <MetalIcon d={b.tools[0].d} color={b.tools[0].color} />
                </span>
                <span className="agentic-static-copy">
                  <b>{b.role}</b>
                  {b.line.replace(/~/g, "")}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="agentic-journey"
      aria-label="The agentic workflow — how I use my tools"
    >
      <div ref={stickyRef} className="agentic-sticky">
        {/* The stage entrance — the whole resting card (shadow, hairline,
            frame) arrives on the site-wide fade-up settle as the section
            enters the viewport: the card rises into place, then the runway
            takes over (open → tunnel → contract). One piece, one motion
            language. */}
        <RevealPiece className="agentic-stage" duration={1.05} delay={0.05}>
          {/* The resting-card shadow — a cheap box-shadow mirror of the
              frame's rest rect, fading with the openness. */}
          <div className="agentic-rest-shadow" aria-hidden />

          {/* The resting-card hairline — the white card's thin border,
              traced at the rest rect and fading as the frame opens. */}
          <div className="agentic-rest-ring" aria-hidden />

          {/* The frame — everything inside expands from (and contracts back
              into) the resting card: the card IS the actual view. At rest
              it reads as the white workflow card (the copy inside); as the
              runway scrolls it scales up to the full-bleed dark tunnel. */}
          <div ref={frameRef} className="agentic-frame">
            {/* The backdrop — the white card face (with its living gradient
                motion) crossfading into THE TUNNEL — the exact KaleidoTunnel
                shader corridor — as the frame opens. The resting image
                scales up and blends straight into the flight; the walls
                carry the live beat's tint (see TunnelTint). No washes, no
                veils — the tunnel is the full background. */}
            <div className="agentic-bg" aria-hidden>
              <div className="agentic-bg-rest" />
              <div className="agentic-bg-motion" />
              <div className="agentic-tunnel">
                <TunnelTint target={tunnelTint} />
              </div>
            </div>

          {/* Overlay — 3D chrome stage, counter, intro copy, beats, pill */}
          <div className="agentic-ui">
            {/* The 3D tool-logo stage — ONE canvas for the whole section, mounted
                before the beat layers so the story copy stacks above it. Sits over
                the tunnel bg, inside the shared .ag-icons frame. */}
            <div className="ag-icons" aria-hidden>
              <Icon3DStage
                beats={BEATS}
                active={active}
                progressRef={storyRef}
                beatStart={beatStart}
                beatEnd={beatEnd}
              />
            </div>

            <p className="agentic-counter u-mono" aria-live="off">
              {active >= 0
                ? `${String(active + 1).padStart(2, "0")} / ${String(BEATS.length).padStart(2, "0")}`
                : `00 / ${String(BEATS.length).padStart(2, "0")}`}
            </p>

            {BEATS.map((beat, i) => (
              <BeatLayer key={beat.role} progress={storyValue} beat={beat} index={i} />
            ))}

            <div className="agentic-pill-gate">
              <motion.p className="agentic-pill" style={{ opacity: pillOpacity }}>
                <span aria-hidden>↓</span> Continue to scroll <span aria-hidden>↓</span>
              </motion.p>
            </div>

            {/* The card's own copy — eyebrow + title + caption, centered
                inside the resting card. As the frame opens it holds the
                center, swells a touch, then dissolves upward into the
                story (scrubbed — the reverse plays on the way out). */}
            <div className="agentic-intro-side">
              <motion.div
                className="agentic-intro-side-in"
                style={{
                  opacity: introOpacity,
                  scale: introScale,
                }}
              >
                <motion.p
                  className="agentic-intro-side-kicker u-mono"
                  style={{ opacity: introAux }}
                >
                  {"\u2733\uFE0E THE AGENTIC WORKFLOW"}
                </motion.p>
                <h3 className="agentic-intro-side-title">
                  How I design, build &amp; ship now
                </h3>
                <motion.p
                  className="agentic-intro-side-line"
                  style={{ opacity: introAux }}
                >
                  This image is the workflow — keep scrolling and it opens into
                  the full loop.
                </motion.p>
              </motion.div>
            </div>

            {/* The closing caption — fades in over the tunnel's last state as
                the frame zooms back out; the contracted final card. */}
            <div className="agentic-closing" aria-hidden>
              <p className="agentic-closing-kicker u-mono">✳ THE AGENTIC WORKFLOW</p>
              <p className="agentic-closing-line">
                Agentic by default. Human by design.
              </p>
            </div>
          </div>
        </div>
        </RevealPiece>
      </div>
    </section>
  );
}
