import type { RenderElement } from 'claude-code'

import { deleteArt, DELETE_WIDTH_PX, emptyArt, rowArt, summaryArt, summaryText } from './art'
import { drawnButton, drawnOf, svg, type Table, type Variant } from 'kit/drawn'
import { innerWidthPx, paneWidthPx, XS_CSS_PX } from 'kit/units'

import type { Act, Item } from './types'

export type ChecklistPaneProps = {
  readonly table: Table
  readonly variant: Variant
  readonly items: readonly Item[]
  readonly bodyColumns: number
  readonly add: (text: string) => void
  readonly act: (act: Act) => void
}

export const INPUT_KEY = 'new'

export function toggleKey(id: number): string {
  return `toggle-${id}`
}

// A terminal row is cut to the pane so its delete control stays on the line.
function fitCells(content: string, cells: number): string {
  const room = Math.max(4, cells)
  return content.length <= room ? content : `${content.slice(0, room - 3)}...`
}

export function deleteKey(id: number): string {
  return `delete-${id}`
}

// A pure function of its props, so preview.tsx can draw it with sample data outside the engine.
export function checklistPane(props: ChecklistPaneProps): RenderElement {
  const done = props.items.filter(item => item.isDone).length
  const total = props.items.length
  const summary = summaryText(done, total)
  const drawn = drawnOf(props.table, props.variant)

  if (drawn === undefined) {
    const { Box, Text, Button, Input } = props.table
    return (
      <Box key="checklist" flexDirection="column" rowGap={1}>
        <Text weight="bold">{summary}</Text>
        <Input key={INPUT_KEY} placeholder="Add an item" submitLabel="add" value="" onSubmit={value => props.add(value)} />
        {total === 0 && <Text dimColor>Nothing here yet.</Text>}
        <Box flexDirection="column">
          {props.items.map(item => (
            <Box key={`row-${item.id}`} flexDirection="row" columnGap={1}>
              <Button key={toggleKey(item.id)} plain label={`${item.isDone ? '[x]' : '[ ]'} ${fitCells(item.text, props.bodyColumns - 12)}`} onPress={() => props.act({ act: 'toggle', id: item.id })} />
              <Button key={deleteKey(item.id)} plain dimColor hover={{ dimColor: false }} label="delete" onPress={() => props.act({ act: 'delete', id: item.id })} />
            </Box>
          ))}
        </Box>
      </Box>
    )
  }

  const widthPx = innerWidthPx(paneWidthPx(props.bodyColumns))
  const rowWidthPx = Math.max(60, widthPx - DELETE_WIDTH_PX - XS_CSS_PX)
  return (
    <drawn.Box flexDirection="column" rowGap="sm" paddingX="sm" paddingY="sm">
      {svg(drawn, summaryArt({ done, total, widthPx }), summary)}
      <drawn.Input key={INPUT_KEY} placeholder="Add an item" submitLabel="add" value="" onSubmit={value => props.add(value)} />
      {total === 0 ? (
        svg(drawn, emptyArt({ widthPx }), 'Nothing here yet.')
      ) : (
        <drawn.Box flexDirection="column" rowGap={0}>
          {props.items.map(item => {
            const alt = `${item.isDone ? 'Done' : 'Not done'}: ${item.text}`
            return (
              <drawn.Box key={`row-${item.id}`} flexDirection="row" columnGap="xs">
                {drawnButton(drawn, {
                  key: `drawn-${toggleKey(item.id)}`,
                  clientKey: toggleKey(item.id),
                  drawing: rowArt({ label: item.text, isDone: item.isDone, isLit: false, widthPx: rowWidthPx }),
                  litDrawing: rowArt({ label: item.text, isDone: item.isDone, isLit: true, widthPx: rowWidthPx }),
                  alt,
                  message: { act: 'toggle', id: item.id },
                })}
                {drawnButton(drawn, {
                  key: `drawn-${deleteKey(item.id)}`,
                  clientKey: deleteKey(item.id),
                  drawing: deleteArt({ isLit: false }),
                  litDrawing: deleteArt({ isLit: true }),
                  alt: `Delete ${item.text}`,
                  message: { act: 'delete', id: item.id },
                })}
              </drawn.Box>
            )
          })}
        </drawn.Box>
      )}
    </drawn.Box>
  )
}
