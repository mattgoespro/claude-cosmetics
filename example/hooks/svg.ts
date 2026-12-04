// claude-cosmetics 0.2.0 · tested on Claude Code 2.1.326 and 2.1.334 · added by npx claude-cosmetics add · source: kit/svg.ts
import { inkMiddleEm } from './measure'

export type Drawing = { readonly source: string; readonly widthPx: number; readonly heightPx: number }

/**
 * The fonts aren't bundled, so each stack falls back to faces Windows and macOS ship. Monospace
 * faces advance ~0.6em (Consolas 0.55em), so a mono string's width is its length times that.
 */
export const MONO = `'JetBrains Mono', 'Cascadia Code', Consolas, Menlo, monospace`
export const UI_FACE = `'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif`
export const SYMBOLS = `'Segoe UI Symbol', 'Apple Symbols', sans-serif`

/**
 * A drawing's colours are CSS variables, so one source serves both palettes.
 *
 * `app` follows the app's light or dark theme: for drawings on the pane's own background.
 * `dark` is fixed: for drawings inside a Box with a `backgroundColor`, which cannot follow the
 * theme, so the Box and everything drawn on it stay dark on every theme.
 */
export const PALETTES = {
  app: `<style>
  svg { --text: #cccccc; --strong: #efefef; --dim: #9d9d9d; --hover: rgba(128,128,128,0.16); --active: rgba(128,128,128,0.26); --edge: rgba(128,128,128,0.40); --accent: #1f6fd1; }
  @media (prefers-color-scheme: light) { svg { --text: #3b3b3b; --strong: #1f1f1f; --dim: #6b6b6b; --hover: rgba(128,128,128,0.14); --active: rgba(128,128,128,0.22); --edge: rgba(128,128,128,0.45); --accent: #0b62c4; } }
  text { white-space: pre; }
</style>`,
  dark: `<style>
  svg { --text: #c9d1d9; --strong: #e6edf3; --dim: #8b949e; --hover: rgba(255,255,255,0.06); --active: rgba(255,255,255,0.10); --edge: #2d333b; --accent: #7ee787; }
  text { white-space: pre; }
</style>`,
} as const

export type Palette = keyof typeof PALETTES

function escape(content: string): string {
  return content.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export type TextOptions = {
  readonly x: number
  readonly centerY: number
  readonly content: string
  readonly fill: string
  readonly family?: string
  readonly sizePx?: number
  readonly weight?: number
  readonly anchor?: 'end' | 'middle'
  // Segoe UI only: centres the ink, not the em box, so a lower-case word and a capital sit level.
  readonly isInkCentered?: boolean
}

export function text(options: TextOptions): string {
  const sizePx = options.sizePx ?? 13
  const anchor = options.anchor === undefined ? '' : ` text-anchor="${options.anchor}"`
  const weight = options.weight === undefined ? '' : ` font-weight="${options.weight}"`
  const [y, baseline] =
    options.isInkCentered === true ? [options.centerY + inkMiddleEm(options.content) * sizePx, 'alphabetic'] : [options.centerY, 'central']
  return `<text x="${options.x}" y="${y}" dominant-baseline="${baseline}" xml:space="preserve"${anchor}${weight} font-family="${options.family ?? MONO}" font-size="${sizePx}" style="fill: ${options.fill}">${escape(options.content)}</text>`
}

/**
 * Wraps a body in an `<svg>` of that size. An Svg element's source is capped at 131,072
 * characters: split long content (a log) into several drawings.
 */
export function svgOf({ widthPx, heightPx, body, palette }: { readonly widthPx: number; readonly heightPx: number; readonly body: string; readonly palette: Palette }): Drawing {
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${widthPx}" height="${heightPx}" viewBox="0 0 ${widthPx} ${heightPx}" preserveAspectRatio="xMinYMin meet">${PALETTES[palette]}${body}</svg>`
  return { source, widthPx, heightPx }
}
