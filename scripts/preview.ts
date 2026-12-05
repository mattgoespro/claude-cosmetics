/**
 * Renders a mod's UI to PNG so an agent can look at it.
 *
 *   npx claude-cosmetics preview <mod>/preview.tsx [--out <dir>] [--theme dark|light]
 *
 * The preview file exports `previews: Preview[]`, each calling the mod's own draw function with
 * sample data and the stand-in element table it is handed. Elements become HTML with the same flex
 * props; Svg sources are inlined as they are; Client modules are run with a stand-in surface.
 * Spacing units are measured approximations, so check proportions and legibility here, and exact
 * pixel fit in the app.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

type Surface = 'desktop' | 'terminal'
type Node = { readonly type: string; readonly props: Record<string, unknown> }
type Child = Node | string | number | boolean | null | undefined | readonly Child[]

export type Preview = {
  readonly name: string
  readonly surface: Surface
  // What the engine hands a pane as props: its body in cells and lines.
  readonly bodyColumns: number
  readonly bodyRows: number
  readonly render: (table: Record<string, unknown>) => unknown
}

const ELEMENTS = ['Box', 'Text', 'Button', 'Input', 'Select', 'Svg', 'Link', 'Code', 'Markdown', 'Progress', 'Client', 'Shader', 'Raster', 'Image']

function elementTable(): Record<string, unknown> {
  return Object.fromEntries(
    ELEMENTS.map(name => {
      const make = (props: Record<string, unknown> = {}): Node => ({ type: name, props })
      return [name, Object.assign(make, { elementName: name })]
    }),
  )
}

// The JSX factory a mod compiles against (`jsxFactory: "h"`).
function h(type: unknown, props: Record<string, unknown> | null, ...children: Child[]): unknown {
  const all = { ...(props ?? {}), ...(children.length > 0 ? { children: children.length === 1 ? children[0] : children } : {}) }
  if (typeof type === 'function' && 'elementName' in type) {
    return { type: String((type as { elementName: string }).elementName), props: all }
  }
  if (typeof type === 'function') {
    return (type as (p: Record<string, unknown>) => unknown)(all)
  }
  if (type === FRAGMENT) {
    return children
  }
  throw new Error(`unknown element type ${String(type)}`)
}
const FRAGMENT = Symbol('Fragment')
// A file the runner compiles without the mod's jsxFactory (its tsconfig unreadable) asks for React.
Object.assign(globalThis, { h, Fragment: FRAGMENT, React: { createElement: h, Fragment: FRAGMENT } })

type Units = {
  readonly across: number
  readonly down: number
  readonly line: number
  readonly column: number
  readonly tokens: Record<string, [number, number]>
  readonly font: string
  readonly sizes: Record<string, number>
}

// Measured in the desktop app (see kit/units.ts); the terminal as a 14px monospace grid.
const UNITS: Record<Surface, Units> = {
  desktop: {
    across: 9,
    down: 12,
    line: 20,
    column: 7.5,
    tokens: { xs: [8, 7.5], sm: [10, 10], md: [16, 16], lg: [24, 24] },
    font: `'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif`,
    sizes: { body: 14, caption: 11, footnote: 12, title: 18 },
  },
  terminal: {
    across: 8.4,
    down: 17,
    line: 17,
    column: 8.4,
    tokens: { xs: [8.4, 0], sm: [8.4, 0], md: [16.8, 17], lg: [25.2, 17] },
    font: `Consolas, 'Cascadia Mono', Menlo, monospace`,
    sizes: { body: 14, caption: 14, footnote: 14, title: 14 },
  },
}

const THEME_COLORS: Record<'dark' | 'light', Record<string, string>> = {
  dark: { bg: '#1f1f1f', text: '#e6e6e6', inactive: '#9a9a9a', success: '#4eb85b', error: '#e5534b', warning: '#d4a72c', suggestion: '#4ea1ff', permission: '#b48ef7', button: '#2d2d2d', edge: '#555555' },
  light: { bg: '#ffffff', text: '#1f1f1f', inactive: '#6b6b6b', success: '#1f7a3e', error: '#c0362c', warning: '#9a6700', suggestion: '#0b62c4', permission: '#7a4cc4', button: '#f3f3f3', edge: '#c4c4c4' },
}

type Context = {
  readonly units: Units
  readonly colors: Record<string, string>
  readonly surface: Surface
  readonly hooksDir: string
  readonly clients: Map<string, (props: unknown, surface: unknown) => unknown>
}

function escape(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function color(value: unknown, ctx: Context): string | undefined {
  if (typeof value !== 'string') {
    return undefined
  }
  return ctx.colors[value] ?? value
}

function space(value: unknown, axis: 0 | 1, ctx: Context): string | undefined {
  if (typeof value === 'number') {
    return `${value * (axis === 0 ? ctx.units.across : ctx.units.down)}px`
  }
  if (typeof value === 'string') {
    const token = ctx.units.tokens[value]
    return token === undefined ? value : `${token[axis]}px`
  }
  return undefined
}

function size(value: unknown, axis: 0 | 1, ctx: Context): string | undefined {
  if (typeof value === 'number') {
    return `${value * (axis === 0 ? ctx.units.column : ctx.units.line)}px`
  }
  return typeof value === 'string' ? value : undefined
}

function boxStyle(p: Record<string, unknown>, ctx: Context): string {
  const css: Record<string, string | undefined> = {
    display: p.display === 'none' ? 'none' : 'flex',
    'flex-direction': typeof p.flexDirection === 'string' ? p.flexDirection : 'column',
    'flex-wrap': typeof p.flexWrap === 'string' ? p.flexWrap : undefined,
    'justify-content': typeof p.justifyContent === 'string' ? p.justifyContent : undefined,
    'align-items': typeof p.alignItems === 'string' ? p.alignItems : undefined,
    'align-self': typeof p.alignSelf === 'string' ? p.alignSelf : undefined,
    'flex-grow': p.flexGrow === undefined ? undefined : String(p.flexGrow),
    'flex-shrink': p.flexShrink === undefined ? undefined : String(p.flexShrink),
    'flex-basis': size(p.flexBasis, 0, ctx),
    width: size(p.width, 0, ctx),
    height: size(p.height, 1, ctx),
    // The engine lays out like Yoga, where a flex item may shrink below its content; CSS's default
    // (min-width: auto) would let a long row push its neighbours out of the pane instead.
    'min-width': size(p.minWidth, 0, ctx) ?? '0',
    'min-height': size(p.minHeight, 1, ctx) ?? '0',
    'max-width': size(p.maxWidth, 0, ctx),
    'max-height': size(p.maxHeight, 1, ctx),
    'column-gap': space(p.columnGap ?? p.gap, 0, ctx),
    'row-gap': space(p.rowGap ?? p.gap, 1, ctx),
    'padding-left': space(p.paddingLeft ?? p.paddingX ?? p.padding, 0, ctx),
    'padding-right': space(p.paddingRight ?? p.paddingX ?? p.padding, 0, ctx),
    'padding-top': space(p.paddingTop ?? p.paddingY ?? p.padding, 1, ctx),
    'padding-bottom': space(p.paddingBottom ?? p.paddingY ?? p.padding, 1, ctx),
    'margin-left': space(p.marginLeft ?? p.marginX ?? p.margin, 0, ctx),
    'margin-right': space(p.marginRight ?? p.marginX ?? p.margin, 0, ctx),
    'margin-top': space(p.marginTop ?? p.marginY ?? p.margin, 1, ctx),
    'margin-bottom': space(p.marginBottom ?? p.marginY ?? p.margin, 1, ctx),
    overflow: p.overflow === 'hidden' ? 'hidden' : undefined,
    position: typeof p.position === 'string' ? p.position : undefined,
    top: size(p.top, 1, ctx),
    left: size(p.left, 0, ctx),
    right: size(p.right, 0, ctx),
    bottom: size(p.bottom, 1, ctx),
    background: color(p.backgroundColor, ctx),
    border: p.borderStyle === undefined ? undefined : `1px solid ${color(p.borderColor, ctx) ?? ctx.colors.edge}`,
    'border-radius': p.borderStyle === 'round' ? '6px' : undefined,
    'box-sizing': 'border-box',
  }
  return Object.entries(css)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}:${v}`)
    .join(';')
}

function textStyle(p: Record<string, unknown>, ctx: Context): string {
  const sizeName = typeof p.size === 'string' ? p.size : 'body'
  const parts = [
    `color:${color(p.color, ctx) ?? ctx.colors.text}`,
    `font-size:${ctx.units.sizes[sizeName] ?? 14}px`,
    p.mono === true ? `font-family:Consolas, Menlo, monospace` : '',
    p.weight === 'bold' ? 'font-weight:700' : typeof p.weight === 'number' ? `font-weight:${p.weight}` : '',
    p.dimColor === true ? 'opacity:0.6' : '',
    p.italic === true ? 'font-style:italic' : '',
    p.inverse === true ? `background:${color(p.color, ctx) ?? ctx.colors.text};color:${ctx.colors.bg}` : '',
    p.underline === true || p.strikethrough === true
      ? `text-decoration:${p.underline === true ? 'underline ' : ''}${p.strikethrough === true ? 'line-through' : ''}`
      : '',
    p.tabular === true ? 'font-variant-numeric:tabular-nums' : '',
    typeof p.wrap === 'string' && p.wrap.startsWith('truncate') ? 'white-space:pre;overflow:hidden;text-overflow:ellipsis;min-width:0' : 'white-space:pre-wrap',
  ]
  return parts.filter(Boolean).join(';')
}

function flat(children: unknown): unknown[] {
  if (children === undefined || children === null || children === false || children === true) {
    return []
  }
  return Array.isArray(children) ? children.flatMap(flat) : [children]
}

function inner(p: Record<string, unknown>, ctx: Context): string {
  return flat(p.children)
    .map(child => render(child, ctx))
    .join('')
}

function render(node: unknown, ctx: Context): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return escape(String(node))
  }
  if (node === null || typeof node !== 'object' || !('type' in node)) {
    return Array.isArray(node) ? node.map(child => render(child, ctx)).join('') : ''
  }
  const { type, props: p } = node as Node
  switch (type) {
    case 'Box':
      return `<div style="${boxStyle(p, ctx)}">${inner(p, ctx)}</div>`
    case 'Text':
      return `<span style="${textStyle(p, ctx)}">${inner(p, ctx)}</span>`
    case 'Svg':
      return `<div style="flex-shrink:0;width:${p.width}px;height:${p.height}px;line-height:0">${String(p.source)}</div>`
    case 'Button': {
      const hotkey = typeof p.hotkey === 'string' && p.plain === true ? `<span style="color:${ctx.colors.suggestion}">${escape(p.hotkey)}: </span>` : ''
      const body = flat(p.children).length > 0 ? inner(p, ctx) : escape(String(p.label ?? ''))
      const dim = p.dimColor === true ? 'opacity:0.6;' : ''
      if (p.plain === true) {
        return `<span style="${dim}color:${ctx.colors.text};font-size:${ctx.units.sizes.body}px;white-space:pre">${hotkey}${body}</span>`
      }
      if (ctx.surface === 'terminal') {
        return `<span style="color:${ctx.colors.text};white-space:pre">[ ${body} ]</span>`
      }
      const fill = p.variant === 'secondary' ? 'transparent' : ctx.colors.button
      return `<span style="${dim}display:inline-flex;align-items:center;padding:3px 10px;border:1px solid ${ctx.colors.edge};border-radius:6px;background:${fill};color:${ctx.colors.text};font-size:13px;white-space:pre">${body}</span>`
    }
    case 'Input': {
      const value = typeof p.value === 'string' && p.value !== '' ? escape(p.value) : `<span style="opacity:0.5">${escape(String(p.placeholder ?? ''))}</span>`
      const label = typeof p.label === 'string' ? `<span style="color:${ctx.colors.inactive}">${escape(p.label)}</span>` : ''
      return `<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;padding:5px 8px;border:1px solid ${ctx.colors.edge};border-radius:6px;background:${ctx.colors.bg};color:${ctx.colors.text};font-size:13px">${label}<span style="flex:1">${value}</span></div>`
    }
    case 'Select':
      return `<div style="padding:4px 8px;border:1px solid ${ctx.colors.edge};border-radius:6px;color:${ctx.colors.text}">${escape(String(p.value ?? 'select'))} ▾</div>`
    case 'Link':
      return `<span style="color:${ctx.colors.suggestion};text-decoration:underline">${inner(p, ctx) || escape(String(p.label ?? p.url ?? ''))}</span>`
    case 'Code':
    case 'Markdown':
      return `<pre style="margin:0;white-space:pre-wrap;color:${ctx.colors.text};font-size:12px">${escape(String(p.text ?? p.code ?? p.children ?? ''))}</pre>`
    case 'Progress': {
      // Mirrors ProgressProps: value runs 0..max (max absent = 1); a missing or non-finite value,
      // or a max of zero or less, means running with no known end.
      const max = p.max === undefined ? 1 : Number(p.max)
      const value = Number(p.value)
      const isKnown = p.value !== undefined && Number.isFinite(value) && Number.isFinite(max) && max > 0
      const ratio = isKnown ? Math.max(0, Math.min(1, value / max)) : 0
      const fill = color(p.color, ctx) ?? ctx.colors.suggestion
      const figure = typeof p.valueText === 'string' ? p.valueText : isKnown ? `${Math.round(ratio * 100)}%` : 'running'
      // Running draws as a striped track, so it can't be mistaken for a fraction.
      const bar = isKnown
        ? `<div style="width:${ratio * 100}%;height:4px;background:${fill};border-radius:2px"></div>`
        : `<div style="height:4px;border-radius:2px;background:repeating-linear-gradient(90deg,${fill} 0 8px,transparent 8px 16px)"></div>`
      return `<div style="display:flex;flex-direction:column;gap:3px;color:${ctx.colors.text};font-size:12px"><div style="display:flex;justify-content:space-between;gap:8px;white-space:pre"><span>${escape(String(p.label ?? ''))}</span><span style="color:${ctx.colors.inactive}">${escape(figure)}</span></div><div style="height:4px;background:${ctx.colors.edge};border-radius:2px">${bar}</div></div>`
    }
    case 'Client':
      return renderClient(p, ctx)
    default:
      return `<div style="border:1px dashed ${ctx.colors.edge};color:${ctx.colors.inactive};font-size:11px;padding:4px">${escape(type)}</div>`
  }
}

// Runs the Client's module with a stand-in surface: no state, no events, its first drawing.
function renderClient(p: Record<string, unknown>, ctx: Context): string {
  const module = ctx.clients.get(String(p.module))
  const box = `position:relative;display:flex;width:${size(p.width, 0, ctx) ?? 'auto'};height:${size(p.height, 1, ctx) ?? 'auto'}`
  if (module === undefined) {
    return `<div style="${box};border:1px dashed ${ctx.colors.edge};color:${ctx.colors.inactive};font-size:11px">${escape(String(p.module))}</div>`
  }
  const surface = {
    elements: elementTable(),
    state: undefined,
    setState: () => undefined,
    onPointer: () => undefined,
    onKey: () => undefined,
    post: () => undefined,
    columns: 0,
    rows: 0,
    isMotionReduced: false,
  }
  return `<div style="${box}">${render(module(p.props, surface), ctx)}</div>`
}

function findClientModules(node: unknown, found: Set<string>): void {
  if (Array.isArray(node)) {
    node.forEach(child => findClientModules(child, found))
    return
  }
  if (node === null || typeof node !== 'object' || !('type' in node)) {
    return
  }
  const { type, props } = node as Node
  if (type === 'Client' && typeof props.module === 'string') {
    found.add(props.module)
  }
  flat(props.children).forEach(child => findClientModules(child, found))
}

function browserPath(): string | undefined {
  const named = process.env.CHROME_PATH
  const candidates = [
    named,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/microsoft-edge',
    '/snap/bin/chromium',
  ]
  return candidates.find((path): path is string => typeof path === 'string' && path !== '' && existsSync(path))
}

/** A mistake in how the command was called: reported as one line, without a stack. */
class UsageError extends Error {}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const entryArg = args.find(arg => !arg.startsWith('--') && args[args.indexOf(arg) - 1] !== '--out' && args[args.indexOf(arg) - 1] !== '--theme')
  if (entryArg === undefined) {
    throw new UsageError('name a preview file: claude-cosmetics preview <preview.tsx> [--out <dir>] [--theme dark|light]')
  }
  const entry = resolve(entryArg)
  const outAt = args.indexOf('--out')
  const out = resolve(outAt >= 0 ? (args[outAt + 1] ?? '.') : join(dirname(entry), '.preview'))
  const themeAt = args.indexOf('--theme')
  const themeArg = themeAt >= 0 ? args[themeAt + 1] : 'dark'
  if (themeArg !== 'dark' && themeArg !== 'light') {
    throw new UsageError(`--theme takes dark or light, not ${themeArg ?? 'nothing'}`)
  }
  const theme = themeArg
  mkdirSync(out, { recursive: true })

  const loaded = (await import(pathToFileURL(entry).href)) as { previews?: readonly Preview[]; hooksDir?: string }
  if (loaded.previews === undefined || loaded.previews.length === 0) {
    throw new UsageError(`${entryArg} exports no previews`)
  }
  const hooksDir = resolve(dirname(entry), loaded.hooksDir ?? '.')
  const browser = browserPath()

  for (const preview of loaded.previews) {
    const units = UNITS[preview.surface]
    const tree = preview.render(elementTable())
    const modules = new Set<string>()
    findClientModules(tree, modules)
    const clients = new Map<string, (props: unknown, surface: unknown) => unknown>()
    for (const module of modules) {
      const imported = (await import(pathToFileURL(join(hooksDir, module)).href)) as { default?: (props: unknown, surface: unknown) => unknown }
      if (imported.default !== undefined) {
        clients.set(module, imported.default)
      }
    }
    const ctx: Context = { units, colors: THEME_COLORS[theme], surface: preview.surface, hooksDir, clients }
    const widthPx = Math.round(preview.bodyColumns * units.column)
    const heightPx = Math.round(preview.bodyRows * units.line)
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escape(preview.name)}</title>
<style>html,body{margin:0;background:${ctx.colors.bg};color-scheme:${theme}}*{box-sizing:border-box}</style></head>
<body><div style="width:${widthPx}px;height:${heightPx}px;overflow:hidden;display:flex;flex-direction:column;font-family:${units.font};font-size:${units.sizes.body}px">${render(tree, ctx)}</div></body></html>`
    const slug = preview.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const htmlPath = join(out, `${slug}.html`)
    writeFileSync(htmlPath, html)
    if (browser === undefined) {
      console.log(`${preview.name}: ${htmlPath} (no Chrome or Edge found: set CHROME_PATH, or open the HTML in a browser)`)
      continue
    }
    const pngPath = join(out, `${slug}.png`)
    execFileSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        // Drawings pick their palette by prefers-color-scheme, which otherwise follows the OS.
        ...(theme === 'dark' ? ['--force-dark-mode', '--blink-settings=preferredColorScheme=0'] : ['--blink-settings=preferredColorScheme=1']),
        `--screenshot=${pngPath}`,
        `--window-size=${widthPx},${heightPx}`,
        pathToFileURL(htmlPath).href,
      ],
      { stdio: 'ignore', timeout: 60_000 },
    )
    console.log(`${preview.name}: ${pngPath}`)
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof UsageError ? `claude-cosmetics preview: ${error.message}` : error)
  process.exit(1)
})
