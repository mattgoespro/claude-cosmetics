import { drawnOf, svg, type Table } from 'kit/drawn'
import { segoeWidth } from 'kit/measure'
import { svgOf, text, UI_FACE } from 'kit/svg'

const WORDS = ['Save', 'apply', 'QUEUE', 'go']

// Each pill has a dashed midline. The top row centres the em box; the bottom row centres the ink.
export function SvgInk(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  const pills = (isInkCentered: boolean, top: number) => {
    let x = 0
    return WORDS.map(word => {
      const w = Math.ceil(segoeWidth(word, 15) + 24)
      const cy = top + 15
      const pill = [
        `<rect x="${x + 0.5}" y="${top + 0.5}" width="${w - 1}" height="29" rx="15" style="fill: none; stroke: var(--edge)"/>`,
        `<line x1="${x + 4}" x2="${x + w - 4}" y1="${cy}" y2="${cy}" style="stroke: var(--accent); stroke-dasharray: 2 2; opacity: 0.7"/>`,
        text({ x: x + w / 2, centerY: cy, content: word, fill: 'var(--strong)', family: UI_FACE, sizePx: 15, anchor: 'middle', isInkCentered }),
      ].join('')
      x += w + 8
      return pill
    }).join('')
  }
  const body = [
    text({ x: 0, centerY: 8, content: 'dominant-baseline: central', fill: 'var(--dim)', family: UI_FACE, sizePx: 11 }),
    pills(false, 18),
    text({ x: 0, centerY: 66, content: 'isInkCentered: true', fill: 'var(--dim)', family: UI_FACE, sizePx: 11 }),
    pills(true, 76),
  ].join('')
  return <drawn.Box padding="sm">{svg(drawn, svgOf({ widthPx: 320, heightPx: 108, body, palette: 'app' }), 'Ink centring compared')}</drawn.Box>
}
