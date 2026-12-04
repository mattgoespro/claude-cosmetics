import { drawnOf, svg, type Table } from 'kit/drawn'
import { fitMono } from 'kit/measure'
import { MONO, svgOf, text } from 'kit/svg'

const PATH = 'C:/Users/dev/projects/checkout-service/src/handlers/refunds.ts'
const ROOMS = [120, 220, 320, 404]
const ADVANCE_PX = 12 * 0.6

export function FitMono(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  const body = ROOMS.map((roomPx, i) => {
    const y = i * 26
    return [
      `<rect x="0.5" y="${y + 0.5}" width="${roomPx - 1}" height="20" rx="4" style="fill: var(--hover); stroke: var(--edge); stroke-dasharray: 3 2"/>`,
      text({ x: 6, centerY: y + 10.5, content: fitMono(PATH, { roomPx: roomPx - 12, advancePx: ADVANCE_PX }), fill: 'var(--text)', family: MONO, sizePx: 12 }),
    ].join('')
  }).join('')
  return <drawn.Box padding="sm">{svg(drawn, svgOf({ widthPx: 404, heightPx: 100, body, palette: 'app' }), 'fitMono at four widths')}</drawn.Box>
}
