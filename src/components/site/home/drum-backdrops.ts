"use client";

/**
 * ARC MEDIA — the ArcGallery's panels: the things I ship, each shown as a
 * LIVE PREVIEW (a muted, looping video of the work in motion) pulled from
 * the UploadThing CDN (see upload/selected-rows.json for the source rows).
 *
 * 01 Web design           — marketing sites and web experiences.
 * 02 Desktop apps         — native-feel desktop software.
 * 03 Interaction design   — motion and micro-interaction work.
 * 04 UI/UX design         — end-to-end product interface design.
 * 05 Gamified experiences — play mechanics wired into products.
 * 06 Mobile apps          — thumb-first mobile applications.
 * 07 Agentic apps         — AI-agent-powered software.
 *
 * Every panel is the same size (the gallery draws them on a uniform 4:3
 * frame and letterboxes each clip inside it, so the whole frame of every
 * video stays visible), the name sits above and the hook under it, and
 * the clip plays as the visitor scrolls past — the preview IS the work.
 */

import type { ArcItem } from "@/components/ui/arc-gallery";

/** The UploadThing CDN bucket every preview below lives in. */
const CDN = "https://3z7nnpg53n.ufs.sh/f";

export const ARC_ITEMS: ArcItem[] = [
  {
    title: "Web design",
    caption: "Sites that feel like products — fast, alive, unmistakably yours.",
    image: `${CDN}/ER6RHxVgKvwzIQYVVUekKGQ5ycJUutPdxVOL3a8iw7b9nzNW`,
  },
  {
    title: "Desktop apps",
    caption: "Native-grade desktop software, built and shipped end to end.",
    video: `${CDN}/ER6RHxVgKvwzF2UwcgJG8xmIbfJg2eE4CsMkV9vZ51NaycdQ`,
  },
  {
    title: "Interaction design",
    caption: "Motion with meaning — every transition earns its frame.",
    video: `${CDN}/ER6RHxVgKvwzWsCqeHNymqQOg6oKpMFrthlPnez3Z7LiBb4a`,
    /* The clip's frame is near the card's own shape — it fills its panel
     * edge to edge instead of letterboxing on the card tone. */
    fit: "cover",
  },
  {
    title: "UI/UX design",
    caption: "Interfaces people don't need a manual for.",
    video: `${CDN}/ER6RHxVgKvwzcOzjflaE87csjv6lbPQBtYuzVi125nxZf3qS`,
  },
  {
    title: "Gamified experiences",
    caption: "Play mechanics wired into real product outcomes.",
    video: `${CDN}/ER6RHxVgKvwzASiqq2MpOd27XRiWMsVT5eKb0zgI1EConQwN`,
  },
  {
    title: "Mobile apps",
    caption: "Thumb-first apps that feel native on every device.",
    video: `${CDN}/ER6RHxVgKvwz2tkZYPFbLntziVrd1UNYaXW2CO5fvDj78hZR`,
    /* Near-card-shaped clip — cover it, no letterbox bars. */
    fit: "cover",
  },
  {
    title: "Agentic apps",
    caption: "AI crews that plan, build and ship alongside you.",
    video: `${CDN}/ER6RHxVgKvwzr3DmsHyoq53gN7hSOBFLKI8P1i4tGUJDQfsb`,
  },
];

/** Kept for the retired DisciplineDrum — the same panels. */
export const DRUM_ITEMS: {
  src: string;
  alt: string;
  title: string;
  caption?: string;
}[] = ARC_ITEMS.map((a) => ({
  src: a.image,
  alt: a.title,
  title: a.title,
  caption: a.caption,
}));
