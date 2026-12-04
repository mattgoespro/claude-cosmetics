import { drawnOf, svg, type Table } from 'kit/drawn'
import { MONO, svgOf, SYMBOLS, text, UI_FACE } from 'kit/svg'

const STACKS = [
  ['UI_FACE', UI_FACE, 'Segoe UI Variable, then system-ui'],
  ['MONO', MONO, 'npm run build --watch  0O 1lI'],
  ['SYMBOLS', SYMBOLS, '✓ ✕ ▶ ● ◆ ↻ ⌘'],
] as const

export function SvgFonts(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  const body = STACKS.map(([name, family, sample], i) =>
    [
      text({ x: 0, centerY: 10 + i * 40, content: name, fill: 'var(--dim)', family: MONO, sizePx: 11 }),
      text({ x: 0, centerY: 28 + i * 40, content: sample, fill: 'var(--strong)', family, sizePx: 15 }),
    ].join(''),
  ).join('')
  return <drawn.Box padding="sm">{svg(drawn, svgOf({ widthPx: 320, heightPx: 116, body, palette: 'app' }), 'The three font stacks')}</drawn.Box>
}
