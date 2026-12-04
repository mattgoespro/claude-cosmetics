// claude-cosmetics 0.2.0 · tested on Claude Code 2.1.326 and 2.1.334 · added by npx claude-cosmetics add · source: kit/measure.ts
/**
 * Each ASCII glyph's top and bottom (32-126) in Segoe UI, in thousandths of an em above the
 * baseline (negative below), measured from the installed segoeui.ttf.
 */
const SEGOE_TOPS = [
  0, 701, 701, 701, 790, 711, 712, 701, 701, 701, 701, 521, 112, 311, 100, 701, 712, 716, 712, 712, 701, 701, 712, 701,
  712, 712, 511, 511, 538, 428, 538, 712, 710, 701, 701, 712, 701, 701, 701, 712, 701, 701, 701, 701, 701, 701, 701,
  712, 701, 712, 701, 712, 701, 701, 701, 701, 701, 701, 701, 701, 701, 701, 712, 0, 755, 512, 741, 512, 741, 512, 751,
  512, 741, 731, 731, 741, 741, 512, 512, 512, 512, 512, 509, 512, 648, 500, 500, 500, 500, 500, 500, 701, 765, 701,
  367,
] as const
const SEGOE_BOTTOMS = [
  0, -9, 0, 0, -103, -11, -12, 0, -160, -160, 0, 0, -129, 0, -11, -117, -13, 0, 0, -13, 0, -13, -13, 0, -12, -13, -11,
  -129, 0, 0, 0, -9, -92, 0, 0, -12, 0, 0, 0, -12, 0, 0, -12, 0, 0, 0, 0, -12, 0, -95, 0, -12, 0, -12, 0, 0, 0, 0, 0,
  -160, -118, -160, 0, -146, 0, -12, -12, -12, -12, -12, 0, -236, 0, 0, -236, 0, 0, 0, 0, -12, -230, -230, 0, -12, -11,
  -12, 0, 0, 0, -236, 0, -160, -236, -160, 0,
] as const

/**
 * Segoe UI's advance widths for ASCII 32-126, in thousandths of an em, measured from the installed
 * segoeui.ttf. Segoe UI is proportional, so a string is measured character by character.
 */
const SEGOE_WIDTHS = [
  274, 284, 392, 591, 539, 818, 800, 230, 302, 302, 417, 684, 217, 400, 217, 390, 539, 539, 539, 539, 539, 539, 539,
  539, 539, 539, 217, 217, 684, 684, 684, 448, 955, 645, 573, 619, 701, 506, 488, 686, 710, 266, 357, 580, 471, 898,
  748, 754, 560, 754, 598, 531, 524, 687, 621, 934, 590, 553, 570, 302, 379, 302, 684, 415, 268, 509, 588, 462, 589,
  523, 313, 589, 566, 242, 242, 497, 242, 861, 566, 586, 588, 589, 348, 424, 339, 566, 479, 723, 459, 484, 452, 302,
  239, 302, 684,
] as const
const SEGOE_ELLIPSIS = 733
const CAPITAL_TOP = 701

// For characters outside the table: wide enough to err toward cutting early, never overflowing.
const SEGOE_FALLBACK = 700

function asciiIndex(char: string): number | undefined {
  const code = char.charCodeAt(0)
  return code >= 32 && code <= 126 ? code - 32 : undefined
}

// A capital's middle stands in for anything unmeasured.
export function inkMiddleEm(content: string): number {
  let top = 0
  let bottom = 0
  for (const char of content) {
    const index = asciiIndex(char)
    top = Math.max(top, index === undefined ? CAPITAL_TOP : (SEGOE_TOPS[index] ?? CAPITAL_TOP))
    bottom = Math.min(bottom, index === undefined ? 0 : (SEGOE_BOTTOMS[index] ?? 0))
  }
  return top === 0 ? 0.35 : (top + bottom) / 2000
}

function segoeChar(char: string): number {
  const index = asciiIndex(char)
  return index === undefined ? SEGOE_FALLBACK : (SEGOE_WIDTHS[index] ?? SEGOE_FALLBACK)
}

export function segoeWidth(content: string, sizePx: number): number {
  let units = 0
  for (const char of content) {
    units += segoeChar(char)
  }
  return (units * sizePx) / 1000
}

// Cuts a Segoe UI string to fit its room, ending it with an ellipsis.
export function fitSegoe(content: string, { roomPx, sizePx }: { readonly roomPx: number; readonly sizePx: number }): string {
  if (segoeWidth(content, sizePx) <= roomPx) {
    return content
  }
  const room = roomPx - (SEGOE_ELLIPSIS * sizePx) / 1000
  let used = 0
  let out = ''
  for (const char of content) {
    used += (segoeChar(char) * sizePx) / 1000
    if (used > room) {
      break
    }
    out += char
  }
  return out === '' ? '' : `${out}…`
}

// Cuts a monospace string to fit its room; `advancePx` is the face's advance (0.6 × its size).
export function fitMono(content: string, { roomPx, advancePx }: { readonly roomPx: number; readonly advancePx: number }): string {
  const room = Math.floor(roomPx / advancePx)
  if (room <= 0) {
    return ''
  }
  return content.length <= room ? content : `${content.slice(0, Math.max(0, room - 1))}…`
}
