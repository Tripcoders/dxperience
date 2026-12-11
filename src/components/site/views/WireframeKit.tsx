"use client";

import type { ReactNode, CSSProperties } from "react";
import { WireBlockKind, WireDevice } from "@/content/projects";

const WIREFRAME_COLORS = {
  bg: "#ffffff",
  surface: "#f3f4f6",
  border: "#d1d5db",
  borderStrong: "#9ca3af",
  text: "#111827",
  textMute: "#6b7280",
  textPlaceholder: "#9ca3af",
  accent: "#2563eb",
  accentHover: "#1d4ed8",
  accentBg: "#dbeafe",
  shadow: "rgba(0, 0, 0, 0.08)",
  shadowStrong: "rgba(0, 0, 0, 0.12)",
  dashed: "#9ca3af",
  disabled: "#e5e7eb",
  success: "#16a34a",
  warning: "#d97706",
  destructive: "#dc2626",
} as const;

const SPACING = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  xxl: 40,
} as const;

const RADIUS = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
} as const;

const TYPE = {
  sans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  mono: '"SF Mono", ui-monospace, "Menlo", monospace',
} as const;

interface WireBlockProps {
  kind: WireBlockKind;
  label?: string;
  style?: CSSProperties;
  className?: string;
}

function WireBlock({ kind, label, style, className = "" }: WireBlockProps) {
  const baseStyle: CSSProperties = {
    fontFamily: TYPE.sans,
    color: WIREFRAME_COLORS.textPlaceholder,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    marginTop: 8,
    ...style,
  };

  const labelStyle: CSSProperties = {
    fontFamily: TYPE.sans,
    color: WIREFRAME_COLORS.textMute,
    fontSize: 11,
    fontWeight: 500,
    letterSpacing: "0.02em",
    textTransform: "none",
    marginTop: 6,
  };

  const containerStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
  };

  switch (kind) {
    case "status": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: `${SPACING.sm}px ${SPACING.md}px`,
              background: WIREFRAME_COLORS.surface,
              border: `1px solid ${WIREFRAME_COLORS.border}`,
              borderRadius: RADIUS.md,
            }}
            aria-hidden
          >
            <div style={{ display: "flex", alignItems: "center", gap: SPACING.xs }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: RADIUS.full,
                  background: WIREFRAME_COLORS.accent,
                  boxShadow: `0 0 0 2px ${WIREFRAME_COLORS.accentBg}`,
                }}
              />
              <div style={{ display: "flex", gap: 3 }}>
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: RADIUS.full,
                    background: WIREFRAME_COLORS.textMute,
                    opacity: 0.5,
                  }}
                />
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: RADIUS.full,
                    background: WIREFRAME_COLORS.textMute,
                    opacity: 0.5,
                  }}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: RADIUS.full,
                  border: `1px solid ${WIREFRAME_COLORS.border}`,
                  background: "transparent",
                }}
              />
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: RADIUS.full,
                  border: `1px solid ${WIREFRAME_COLORS.border}`,
                  background: "transparent",
                }}
              />
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: RADIUS.full,
                  border: `1px solid ${WIREFRAME_COLORS.border}`,
                  background: "transparent",
                }}
              />
            </div>
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "title": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              height: 28,
              width: "60%",
              minWidth: 120,
              background: WIREFRAME_COLORS.text,
              borderRadius: RADIUS.sm,
              opacity: 0.12,
            }}
            aria-hidden
          />
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "search": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: SPACING.sm,
              height: 44,
              padding: `0 ${SPACING.md}px`,
              background: WIREFRAME_COLORS.surface,
              border: `1px solid ${WIREFRAME_COLORS.border}`,
              borderRadius: RADIUS.full,
            }}
            aria-hidden
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              style={{ color: WIREFRAME_COLORS.textPlaceholder, flexShrink: 0 }}
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <div
              style={{
                flex: 1,
                height: 16,
                background: WIREFRAME_COLORS.text,
                borderRadius: RADIUS.sm,
                opacity: 0.1,
              }}
            />
            <div
              style={{
                height: 24,
                width: 24,
                borderRadius: RADIUS.full,
                background: WIREFRAME_COLORS.accentBg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ color: WIREFRAME_COLORS.accent }}
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </div>
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "segment": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              gap: 2,
              background: WIREFRAME_COLORS.surface,
              border: `1px solid ${WIREFRAME_COLORS.border}`,
              borderRadius: RADIUS.md,
              padding: 2,
            }}
            aria-hidden
          >
            <div
              style={{
                flex: "1.2",
                height: 36,
                background: WIREFRAME_COLORS.accent,
                borderRadius: RADIUS.sm,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: 13,
                fontWeight: 600,
                fontFamily: "var(--font-tech)",
              }}
            >
              {label || "Active"}
            </div>
            <div
              style={{
                flex: 1,
                height: 36,
                background: "transparent",
                borderRadius: RADIUS.sm,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: WIREFRAME_COLORS.textPlaceholder,
                fontSize: 13,
                fontWeight: 500,
                fontFamily: "var(--font-tech)",
              }}
            >
              Option
            </div>
            <div
              style={{
                flex: 1,
                height: 36,
                background: "transparent",
                borderRadius: RADIUS.sm,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: WIREFRAME_COLORS.textPlaceholder,
                fontSize: 13,
                fontWeight: 500,
                fontFamily: "var(--font-tech)",
              }}
            >
              Option
            </div>
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "card": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: SPACING.sm,
              padding: SPACING.md,
              height: 120,
              background: WIREFRAME_COLORS.bg,
              border: `1px solid ${WIREFRAME_COLORS.border}`,
              borderRadius: RADIUS.lg,
              boxShadow: `0 1px 3px ${WIREFRAME_COLORS.shadow}, 0 1px 2px ${WIREFRAME_COLORS.shadowStrong}`,
            }}
            aria-hidden
          >
            <div
              style={{
                height: 20,
                width: "45%",
                background: WIREFRAME_COLORS.text,
                borderRadius: RADIUS.sm,
                opacity: 0.12,
              }}
            />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div
                style={{
                  height: 32,
                  width: 32,
                  borderRadius: RADIUS.md,
                  background: WIREFRAME_COLORS.text,
                  opacity: 0.1,
                }}
              />
              <div
                style={{
                  display: "flex",
                  gap: 4,
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: RADIUS.full,
                    background: WIREFRAME_COLORS.accent,
                  }}
                />
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: RADIUS.full,
                    background: WIREFRAME_COLORS.textMute,
                    opacity: 0.3,
                  }}
                />
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: RADIUS.full,
                    background: WIREFRAME_COLORS.textMute,
                    opacity: 0.3,
                  }}
                />
              </div>
            </div>
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "hero": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: SPACING.sm,
              height: 80,
              background: WIREFRAME_COLORS.surface,
              border: `1px dashed ${WIREFRAME_COLORS.dashed}`,
              borderRadius: RADIUS.lg,
              padding: SPACING.lg,
              textAlign: "center",
            }}
          >
            {label ? (
              <span
                style={{
                  ...baseStyle,
                  color: WIREFRAME_COLORS.textMute,
                  textTransform: "none",
                  fontSize: 13,
                  fontWeight: 400,
                }}
              >
                {label}
              </span>
            ) : (
              <>
                <div
                  style={{
                    height: 24,
                    width: "50%",
                    minWidth: 100,
                    background: WIREFRAME_COLORS.text,
                    borderRadius: RADIUS.sm,
                    opacity: 0.12,
                  }}
                />
                <div
                  style={{
                    height: 16,
                    width: "70%",
                    background: WIREFRAME_COLORS.text,
                    borderRadius: RADIUS.sm,
                    opacity: 0.08,
                  }}
                />
              </>
            )}
          </div>
          {label && !label && <div style={baseStyle}>{label}</div>}
        </div>
      );
    }

    case "rows": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: SPACING.xs,
            }}
            aria-hidden
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: SPACING.sm,
                  height: 48,
                  padding: `0 ${SPACING.md}px`,
                  background: WIREFRAME_COLORS.bg,
                  border: `1px solid ${WIREFRAME_COLORS.border}`,
                  borderRadius: RADIUS.md,
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: RADIUS.full,
                    background: WIREFRAME_COLORS.accent,
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    flex: 1,
                    height: 18,
                    background: WIREFRAME_COLORS.text,
                    borderRadius: RADIUS.sm,
                    opacity: 0.12,
                  }}
                />
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: RADIUS.full,
                    border: `1.5px solid ${WIREFRAME_COLORS.border}`,
                    background: "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: WIREFRAME_COLORS.textPlaceholder,
                    flexShrink: 0,
                  }}
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "list": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: SPACING.xs,
            }}
            aria-hidden
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: SPACING.md,
                  height: 56,
                  padding: `0 ${SPACING.md}px`,
                  background: WIREFRAME_COLORS.bg,
                  border: `1px solid ${WIREFRAME_COLORS.border}`,
                  borderRadius: RADIUS.md,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: RADIUS.full,
                    background: WIREFRAME_COLORS.surface,
                    border: `1px solid ${WIREFRAME_COLORS.border}`,
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                  <div
                    style={{
                      height: 18,
                      width: "65%",
                      minWidth: 80,
                      background: WIREFRAME_COLORS.text,
                      borderRadius: RADIUS.sm,
                      opacity: 0.12,
                    }}
                  />
                  <div
                    style={{
                      height: 14,
                      width: "45%",
                      background: WIREFRAME_COLORS.text,
                      borderRadius: RADIUS.sm,
                      opacity: 0.06,
                    }}
                  />
                </div>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: RADIUS.full,
                    border: `1.5px solid ${WIREFRAME_COLORS.border}`,
                    background: "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: WIREFRAME_COLORS.textPlaceholder,
                    flexShrink: 0,
                  }}
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "input": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              height: 44,
              padding: `0 ${SPACING.md}px`,
              background: WIREFRAME_COLORS.bg,
              border: `1px solid ${WIREFRAME_COLORS.border}`,
              borderRadius: RADIUS.md,
              transition: "border-color 0.15s, box-shadow 0.15s",
            }}
            aria-hidden
          >
            <div
              style={{
                flex: 1,
                height: 18,
                background: WIREFRAME_COLORS.text,
                borderRadius: RADIUS.sm,
                opacity: 0.12,
              }}
            />
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "textarea": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              height: 80,
              padding: `${SPACING.sm}px ${SPACING.md}px`,
              background: WIREFRAME_COLORS.bg,
              border: `1px solid ${WIREFRAME_COLORS.border}`,
              borderRadius: RADIUS.md,
            }}
            aria-hidden
          >
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <div
                style={{
                  height: 18,
                  width: "80%",
                  background: WIREFRAME_COLORS.text,
                  borderRadius: RADIUS.sm,
                  opacity: 0.12,
                }}
              />
              <div
                style={{
                  height: 18,
                  width: "60%",
                  background: WIREFRAME_COLORS.text,
                  borderRadius: RADIUS.sm,
                  opacity: 0.06,
                }}
              />
              <div
                style={{
                  height: 18,
                  width: "40%",
                  background: WIREFRAME_COLORS.text,
                  borderRadius: RADIUS.sm,
                  opacity: 0.04,
                }}
              />
            </div>
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "cta": {
      return (
        <div className={className} style={containerStyle}>
          <button
            type="button"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: SPACING.sm,
              height: 52,
              padding: `0 ${SPACING.xl}px`,
              background: WIREFRAME_COLORS.accent,
              color: "white",
              border: "none",
              borderRadius: RADIUS.full,
              fontFamily: TYPE.sans,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              cursor: "pointer",
              boxShadow: `0 4px 12px ${WIREFRAME_COLORS.shadowStrong}`,
              transition: "background-color 0.15s, box-shadow 0.15s, transform 0.1s",
            }}
            aria-hidden
          >
            {label ? (
              <span>{label}</span>
            ) : (
              <>
                <span>Primary Action</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "tabbar": {
      const tabs = [
        { label: "Home", active: true },
        { label: "Search", active: false },
        { label: "Feed", active: false },
        { label: "Profile", active: false },
        { label: "More", active: false },
      ];
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
              paddingTop: SPACING.xs,
              borderTop: `1px solid ${WIREFRAME_COLORS.border}`,
              background: WIREFRAME_COLORS.bg,
            }}
            aria-hidden
          >
            {tabs.map((tab, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 3,
                  padding: `${SPACING.xs}px ${SPACING.sm}px`,
                  color: tab.active ? WIREFRAME_COLORS.accent : WIREFRAME_COLORS.textPlaceholder,
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: RADIUS.full,
                    background: tab.active ? WIREFRAME_COLORS.accent : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: tab.active ? "white" : WIREFRAME_COLORS.textPlaceholder,
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    {i === 0 && <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />}
                    {i === 1 && (
                      <>
                        <circle cx="11" cy="11" r="8" />
                        <path d="M21 21l-4.35-4.35" />
                      </>
                    )}
                    {i === 2 && <path d="M17 18a5 5 0 0 0-10 0M12 2v7M12 17v5" />}
                    {i === 3 && (
                      <>
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </>
                    )}
                    {i === 4 && (
                      <>
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4M12 8h.01" />
                      </>
                    )}
                  </svg>
                </div>
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: tab.active ? 600 : 400,
                    fontFamily: "var(--font-tech)",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  {tab.label}
                </span>
              </div>
            ))}
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "bubbles": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: SPACING.sm,
            }}
            aria-hidden
          >
            <div
              style={{
                display: "flex",
                gap: SPACING.sm,
              }}
            >
              <div
                style={{
                  flex: 1,
                  maxWidth: "65%",
                  height: 36,
                  background: WIREFRAME_COLORS.accentBg,
                  border: `1px solid ${WIREFRAME_COLORS.accent}`,
                  borderRadius: RADIUS.xl,
                  borderBottomLeftRadius: RADIUS.sm,
                  display: "flex",
                  alignItems: "center",
                  padding: `0 ${SPACING.md}px`,
                }}
              >
                <div
                  style={{
                    height: 16,
                    width: "70%",
                    background: WIREFRAME_COLORS.accent,
                    borderRadius: RADIUS.sm,
                    opacity: 0.2,
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: SPACING.sm,
              }}
            >
              <div
                style={{
                  flex: 1,
                  maxWidth: "55%",
                  height: 36,
                  background: WIREFRAME_COLORS.accent,
                  borderRadius: RADIUS.xl,
                  borderBottomRightRadius: RADIUS.sm,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  padding: `0 ${SPACING.md}px`,
                }}
              >
                <div
                  style={{
                    height: 16,
                    width: "65%",
                    background: "white",
                    borderRadius: RADIUS.sm,
                    opacity: 0.3,
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 3,
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: RADIUS.full,
                    background: WIREFRAME_COLORS.textPlaceholder,
                    opacity: i === 1 ? 0.6 : 0.25,
                  }}
                />
              ))}
            </div>
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "empty": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: SPACING.md,
              padding: SPACING.xl,
              textAlign: "center",
            }}
            aria-hidden
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: RADIUS.full,
                border: `2px dashed ${WIREFRAME_COLORS.dashed}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: WIREFRAME_COLORS.textPlaceholder,
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <path d="M12 8v8M8 12h8" />
              </svg>
            </div>
            <div
              style={{
                height: 18,
                width: "55%",
                background: WIREFRAME_COLORS.text,
                borderRadius: RADIUS.sm,
                opacity: 0.12,
              }}
            />
            <div
              style={{
                height: 18,
                width: "35%",
                background: WIREFRAME_COLORS.text,
                borderRadius: RADIUS.sm,
                opacity: 0.06,
              }}
            />
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "balance": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: SPACING.md,
            }}
            aria-hidden
          >
            <div
              style={{
                width: 28,
                height: 10,
                borderRadius: RADIUS.sm,
                background: WIREFRAME_COLORS.text,
                opacity: 0.12,
              }}
            />
            <div
              style={{
                flex: 1,
                maxWidth: 180,
                height: 36,
                borderRadius: RADIUS.md,
                background: WIREFRAME_COLORS.surface,
                border: `1px solid ${WIREFRAME_COLORS.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  height: 20,
                  width: "70%",
                  background: WIREFRAME_COLORS.accent,
                  borderRadius: RADIUS.sm,
                }}
              />
            </div>
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    case "avatar-row": {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: SPACING.md,
            }}
            aria-hidden
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: RADIUS.full,
                background: WIREFRAME_COLORS.surface,
                border: `1px solid ${WIREFRAME_COLORS.border}`,
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
              <div
                style={{
                  height: 18,
                  width: "55%",
                  background: WIREFRAME_COLORS.text,
                  borderRadius: RADIUS.sm,
                  opacity: 0.12,
                }}
              />
              <div
                style={{
                  height: 14,
                  width: "35%",
                  background: WIREFRAME_COLORS.text,
                  borderRadius: RADIUS.sm,
                  opacity: 0.06,
                }}
              />
            </div>
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }

    default: {
      return (
        <div className={className} style={containerStyle}>
          <div
            style={{
              height: 40,
              background: WIREFRAME_COLORS.surface,
              border: `1px dashed ${WIREFRAME_COLORS.dashed}`,
              borderRadius: RADIUS.md,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: WIREFRAME_COLORS.textPlaceholder,
              fontSize: 11,
              fontFamily: "var(--font-tech)",
            }}
            aria-hidden
          >
            {kind}
          </div>
          {label && <div style={labelStyle}>{label}</div>}
        </div>
      );
    }
  }
}

