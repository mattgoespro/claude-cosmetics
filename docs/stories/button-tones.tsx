import { drawnButton, drawnOf, type Table } from 'kit/drawn'

import { buttonArt, type Tone } from './art'

const TONES: readonly [Tone, string][] = [
  ['primary', 'Primary'],
  ['outline', 'Outline'],
  ['ghost', 'Ghost'],
  ['destructive', 'Delete'],
]

export function ButtonTones(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  return (
    <drawn.Box flexDirection="row" flexWrap="wrap" columnGap="xs" rowGap="xs" padding="sm">
      {TONES.map(([tone, label]) =>
        drawnButton(drawn, {
          key: `drawn-${tone}`,
          clientKey: tone,
          drawing: buttonArt({ label, tone, isLit: false }),
          litDrawing: buttonArt({ label, tone, isLit: true }),
          alt: label,
          message: { tone },
        }),
      )}
    </drawn.Box>
  )
}
