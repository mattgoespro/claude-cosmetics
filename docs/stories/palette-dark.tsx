import { drawnOf, svg, type Table } from 'kit/drawn'
import { MONO, svgOf, text } from 'kit/svg'

import { swatchArt } from './palette-app'

const LOG = [
  ['$', 'npm run build'],
  [' ', 'compiled 214 modules in 1.8s'],
  ['✓', 'dist/index.js  48.2 kB'],
]

// A Box's backgroundColor can't follow the theme, so everything on it uses the fixed `dark` palette.
export function PaletteDark(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  const log = LOG.map(([mark, line], i) =>
    [
      text({ x: 0, centerY: 10 + i * 20, content: mark, fill: 'var(--accent)', family: MONO, sizePx: 12 }),
      text({ x: 16, centerY: 10 + i * 20, content: line, fill: i === 0 ? 'var(--strong)' : 'var(--text)', family: MONO, sizePx: 12 }),
    ].join(''),
  ).join('')
  return (
    <drawn.Box padding="sm">
      <drawn.Box flexDirection="column" rowGap="sm" padding="sm" backgroundColor="#0d1117" borderStyle="round" borderColor="#2d333b">
        {svg(drawn, svgOf({ widthPx: 332, heightPx: 60, body: log, palette: 'dark' }), 'Build log')}
        {svg(drawn, swatchArt('dark'), 'The dark palette')}
      </drawn.Box>
    </drawn.Box>
  )
}
