import { drawnOf, svg, type Table } from 'kit/drawn'
import { MONO, type Palette, svgOf, text } from 'kit/svg'

const VARS = ['text', 'strong', 'dim', 'hover', 'active', 'edge', 'accent'] as const

export function swatchArt(palette: Palette) {
  const body = VARS.map((name, i) => {
    const x = (i % 4) * 84
    const y = Math.floor(i / 4) * 52
    return [
      `<rect x="${x + 0.5}" y="${y + 0.5}" width="76" height="28" rx="6" style="fill: var(--${name}); stroke: var(--edge)"/>`,
      text({ x, centerY: y + 40, content: `--${name}`, fill: 'var(--dim)', family: MONO, sizePx: 11 }),
    ].join('')
  }).join('')
  return svgOf({ widthPx: 332, heightPx: 98, body, palette })
}

// On the pane's own background: the `app` palette follows the app's light or dark theme.
export function PaletteApp(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  return <drawn.Box padding="sm">{svg(drawn, swatchArt('app'), 'The app palette')}</drawn.Box>
}
