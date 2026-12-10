"use client";

/**
 * DOM line splitting — the @lama/split equivalent. Words render inline,
 * get measured (offsetTop grouping), then re-wrap as masked line blocks
 * whose layout is pixel-identical to the unsplit text.
 *
 * A small phase machine drives re-splits: on width change (resize) or
 * font loads the hook flips back to the measure pass (word spans
 * re-attach), measures in a layout effect — pre-paint, so nothing ever
 * flickers — and swaps back to the masked lines. The previous lines stay
 * live during the swap so reveal state carries across re-splits.
 */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export interface SplitLine {
  /** Words of this rendered line. */
  words: string[];
  /** True when the line ends at a forced <br/>. */
  br: boolean;
}

/** Parse children into a flat word list, keeping <br/> markers. */
export function wordsOf(children: ReactNode): (string | "br")[] {
  const out: (string | "br")[] = [];

  const walk = (node: ReactNode) => {
    if (node === null || node === undefined || node === false || node === true)
      return;

    if (typeof node === "string" || typeof node === "number") {
      for (const word of String(node).split(/\s+/)) {
        if (word) out.push(word);
      }
      return;
    }

    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }

    if (
      typeof node === "object" &&
      "type" in node &&
      (node as { type?: unknown }).type === "br"
    ) {
      out.push("br");
      return;
    }

    if (
      typeof node === "object" &&
      "props" in node &&
      (node as { props?: { children?: ReactNode } }).props?.children
    ) {
      walk((node as { props: { children: ReactNode } }).props.children);
    }
  };

  walk(children);
  return out;
}

/**
 * Groups the measured word elements into lines. Words whose offsetTop
 * differs from the running line top start a new line; <br/> forces one.
 */
function linesFromWords(
  els: (HTMLElement | null)[],
  words: (string | "br")[],
): SplitLine[] {
  const lines: SplitLine[] = [];
  let current: SplitLine = { words: [], br: false };
  let top = -Infinity;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];

    if (word === "br") {
      current.br = true;
      lines.push(current);
      current = { words: [], br: false };
      top = -Infinity;
      continue;
    }

    const el = els[i];
    if (!el) continue;

    const at = el.offsetTop;
    if (Math.abs(at - top) > 2 && current.words.length) {
      lines.push(current);
      current = { words: [], br: false };
    }

    top = at;
    current.words.push(word);
  }

  if (current.words.length || current.br) lines.push(current);

  return lines;
}

/**
 * useLineSplit — renders measure-pass children, then reports the grouped
 * lines. Re-splits (width changes, font loads) run the same pre-paint
 * measure cycle; `lines` keeps its previous value through the swap so
 * consumers never see an empty flash.
 */
export function useLineSplit(children: ReactNode) {
  // Words computed once — the split copy is static.
  const [words] = useState<(string | "br")[]>(() => wordsOf(children));

  const [lines, setLines] = useState<SplitLine[]>([]);
  const [measuring, setMeasuring] = useState(true);

  const spansRef = useRef<(HTMLElement | null)[]>([]);
  const containerRef = useRef<HTMLElement | null>(null);
  const widthRef = useRef(-1);

  const setSpan = useCallback((i: number) => {
    return (el: HTMLElement | null) => {
      spansRef.current[i] = el;
    };
  }, []);

  // Measure whenever we're in the measuring phase (pre-paint).
  useLayoutEffect(() => {
    if (!measuring) return;

    const spans = spansRef.current.slice(0, words.length);

    if (!spans.some(Boolean)) return;

    setLines(linesFromWords(spans, words));
    setMeasuring(false);
  });

  // Re-split triggers: container width change + font loads.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const requestMeasure = () => setMeasuring(true);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            const w = el.clientWidth;

            if (widthRef.current < 0) {
              widthRef.current = w;
              return;
            }

            if (w !== widthRef.current) {
              widthRef.current = w;
              requestMeasure();
            }
          })
        : null;

    ro?.observe(el);

    const fonts = document.fonts;
    fonts?.addEventListener("loadingdone", requestMeasure);

    return () => {
      ro?.disconnect();
      fonts?.removeEventListener("loadingdone", requestMeasure);
    };
  }, []);

  return { words, lines, measuring, setSpan, containerRef };
}
