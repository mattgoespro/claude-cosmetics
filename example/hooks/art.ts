import { segoeWidth } from './measure'
import { type Drawing, svgOf, text, UI_FACE } from './svg'

const BUTTON_HEIGHT_PX = 30
const BUTTON_FONT_PX = 13
const COUNT_HEIGHT_PX = 56

// The count, large, on the pane's own background: the `app` palette follows the theme.
export function countArt({ count, widthPx }: { readonly count: number; readonly widthPx: number }): Drawing {
  const body = [
    text({ x: 2, centerY: 14, content: 'COUNT', fill: 'var(--dim)', family: UI_FACE, sizePx: 11, weight: 700 }),
    text({ x: 0, centerY: 40, content: String(count), fill: 'var(--strong)', family: UI_FACE, sizePx: 30, weight: 600 }),
  ].join('')
  return svgOf({ widthPx, heightPx: COUNT_HEIGHT_PX, body, palette: 'app' })
}

export type ButtonArtOptions = { readonly label: string; readonly isPrimary: boolean; readonly isLit: boolean }

// A filled accent button, or a quiet outlined one; lit, each brightens under the pointer.
export function buttonArt({ label, isPrimary, isLit }: ButtonArtOptions): Drawing {
  const widthPx = Math.ceil(segoeWidth(label, BUTTON_FONT_PX) + 28)
  const fill = isPrimary ? 'var(--accent)' : isLit ? 'var(--hover)' : 'none'
  const body = [
    `<rect x="0.5" y="0.5" width="${widthPx - 1}" height="${BUTTON_HEIGHT_PX - 1}" rx="6" style="fill: ${fill}; stroke: ${isPrimary ? 'var(--accent)' : 'var(--edge)'}; opacity: ${isPrimary && isLit ? 0.85 : 1}"/>`,
    text({
      x: widthPx / 2,
      centerY: BUTTON_HEIGHT_PX / 2,
      content: label,
      fill: isPrimary ? '#ffffff' : 'var(--text)',
      family: UI_FACE,
      sizePx: BUTTON_FONT_PX,
      weight: 600,
      anchor: 'middle',
      isInkCentered: true,
    }),
  ].join('')
  return svgOf({ widthPx, heightPx: BUTTON_HEIGHT_PX, body, palette: 'app' })
}
