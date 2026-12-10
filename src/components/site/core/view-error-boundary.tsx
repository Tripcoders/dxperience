"use client";

import { Component, Fragment, type ReactNode } from "react";

/**
 * ViewErrorBoundary — the page-load safety net.
 *
 * Wraps the routed view inside the Shell. If a view ever throws during
 * render (a data edge case, a transient dev hiccup, a failed module),
 * the boundary keeps the site's chrome (nav, footer, background) alive
 * and retries the view ONCE by remounting it fresh — transient failures
 * clear on the second attempt. If it throws again it falls back to a
 * quiet recovery panel with a reload action, so the page NEVER
 * white-screens and the visitor is never stranded.
 *
 * The boundary itself remounts on every route change (it lives inside
 * the keyed <main>), so each route starts with a clean slate.
 */

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
  /** Remount nonce — bumping it remounts the children. */
  nonce: number;
  /** How many times the current view has thrown. */
  attempts: number;
}

export class ViewErrorBoundary extends Component<Props, State> {
  state: State = { error: null, nonce: 0, attempts: 0 };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  componentDidCatch() {
    // First failure → clear the error and bump the nonce; the next
    // render remounts the view fresh (one automatic retry). A second
    // failure leaves the error in place so render() shows the fallback.
    if (this.state.attempts < 1) {
      this.setState((s) => ({ error: null, nonce: s.nonce + 1, attempts: s.attempts + 1 }));
    }
  }

  render() {
    const { error, nonce, attempts } = this.state;

    if (error && attempts >= 1) {
      return (
        <div className="dx-pad flex min-h-[70vh] flex-col items-start justify-center gap-6">
          <p className="dx-label text-dx-accent">Recovery</p>
          <h1 className="dx-display max-w-2xl text-4xl font-normal leading-[1.05] tracking-[-0.02em] md:text-5xl">
            This page hit a snag.
          </h1>
          <p className="max-w-md text-base leading-relaxed text-dx-mute">
            The rest of the site is fine — reloading almost always clears
            it. Or head back home and keep exploring.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" className="cta" onClick={() => window.location.reload()}>
              <span className="cta-dot" aria-hidden />
              <span className="cta-text">Reload page</span>
            </button>
            <a className="cta cta--outline" href="#/">
              <span className="cta-dot" aria-hidden />
              <span className="cta-text">Back home</span>
            </a>
          </div>
        </div>
      );
    }

    // The nonce key remounts the whole view on retry.
    return (
      <Fragment key={nonce}>{this.props.children}</Fragment>
    );
  }
}
