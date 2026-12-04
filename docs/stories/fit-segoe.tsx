import { drawnOf, svg, type Table } from 'kit/drawn'
import { fitSegoe } from 'kit/measure'
import { MONO, svgOf, text, UI_FACE } from 'kit/svg'

const LABEL = 'Reconcile the vendor invoices against the ledger'
const ROOMS = [100, 180, 260, 360]

// The same label fitted to four rooms; the box is each room's edge.
export function FitSegoe(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  const body = ROOMS.map((roomPx, i) => {
    const y = i * 34
    return [
      `<rect x="0.5" y="${y + 0.5}" width="${roomPx}" height="26" rx="5" style="fill: var(--hover); stroke: var(--edge); stroke-dasharray: 3 2"/>`,
      text({ x: 8, centerY: y + 13, content: fitSegoe(LABEL, { roomPx: roomPx - 16, sizePx: 13 }), fill: 'var(--strong)', family: UI_FACE, sizePx: 13, isInkCentered: true }),
      text({ x: 404, centerY: y + 13, content: `${roomPx}px`, fill: 'var(--dim)', family: MONO, sizePx: 11, anchor: 'end' }),
    ].join('')
  }).join('')
  return <drawn.Box padding="sm">{svg(drawn, svgOf({ widthPx: 404, heightPx: 128, body, palette: 'app' }), 'fitSegoe at four widths')}</drawn.Box>
}
