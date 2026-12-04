// claude-cosmetics 0.2.0 · tested on Claude Code 2.1.326 and 2.1.334 · added by npx claude-cosmetics add · source: kit/units.ts
/**
 * Pixel sizes for the desktop, measured in the Claude desktop app on Windows (CSS px, so screen
 * scaling does not change them). The engine gives a pane its size in cells and lines only; these
 * turn those into pixels for drawings. Each errs small, as a drawing wider than its slot is scaled
 * down, text and all. Measure again (a drawing with a ruler, compared in a screenshot) if drawings
 * come out scaled or short on another build or platform.
 */

// One `bodyColumns` cell across, measured from text drawn in a pane: ~7.5px.
export const CELL_CSS_PX = 7.4

// One body line down (`bodyRows`, a Box `height`): ~20px.
export const LINE_CSS_PX = 20

// Box spacing tokens: `xs` is ~8px across and ~7.5px down; a numeric 1 is ~9px across, ~12px down.
export const XS_CSS_PX = 8

export function paneWidthPx(bodyColumns: number): number {
  return Math.max(160, Math.floor(bodyColumns * CELL_CSS_PX))
}

// The pane's width less a Box's `paddingX="sm"` on both sides and its border, with a hair to spare.
export function innerWidthPx(paneWidth: number): number {
  return Math.max(120, paneWidth - 28)
}

// Drawn lines of `linePx` that fill `bodyRows` body lines.
export function linesFitting(bodyRows: number, linePx: number): number {
  return Math.max(1, Math.ceil((bodyRows * LINE_CSS_PX) / linePx))
}
