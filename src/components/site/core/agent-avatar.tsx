"use client";

/**
 * AgentAvatar — the shared chip that presents an agent (or the human)
 * everywhere on the site: workspace bubbles, IDE chat. A white rounded
 * square holding the agent's fuzzy critter portrait (rendered once
 * offscreen by ./critter-avatar — the same character that lives in the
 * hero pile and the footer playground), with a live status dot; the
 * human gets the real avatar photo instead.
 *
 * Styling lives in ./agent-kit.css (imported here so every consumer of
 * the avatar gets the kit for free).
 */

import { agentById, HUMAN, type AgentId } from "@/content/agents";
import { critterPortrait } from "./critter-avatar";
import "./agent-kit.css";

export function AgentAvatar({
  id,
  size = 40,
  live = false,
  done = false,
  className,
}: {
  id: AgentId | "human";
  /** Chip size in px (also set as --agent-av for derived internals). */
  size?: number;
  /** Live = the agent is working right now (pulsing dot). */
  live?: boolean;
  /** Done = the agent finished this task (solid dot, agent hue). */
  done?: boolean;
  className?: string;
}) {
  const human = id === "human";
  const spec = human ? null : agentById(id);
  const portrait = human ? null : critterPortrait(id);
  return (
    <span
      className={`agent-av${className ? ` ${className}` : ""}`}
      data-human={human ? "true" : undefined}
      style={
        {
          "--agent-av": `${size}px`,
          "--agent-hue": spec?.hue ?? "#0a0a0c",
          "--agent-dot-ring": "var(--color-dx-raised, #fff)",
        } as React.CSSProperties
      }
      aria-hidden
    >
      {human ? (
        <img src={HUMAN.avatar} alt="" draggable={false} />
      ) : portrait ? (
        <img src={portrait} alt="" draggable={false} />
      ) : (
        <span className="agent-av-fallback">{spec!.name.charAt(0)}</span>
      )}
      {/* the working border beam — a spinning conic highlight hugging the
          avatar's rim while the agent works (the "it's alive" tell) */}
      {live && (
        <span
          className="agent-av-beam"
          style={
            {
              "--agent-beam-a": spec?.hue ?? "#1a2ffb",
              "--agent-beam-b": spec?.glow ?? "#8832f7",
            } as React.CSSProperties
          }
          aria-hidden="true"
        />
      )}
      {(live || done) && (
        <span className="agent-dot" data-live={live ? "true" : undefined} />
      )}
    </span>
  );
}
