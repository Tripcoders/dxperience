/**
 * TEMPO — the site's global motion metronome.
 *
 * Every reveal duration / delay / stagger across the paper system
 * (SplitWords, SplitLines, SplitChars, PaperText, Reveal, RevealPiece)
 * and AnimatedContent is scaled by this single number, so the whole
 * site's entrance choreography is tuned in ONE place and every element
 * animates in quick — snappy, never sluggish — while the relative
 * stagger fits (who leads, who follows) stay exactly as designed.
 *
 * 1.00 = the reference (codrops) timing. The site runs tighter.
 */

export const TEMPO = 0.7;

/** Scale a seconds value by the global tempo. Never returns < 0. */
export function beat(seconds: number): number {
  return Math.max(0, seconds * TEMPO);
}