interface DeviceShellProps {
  device: WireDevice;
  children: ReactNode;
  className?: string;
}

function DeviceShell({ device, children, className = "" }: DeviceShellProps) {
  const shellStyles: Record<WireDevice, CSSProperties> = {
    mobile: {
      width: "100%",
      maxWidth: 375,
      margin: "0 auto",
      background: WIREFRAME_COLORS.bg,
      border: `1px solid ${WIREFRAME_COLORS.border}`,
      borderRadius: 36,
      boxShadow: `0 8px 32px ${WIREFRAME_COLORS.shadowStrong}`,
      overflow: "hidden",
    },
    tablet: {
      width: "100%",
      maxWidth: 768,
      margin: "0 auto",
      background: WIREFRAME_COLORS.bg,
      border: `1px solid ${WIREFRAME_COLORS.border}`,
      borderRadius: 24,
      boxShadow: `0 8px 32px ${WIREFRAME_COLORS.shadowStrong}`,
      overflow: "hidden",
    },
    desktop: {
      width: "100%",
      maxWidth: "100%",
      background: WIREFRAME_COLORS.bg,
      border: `1px solid ${WIREFRAME_COLORS.border}`,
      borderRadius: RADIUS.lg,
      boxShadow: `0 4px 24px ${WIREFRAME_COLORS.shadow}`,
      overflow: "hidden",
    },
  };

  const chromeStyles: Record<WireDevice, React.ReactNode> = {
    mobile: (
      <>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: `${SPACING.sm}px ${SPACING.lg}px`,
            background: WIREFRAME_COLORS.surface,
            borderBottom: `1px solid ${WIREFRAME_COLORS.border}`,
            fontSize: 11,
            fontFamily: TYPE.sans,
            color: WIREFRAME_COLORS.textMute,
            fontWeight: 600,
          }}
          aria-hidden
        >
          <span>9:41</span>
          <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
            <div style={{ width: 4, height: 10, borderRadius: 2, background: WIREFRAME_COLORS.textMute, opacity: 0.6 }} />
            <div style={{ width: 4, height: 12, borderRadius: 2, background: WIREFRAME_COLORS.textMute }} />
            <div style={{ width: 4, height: 8, borderRadius: 2, background: WIREFRAME_COLORS.textMute, opacity: 0.5 }} />
          </div>
          <div style={{ width: 32, height: 10, borderRadius: 5, background: WIREFRAME_COLORS.borderStrong, display: "flex", alignItems: "center", justifyContent: "center", color: WIREFRAME_COLORS.textPlaceholder, fontSize: 9, fontWeight: 700 }}>
            100%
          </div>
        </div>
        <div style={{ padding: `${SPACING.lg}px` }}>{children}</div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: `${SPACING.sm}px ${SPACING.lg}px`,
            background: WIREFRAME_COLORS.surface,
            borderTop: `1px solid ${WIREFRAME_COLORS.border}`,
          }}
          aria-hidden
        >
          <div
            style={{
              width: 120,
              height: 6,
              borderRadius: RADIUS.full,
              background: WIREFRAME_COLORS.border,
            }}
          />
        </div>
      </>
    ),
    tablet: (
      <>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: SPACING.md,
            padding: `${SPACING.sm}px ${SPACING.lg}px`,
            background: WIREFRAME_COLORS.surface,
            borderBottom: `1px solid ${WIREFRAME_COLORS.border}`,
            fontFamily: TYPE.sans,
            fontSize: 11,
            fontWeight: 600,
            color: WIREFRAME_COLORS.textMute,
          }}
          aria-hidden
        >
          <div style={{ width: 6, height: 6, borderRadius: RADIUS.full, background: WIREFRAME_COLORS.textMute }} />
          <div style={{ width: 48, height: 4, borderRadius: RADIUS.full, background: WIREFRAME_COLORS.border }} />
        </div>
        <div style={{ padding: `${SPACING.xl}px` }}>{children}</div>
      </>
    ),
    desktop: (
      <>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: SPACING.md,
            padding: `${SPACING.sm}px ${SPACING.md}px`,
            background: WIREFRAME_COLORS.surface,
            borderBottom: `1px solid ${WIREFRAME_COLORS.border}`,
          }}
          aria-hidden
        >
          <div style={{ display: "flex", gap: 6 }}>
            <div style={{ width: 12, height: 12, borderRadius: RADIUS.full, background: "#ff5f57" }} />
            <div style={{ width: 12, height: 12, borderRadius: RADIUS.full, background: "#ffbd2e" }} />
            <div style={{ width: 12, height: 12, borderRadius: RADIUS.full, background: "#28ca42" }} />
          </div>
          <div
            style={{
              flex: 1,
              height: 32,
              maxWidth: 520,
              background: WIREFRAME_COLORS.bg,
              border: `1px solid ${WIREFRAME_COLORS.border}`,
              borderRadius: RADIUS.full,
              display: "flex",
              alignItems: "center",
              padding: `0 ${SPACING.md}px`,
              fontFamily: TYPE.sans,
              fontSize: 11,
              fontWeight: 500,
              color: WIREFRAME_COLORS.textPlaceholder,
            }}
          >
            https://
            <span style={{ opacity: 0.5, marginLeft: 6 }}>example.com</span>
          </div>
        </div>
        <div style={{ padding: `${SPACING.xl}px` }}>{children}</div>
      </>
    ),
  };

  return (
    <div style={shellStyles[device]} className={className}>
      {chromeStyles[device]}
    </div>
  );
}

