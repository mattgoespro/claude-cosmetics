import { segoeWidth } from 'kit/measure'
import { type Drawing, svgOf, text, UI_FACE } from 'kit/svg'

export type Tone = 'primary' | 'outline' | 'ghost' | 'destructive'

const HEIGHT_PX = 32
const FONT_PX = 13

// A rounded button picture. `isLit` is its hover twin: drawnButton swaps it in under the pointer.
export function buttonArt({ label, tone, isLit }: { readonly label: string; readonly tone: Tone; readonly isLit: boolean }): Drawing {
  const widthPx = Math.ceil(segoeWidth(label, FONT_PX) + 32)
  const isFilled = tone === 'primary' || tone === 'destructive'
  const fill = tone === 'primary' ? 'var(--accent)' : tone === 'destructive' ? '#d1453b' : isLit ? 'var(--hover)' : 'none'
  const stroke = tone === 'outline' ? 'var(--edge)' : 'none'
  const body = [
    `<rect x="0.5" y="0.5" width="${widthPx - 1}" height="${HEIGHT_PX - 1}" rx="7" style="fill: ${fill}; stroke: ${stroke}; opacity: ${isFilled && isLit ? 0.86 : 1}"/>`,
    text({ x: widthPx / 2, centerY: HEIGHT_PX / 2, content: label, fill: isFilled ? '#ffffff' : 'var(--strong)', family: UI_FACE, sizePx: FONT_PX, weight: 600, anchor: 'middle', isInkCentered: true }),
  ].join('')
  return svgOf({ widthPx, heightPx: HEIGHT_PX, body, palette: 'app' })
}

const GLYPHS = {
  close: '<path d="M11 11 L21 21 M21 11 L11 21" style="stroke: var(--text); stroke-width: 1.6; stroke-linecap: round"/>',
  plus: '<path d="M16 10 V22 M10 16 H22" style="stroke: var(--text); stroke-width: 1.6; stroke-linecap: round"/>',
  play: '<path d="M13 10.5 L22 16 L13 21.5 Z" style="fill: var(--text)"/>',
  more: [10, 16, 22].map(x => `<circle cx="${x}" cy="16" r="1.6" style="fill: var(--text)"/>`).join(''),
} as const

export type Glyph = keyof typeof GLYPHS

// A square icon button in the outline style.
export function iconArt({ glyph, isLit }: { readonly glyph: Glyph; readonly isLit: boolean }): Drawing {
  const body = `<rect x="0.5" y="0.5" width="31" height="31" rx="7" style="fill: ${isLit ? 'var(--hover)' : 'none'}; stroke: var(--edge)"/>${GLYPHS[glyph]}`
  return svgOf({ widthPx: HEIGHT_PX, heightPx: HEIGHT_PX, body, palette: 'app' })
}
