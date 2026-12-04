import { drawnButton, drawnOf, type Table } from 'kit/drawn'

import { type Glyph, iconArt } from './art'

const ICONS: readonly [Glyph, string][] = [
  ['play', 'Run'],
  ['plus', 'Add'],
  ['more', 'More actions'],
  ['close', 'Close'],
]

export function ButtonIcon(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  return (
    <drawn.Box flexDirection="row" columnGap="xs" padding="sm">
      {ICONS.map(([glyph, alt]) =>
        drawnButton(drawn, {
          key: `drawn-${glyph}`,
          clientKey: glyph,
          drawing: iconArt({ glyph, isLit: false }),
          litDrawing: iconArt({ glyph, isLit: true }),
          alt,
          message: glyph,
        }),
      )}
    </drawn.Box>
  )
}