interface DeviceChipProps {
  device: WireDevice;
}

function DeviceChip({ device }: DeviceChipProps) {
  const labels: Record<WireDevice, string> = {
    mobile: "Mobile",
    tablet: "Tablet",
    desktop: "Desktop",
  };
  const icons: Record<WireDevice, React.ReactNode> = {
    mobile: (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="5" y="2" width="14" height="20" rx="3" ry="3" />
        <circle cx="12" cy="20" r="1" />
      </svg>
    ),
    tablet: (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
      </svg>
    ),
    desktop: (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="4" width="18" height="14" rx="1" ry="1" />
        <rect x="9" y="18" width="6" height="3" rx="1" ry="1" />
      </svg>
    ),
  };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: `${SPACING.xs}px ${SPACING.sm}px`,
        background: WIREFRAME_COLORS.surface,
        border: `1px solid ${WIREFRAME_COLORS.border}`,
        borderRadius: RADIUS.full,
        fontFamily: TYPE.sans,
        fontSize: 11,
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        color: WIREFRAME_COLORS.textMute,
      }}
    >
      {icons[device]}
      <span>{labels[device]}</span>
    </span>
  );
}

export { WireBlock, DeviceShell, DeviceChip };
export type { WireBlockProps, DeviceShellProps, DeviceChipProps };