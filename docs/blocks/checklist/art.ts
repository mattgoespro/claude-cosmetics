import { fitSegoe, segoeWidth } from 'kit/measure'
import { type Drawing, svgOf, text, UI_FACE } from 'kit/svg'

// All drawings sit on the pane's own background, so they use the `app` palette.
export const ROW_HEIGHT_PX = 32
export const DELETE_WIDTH_PX = 32
const LABEL_FONT_PX = 13
const BOX_PX = 16
const BOX_X = 8
const LABEL_X = BOX_X + BOX_PX + 10

export function summaryText(done: number, total: number): string {
  return `${done} of ${total} done`
}

// The summary line over a thin progress bar.
export function summaryArt({ done, total, widthPx }: { readonly done: number; readonly total: number; readonly widthPx: number }): Drawing {
  const heightPx = 34
  const barY = 26
  const filled = total === 0 ? 0 : Math.round((widthPx * done) / total)
  const isAllDone = total > 0 && done === total
  const body = [
    text({ x: 0, centerY: 11, content: 'CHECKLIST', fill: 'var(--dim)', family: UI_FACE, sizePx: 11, weight: 700 }),
    text({ x: widthPx, centerY: 11, content: summaryText(done, total), fill: isAllDone ? 'var(--accent)' : 'var(--strong)', family: UI_FACE, sizePx: 12, weight: 600, anchor: 'end' }),
    `<rect x="0" y="${barY}" width="${widthPx}" height="4" rx="2" style="fill: var(--hover)"/>`,
    filled > 0 ? `<rect x="0" y="${barY}" width="${filled}" height="4" rx="2" style="fill: var(--accent)"/>` : '',
  ].join('')
  return svgOf({ widthPx, heightPx, body, palette: 'app' })
}

// One item's toggle: a checkbox and its label; lit, the row takes a hover fill.
export function rowArt({ label, isDone, isLit, widthPx }: { readonly label: string; readonly isDone: boolean; readonly isLit: boolean; readonly widthPx: number }): Drawing {
  const h = ROW_HEIGHT_PX
  const boxY = (h - BOX_PX) / 2
  const shown = fitSegoe(label, { roomPx: widthPx - LABEL_X - 8, sizePx: LABEL_FONT_PX })
  const inkPx = Math.min(segoeWidth(shown, LABEL_FONT_PX), widthPx - LABEL_X - 8)
  const parts = [
    isLit ? `<rect x="0" y="0" width="${widthPx}" height="${h}" rx="6" style="fill: var(--hover)"/>` : '',
    isDone
      ? `<rect x="${BOX_X}" y="${boxY}" width="${BOX_PX}" height="${BOX_PX}" rx="4" style="fill: var(--accent); stroke: var(--accent)"/>` +
        `<path d="M ${BOX_X + 4} ${boxY + 8.5} L ${BOX_X + 7} ${boxY + 11.5} L ${BOX_X + 12} ${boxY + 5}" style="fill: none; stroke: #ffffff; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round"/>`
      : `<rect x="${BOX_X + 0.5}" y="${boxY + 0.5}" width="${BOX_PX - 1}" height="${BOX_PX - 1}" rx="4" style="fill: none; stroke: ${isLit ? 'var(--text)' : 'var(--edge)'}; stroke-width: 1.5"/>`,
    text({ x: LABEL_X, centerY: h / 2, content: shown, fill: isDone ? 'var(--dim)' : 'var(--text)', family: UI_FACE, sizePx: LABEL_FONT_PX, isInkCentered: true }),
    isDone ? `<line x1="${LABEL_X}" y1="${h / 2 + 0.5}" x2="${LABEL_X + inkPx}" y2="${h / 2 + 0.5}" style="stroke: var(--dim); stroke-width: 1"/>` : '',
  ]
  return svgOf({ widthPx, heightPx: h, body: parts.join(''), palette: 'app' })
}

// The delete control: a quiet cross, brighter on a hover fill when lit.
export function deleteArt({ isLit }: { readonly isLit: boolean }): Drawing {
  const s = DELETE_WIDTH_PX
  const c = s / 2
  const r = 4.5
  const body = [
    isLit ? `<rect x="0" y="0" width="${s}" height="${ROW_HEIGHT_PX}" rx="6" style="fill: var(--hover)"/>` : '',
    `<path d="M ${c - r} ${ROW_HEIGHT_PX / 2 - r} L ${c + r} ${ROW_HEIGHT_PX / 2 + r} M ${c + r} ${ROW_HEIGHT_PX / 2 - r} L ${c - r} ${ROW_HEIGHT_PX / 2 + r}" style="fill: none; stroke: ${isLit ? 'var(--strong)' : 'var(--dim)'}; stroke-width: 1.5; stroke-linecap: round"/>`,
  ].join('')
  return svgOf({ widthPx: s, heightPx: ROW_HEIGHT_PX, body, palette: 'app' })
}

export function emptyArt({ widthPx }: { readonly widthPx: number }): Drawing {
  const body = text({ x: 2, centerY: 14, content: 'Nothing here yet. Type above and press Enter.', fill: 'var(--dim)', family: UI_FACE, sizePx: 12 })
  return svgOf({ widthPx, heightPx: 28, body, palette: 'app' })
}
