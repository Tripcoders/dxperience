"use client";

import type { ReactNode } from "react";
import { Magnetic } from "./magnetic";
import { Link } from "./router";

type Variant = "primary" | "outline" | "ghost";

interface DXButtonProps {
  children: ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  variant?: Variant;
  className?: string;
  magnetic?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  ariaLabel?: string;
  /** Extra icon inside the text label (before it). */
  icon?: ReactNode;
}

/**
 * THE site button — the .cta pill standard: uppercase 16.8px, the white
 * pill whose small black dot floods blue on hover while the label slides
 * over and the arrow darts in (the reference's liquid signature). Every
 * action button on the site is this component (or the same anatomy
 * hand-rolled where a <form> submit is needed) so the interaction reads
 * as one system.
 */
export function DXButton({
  children,
  to,
  href,
  onClick,
  variant = "primary",
  className = "",
  magnetic = true,
  disabled,
  type = "button",
  ariaLabel,
  icon,
}: DXButtonProps) {
  const base = `cta ${variant === "outline" ? "cta--outline" : variant === "ghost" ? "cta--ghost" : ""} ${
    disabled ? "is-disabled" : ""
  } ${className}`.trim();

  const inner = (
    <>
      <span className="cta-dot" aria-hidden />
      <span className="cta-text">
        {icon}
        {children}
      </span>
      <span className="cta-arrow" aria-hidden>
        {/* placeholder: arrow shape */}
        <div
          style={{
            width: 16,
            height: 16,
            border: `1.8px solid transparent`,
            borderTopColor: "currentColor",
            borderRightColor: "currentColor",
            transform: "rotate(45deg)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        />
      </span>
    </>
  );

  const el = to ? (
    <Link to={to} className={base} ariaLabel={ariaLabel}>
      {inner}
    </Link>
  ) : href ? (
    <a
      href={href}
      className={base}
      aria-label={ariaLabel}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noreferrer" : undefined}
    >
      {inner}
    </a>
  ) : (
    <button type={type} onClick={onClick} className={base} disabled={disabled} aria-label={ariaLabel}>
      {inner}
    </button>
  );

  if (!magnetic || disabled) return el;
  return <Magnetic className="inline-flex">{el}</Magnetic>;
}
