import type { RenderElement } from 'claude-code'

import { buttonArt, countArt } from './art'
import { drawnButton, drawnOf, svg, type Table, type Variant } from './drawn'
import { innerWidthPx, paneWidthPx } from './units'

import type { Press } from '../types'

export type { Press }

export type CounterPaneProps = {
  readonly table: Table
  readonly variant: Variant
  readonly count: number
  readonly bodyColumns: number
  readonly press: (press: Press) => void
}

// A pure function of its props, so preview.tsx can draw it with sample data outside the engine.
export function counterPane(props: CounterPaneProps): RenderElement {
  const drawn = drawnOf(props.table, props.variant)
  if (drawn === undefined) {
    const { Box, Text, Button } = props.table
    return (
      <Box key="counter" flexDirection="column" rowGap={1}>
        <Text weight="bold">{`Count: ${props.count}`}</Text>
        <Box flexDirection="row" columnGap={1}>
          <Button key="add" hotkey="a" label="Add one" onPress={() => props.press('add')} />
          <Button key="reset" plain dimColor hover={{ dimColor: false }} label="Reset" onPress={() => props.press('reset')} />
        </Box>
      </Box>
    )
  }

  const widthPx = innerWidthPx(paneWidthPx(props.bodyColumns))
  return (
    <drawn.Box flexDirection="column" rowGap="sm" paddingX="sm" paddingY="sm">
      {svg(drawn, countArt({ count: props.count, widthPx }), `Count: ${props.count}`)}
      <drawn.Box flexDirection="row" columnGap="xs">
        {drawnButton(drawn, {
          key: 'drawn-add',
          clientKey: 'add',
          drawing: buttonArt({ label: 'Add one', isPrimary: true, isLit: false }),
          litDrawing: buttonArt({ label: 'Add one', isPrimary: true, isLit: true }),
          alt: 'Add one',
          message: 'add',
        })}
        {drawnButton(drawn, {
          key: 'drawn-reset',
          clientKey: 'reset',
          drawing: buttonArt({ label: 'Reset', isPrimary: false, isLit: false }),
          litDrawing: buttonArt({ label: 'Reset', isPrimary: false, isLit: true }),
          alt: 'Reset',
          message: 'reset',
        })}
      </drawn.Box>
    </drawn.Box>
  )
}
