"use client";

/**
 * pageGate — the transition hold.
 *
 * The two-act curtain owns the page's big moments: while it covers (boot
 * or a route swap) nothing beneath it should be animating in — the reveal
 * choreography must WAIT for the panels to finish lifting, then play.
 * This tiny module is that handshake: the curtain closes the gate when it
 * starts covering and opens it once its uncover act completes; every
 * reveal trigger (the paper trigger, the hero entrance) holds its "on"
 * flip until the gate is open.
 *
 * Failsafes live with the consumers — the gate opening is idempotent and
 * listeners fire once per open, so a stuck-curtain timeout can force it
 * open without duplicating reveals.
 */

type Listener = () => void;

let open = false;
const listeners = new Set<Listener>();

export const pageGate = {
  isOpen: () => open,
  open: () => {
    if (open) return;
    open = true;
    for (const l of listeners) l();
  },
  close: () => {
    open = false;
  },
  subscribe: (l: Listener) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};
