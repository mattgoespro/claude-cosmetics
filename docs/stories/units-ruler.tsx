import { drawnOf, svg, type Table } from 'kit/drawn'
import { svgOf, text, UI_FACE, MONO } from 'kit/svg'
import { CELL_CSS_PX, innerWidthPx, paneWidthPx } from 'kit/units'

// A ruler across the drawable width, a tick every ten cells.
function ruler(bodyColumns: number) {
  const pane = paneWidthPx(bodyColumns)
  const inner = innerWidthPx(pane)
  const ticks = Array.from({ length: Math.floor(inner / (CELL_CSS_PX * 10)) + 1 }, (_, i) => {
    const x = Math.min(inner - 0.5, i * CELL_CSS_PX * 10 + 0.5)
    return `<line x1="${x}" x2="${x}" y1="22" y2="${i % 5 === 0 ? 36 : 30}" style="stroke: var(--dim)"/>${i > 0 && i % 2 === 0 && x < inner - 12 ? text({ x, centerY: 46, content: String(i * 10), fill: 'var(--dim)', family: MONO, sizePx: 10, anchor: 'middle' }) : ''}`
  }).join('')
  const body = [
    text({ x: 0, centerY: 9, content: `${bodyColumns} columns → ${inner}px to draw in`, fill: 'var(--strong)', family: UI_FACE, sizePx: 12, weight: 600 }),
    `<rect x="0" y="22" width="${inner}" height="3" rx="1.5" style="fill: var(--accent)"/>`,
    ticks,
  ].join('')
  return svgOf({ widthPx: inner, heightPx: 54, body, palette: 'app' })
}

export const Narrow = (table: Table) => {
  const drawn = drawnOf(table, 'drawn')!
  return <drawn.Box paddingX="sm" paddingY="sm">{svg(drawn, ruler(40), 'Ruler at 40 columns')}</drawn.Box>
}

export const Wide = (table: Table) => {
  const drawn = drawnOf(table, 'drawn')!
  return <drawn.Box paddingX="sm" paddingY="sm">{svg(drawn, ruler(70), 'Ruler at 70 columns')}</drawn.Box>
}
