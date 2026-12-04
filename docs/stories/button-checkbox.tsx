import { drawnButton, drawnOf, type Table } from 'kit/drawn'
import { fitSegoe } from 'kit/measure'
import { type Drawing, svgOf, text, UI_FACE } from 'kit/svg'

const ROW_PX = 30

// One whole row is the control: the box, its label, and a hover wash that spans the row.
function checkRowArt({ label, isDone, isLit, widthPx }: { label: string; isDone: boolean; isLit: boolean; widthPx: number }): Drawing {
  const fitted = fitSegoe(label, { roomPx: widthPx - 40, sizePx: 13 })
  const box = isDone
    ? '<rect x="8" y="7" width="16" height="16" rx="4" style="fill: var(--accent)"/><path d="M11.5 15 L14.8 18.2 L20.5 11.8" style="fill: none; stroke: #fff; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round"/>'
    : '<rect x="8.5" y="7.5" width="15" height="15" rx="4" style="fill: none; stroke: var(--edge); stroke-width: 1.2"/>'
  const body = [
    isLit ? `<rect x="0" y="0" width="${widthPx}" height="${ROW_PX}" rx="6" style="fill: var(--hover)"/>` : '',
    box,
    text({ x: 34, centerY: ROW_PX / 2, content: fitted, fill: isDone ? 'var(--dim)' : 'var(--text)', family: UI_FACE, sizePx: 13, isInkCentered: true }),
  ].join('')
  return svgOf({ widthPx, heightPx: ROW_PX, body, palette: 'app' })
}

const ITEMS = [
  { id: 1, label: 'Write the release notes', isDone: true },
  { id: 2, label: 'Run the migration on staging', isDone: false },
  { id: 3, label: 'Ask design about the empty state, and the long-label case that has to be cut', isDone: false },
]

export function ButtonCheckbox(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  return (
    <drawn.Box flexDirection="column" padding="sm">
      {ITEMS.map(item =>
        drawnButton(drawn, {
          key: `drawn-toggle-${item.id}`,
          clientKey: `toggle-${item.id}`,
          drawing: checkRowArt({ ...item, isLit: false, widthPx: 320 }),
          litDrawing: checkRowArt({ ...item, isLit: true, widthPx: 320 }),
          alt: `${item.isDone ? 'Done' : 'Not done'}: ${item.label}`,
          message: { act: 'toggle', id: item.id },
        }),
      )}
    </drawn.Box>
  )
}
