import { drawnOf, svg, type Table } from 'kit/drawn'
import { svgOf, text, UI_FACE } from 'kit/svg'

// A pane header: a caps label, a status on the right, and a big figure, all in one drawing.
export function SvgDemo(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  const widthPx = 320
  const body = [
    text({ x: 0, centerY: 12, content: 'DEPLOYMENTS', fill: 'var(--dim)', family: UI_FACE, sizePx: 11, weight: 700 }),
    text({ x: widthPx, centerY: 12, content: '3 running', fill: 'var(--accent)', family: UI_FACE, sizePx: 12, weight: 600, anchor: 'end' }),
    text({ x: 0, centerY: 44, content: '128', fill: 'var(--strong)', family: UI_FACE, sizePx: 32, weight: 600 }),
    text({ x: 74, centerY: 50, content: 'builds this week', fill: 'var(--text)', family: UI_FACE, sizePx: 13 }),
    `<rect x="0" y="70" width="${widthPx}" height="4" rx="2" style="fill: var(--active)"/>`,
    `<rect x="0" y="70" width="${widthPx * 0.68}" height="4" rx="2" style="fill: var(--accent)"/>`,
  ].join('')
  return <drawn.Box padding="sm">{svg(drawn, svgOf({ widthPx, heightPx: 76, body, palette: 'app' }), '128 builds this week, 3 running')}</drawn.Box>
}
