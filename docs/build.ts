/**
 * Builds the claude-cosmetics docs site into ./site:
 *   1. renders every story in stories.ts with the kit's own scripts/preview.ts, once per theme;
 *   2. turns each rendered pane into a live frame (hover twins work, palette pinned to the theme);
 *   3. writes index.html: shadcn-style docs pages whose previews are those frames.
 *
 *   npm run docs    (from the repository root)
 */
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { CELL_CSS_PX, LINE_CSS_PX, XS_CSS_PX } from 'kit/units'
import { PALETTES } from 'kit/svg'

import { type Story, STORIES } from './stories'

const HERE = dirname(fileURLToPath(import.meta.url))
const KIT = join(HERE, '..')
const TSX = join(dirname(createRequire(import.meta.url).resolve('tsx/package.json')), 'dist', 'cli.mjs')
const SITE = join(HERE, 'site')
const read = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')

// ---- 1. Render every story with the kit's preview, in both themes ----------------------------

// Clear what is inside, not the folder itself: a local server may hold it open.
mkdirSync(SITE, { recursive: true })
for (const name of readdirSync(SITE)) rmSync(join(SITE, name), { recursive: true, force: true })
for (const theme of ['dark', 'light'] as const) {
  const out = join(SITE, 'frames', theme)
  execFileSync(process.execPath, [TSX, '--tsconfig', join(HERE, 'tsconfig.json'), `${KIT}/scripts/preview.ts`, join(HERE, 'stories.ts'), '--out', out, '--theme', theme], { stdio: 'inherit' })

  // ---- 2. Make each rendered pane a live frame ----
  for (const name of readdirSync(out)) {
    if (name.endsWith('.png')) {
      rmSync(join(out, name))
      continue
    }
    const html = read(join(out, name))
      // drawnButton's lit twin is the only Box drawn with display:none: show it on hover, as the desktop does.
      .replaceAll('<div style="display:none;', '<div class="lit" style="display:none;')
      // The app palette picks light or dark by media query; pin it to this frame's theme.
      .replaceAll('@media (prefers-color-scheme: light)', theme === 'light' ? '@media all' : '@media not all')
      .replace('</head>', '<style>div:hover>.lit{display:flex!important}div:has(>.lit){cursor:pointer}html,body{overflow:hidden}</style></head>')
    writeFileSync(join(out, name), html)
  }
}

// ---- Helpers: escaping, highlighting, building blocks ----------------------------------------

const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const KEYWORDS = new Set('import export from const let var function return if else for of in new type interface as async await readonly true false undefined null typeof keyof extends default switch case break throw try catch'.split(' '))
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w.]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([\s\S])/g

function highlight(code: string, lang: string): string {
  if (lang === 'powershell' || lang === 'text') {
    return code.split('\n').map(line => (line.startsWith('#') ? `<span class="c">${esc(line)}</span>` : esc(line))).join('\n')
  }
  let out = ''
  for (const m of code.matchAll(TOKEN)) {
    const [all, comment, str, tag, num, word] = m
    const next = code[(m.index ?? 0) + all.length]
    if (comment) out += `<span class="c">${esc(comment)}</span>`
    else if (str) out += `<span class="s">${esc(str)}</span>`
    else if (tag) out += `&lt;${tag.startsWith('</') ? '/' : ''}<span class="t">${esc(tag.replace(/^<\/?/, ''))}</span>`
    else if (num) out += `<span class="n">${num}</span>`
    else if (word) out += KEYWORDS.has(word) ? `<span class="k">${word}</span>` : next === '(' ? `<span class="f">${word}</span>` : /^[A-Z]/.test(word) ? `<span class="t">${word}</span>` : word
    else out += esc(all)
  }
  return out
}

// Story and kit files as a mod would hold them: kit pieces sit beside the file that imports them.
function tidy(code: string): string {
  return code
    .replaceAll(/from 'kit\//g, "from './")
    .replaceAll("'../../example/hooks/view'", "'./view'")
    .replaceAll("'../blocks/checklist/view'", "'./view'")
    .trim()
}

function code(text: string, { file, lang = 'tsx' }: { file?: string; lang?: string } = {}): string {
  const lines = text.trim().split('\n').length
  return `<figure class="code${lines > 22 ? ' long' : ''}">${file ? `<figcaption><span class="file">${esc(file)}</span></figcaption>` : ''}<button class="copy" aria-label="Copy code">Copy</button><pre><code>${highlight(text.trim(), lang)}</code></pre>${lines > 22 ? '<button class="expand">Expand</button>' : ''}</figure>`
}

const storyOf = (id: string): Story => {
  const story = STORIES.find(one => one.id === id)
  if (story === undefined) throw new Error(`no story ${id}`)
  return story
}

// A pane's pixel size, as preview.ts lays it out.
function paneSize(story: Story): [number, number] {
  return story.surface === 'desktop' ? [Math.round(story.bodyColumns * 7.5), story.bodyRows * 20] : [Math.round(story.bodyColumns * 8.4), story.bodyRows * 17]
}

let previewCount = 0
function preview(id: string, { title = 'Pane', note = '' }: { title?: string; note?: string } = {}): string {
  const story = storyOf(id)
  const [w, h] = paneSize(story)
  const n = previewCount++
  return `<div class="cp" data-tabs>
  <div class="tabs" role="tablist"><button role="tab" aria-selected="true" data-tab="p${n}">Preview</button><button role="tab" aria-selected="false" data-tab="c${n}">Code</button></div>
  <div class="panel stage" data-panel="p${n}">
    <div class="pane" style="width:${w}px">
      <div class="pane-bar"><span class="dots"><i></i><i></i><i></i></span><span class="pane-title">${esc(title)}</span><span class="badge">${story.surface} · ${story.bodyColumns}×${story.bodyRows}</span></div>
      <iframe loading="lazy" title="${esc(title)} preview" data-frame="${id}" width="${w}" height="${h}"></iframe>
    </div>
    ${note ? `<p class="stage-note">${note}</p>` : ''}
  </div>
  <div class="panel" data-panel="c${n}" hidden>${code(tidy(read(join(HERE, 'stories', story.file))), { file: story.file })}</div>
</div>`
}

const h2 = (text: string) => `<h2 id="${slug(text)}">${text}</h2>`
const h3 = (text: string) => `<h3 id="${slug(text)}">${text}</h3>`
const table = (head: string[], rows: string[][]) =>
  `<div class="scroll"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const c = (s: string) => `<code>${esc(s)}</code>`
const steps = (items: [string, string][]) => `<ol class="steps">${items.map(([t, b]) => `<li><h3 id="${slug(t)}">${t}</h3>${b}</li>`).join('')}</ol>`

function install(files: string[]): string {
  const cmd = `npx claude-cosmetics add ${files.map(f => f.replace(/\.tsx?$/, '')).join(' ')} --dir <mod>/hooks`
  return `${h2('Installation')}<div class="cp" data-tabs><div class="tabs" role="tablist"><button role="tab" aria-selected="true" data-tab="ic${previewCount}">Command</button><button role="tab" aria-selected="false" data-tab="im${previewCount}">Manual</button></div>
<div class="panel" data-panel="ic${previewCount}">${code(cmd, { lang: 'powershell' })}</div>
<div class="panel" data-panel="im${previewCount++}" hidden><p>Copy these files from ${c('kit/')} into the mod's ${c('hooks/')} folder, unchanged. Each keeps its version header, so a later diff shows which kit release it came from.</p><ul class="files">${files.map(f => `<li>${c(f)}</li>`).join('')}</ul></div></div>`
}

// Markdown-ish: **bold** and `code` in the kit's own SKILL.md bullets.
const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>')

function paletteVars(source: string): Record<string, string> {
  return Object.fromEntries([...source.matchAll(/--(\w+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]))
}

const swatch = (v: string) => `<span class="sw" style="background:${v}"></span>${c(v)}`

// ---- 3. Pages -------------------------------------------------------------------------------

type Page = { id: string; group: string; title: string; lead: string; body: string }

const skill = read(`${KIT}/skill/SKILL.md`)
const rules = skill.split('## Rules the engine enforces')[1]!.split('\n## ')[0]!.trim().split('\n').filter(l => l.startsWith('- ')).map(l => l.slice(2))
const appVars = paletteVars(PALETTES.app.split('@media')[0]!)
const appLight = paletteVars(PALETTES.app.split('@media')[1]!)
const darkVars = paletteVars(PALETTES.dark)

const PAGES: Page[] = [
  {
    id: 'introduction',
    group: 'Getting Started',
    title: 'Introduction',
    lead: 'Copyable UI pieces for Claude Code mods: styled desktop controls, SVG drawing helpers, text measurement, and a preview that renders a pane to PNG.',
    body: `${preview('block-checklist', { title: 'Checklist', note: 'A whole pane built with the kit. Hover the rows: each is a picture with a lit twin.' })}
<p>claude-cosmetics is not a library you import. A mod can only load files inside its own folder, so the package is a set of source files that its CLI copies into a mod's <code>hooks/</code> folder, where you own them. It also documents the rules the engine enforces on what they draw, and has a script that shows you the result.</p>
${h2('Why it exists')}
<p>The desktop app draws every <code>Button</code> as its own native button, whatever its props, and a mod cannot pick its font. A pane that wants a look of its own has to draw it: the kit's answer is a picture in an <code>Svg</code>, its lit twin shown on hover, and an invisible overlay <code>Client</code> on top that takes the press.</p>
<p>The same view has to work where Clients don't: the terminal, VS Code, mobile, and any surface where a Client has failed this session. The kit's variant helpers pick drawn pictures or engine Buttons from one pure view function.</p>
${h2('What is in it')}
<div class="grid">${[
      ['drawn-button', 'Drawn Button', 'A styled control: picture, hover twin, overlay.'],
      ['svg-text', 'Svg & Text', 'Build drawings with real type.'],
      ['palettes', 'Palettes', 'Colours that follow the theme, or stay dark.'],
      ['text-fitting', 'Text Fitting', 'Cut labels to a width before drawing them.'],
      ['surface-variants', 'Surface Variants', 'One view: drawn, terminal, or fallback.'],
      ['units', 'Units', 'Turn cells and lines into pixels.'],
      ['testing', 'Testing', 'Press drawn controls in plugin tests.'],
      ['preview-cli', 'Preview CLI', 'See a pane as PNG in both themes.'],
    ].map(([id, t, d]) => `<a class="card" href="#${id}"><strong>${t}</strong><span>${d}</span></a>`).join('')}</div>`,
  },
  {
    id: 'installation',
    group: 'Getting Started',
    title: 'Installation',
    lead: 'Copy the files a mod needs, keep its view pure, and wire the three surface variants. Use it alongside plugin-authoring, which covers events, state and loading.',
    body: steps([
      ['Copy the kit files', `<p>Copy the files into the mod's ${c('hooks/')} and leave them unchanged. ${c('add')} also copies the kit files they import, and ${c('--all')} copies every file.</p>${code('npx claude-cosmetics add drawn svg --dir <mod>/hooks', { lang: 'powershell' })}${table(['File', 'For'], [
        [c('drawn.tsx') + ' + ' + c('overlay.ts'), 'Styled controls on desktop (<code>drawnButton</code>) and the surface variant (<code>variantOf</code>, <code>drawnOf</code>). Always copy both.'],
        [c('svg.ts'), 'Building drawings: <code>svgOf</code>, <code>text</code>, the two palettes, the font stacks.'],
        [c('measure.ts'), 'Fitting text to a width: <code>fitMono</code>, <code>fitSegoe</code>, <code>segoeWidth</code>, ink centring.'],
        [c('units.ts'), "Turning the pane's cells and lines into pixels."],
        [c('testing.ts'), 'Test helpers: <code>click</code>, <code>alts</code>, <code>isDrawn</code>, <code>keysOf</code>.'],
      ])}`],
      ['Make the view a pure function', `<p>Export the pane from ${c('view.tsx')} as a function of its props. ${c('register.tsx')} reads state and passes plain values; the view reads nothing from ${c('$')}, so the preview can run it outside the engine.</p>${code(read(`${KIT}/example/hooks/view.tsx`), { file: 'hooks/view.tsx' })}`],
      ['Wire the surface variants', `<p>${c('variantOf')} picks the variant, a ${c('ui.fault')} hook drops to engine Buttons for the session, and ${c('ui.message')} acts only on overlay posts the mod draws.</p>${code(read(`${KIT}/example/hooks/register.tsx`), { file: 'hooks/register.tsx' })}`],
      ['Validate and type-check', `<p>Use the plugin-authoring tsconfig recipe unchanged: kit files import without extensions, so it needs no extra flags.</p>${code('claude plugin validate <mod>', { lang: 'powershell' })}`],
      ['Test on desktop and terminal', `<p>Press drawn controls with ${c('click(ui, clientKey)')} and engine Buttons with ${c('ui.press({ key })')}. See <a href="#testing">Testing</a>.</p>${code('claude plugin test <mod>', { lang: 'powershell' })}`],
    ]),
  },
  {
    id: 'preview-cli',
    group: 'Getting Started',
    title: 'Preview CLI',
    lead: "Render a mod's view to PNG with headless Chrome or Edge, so you can look at it before loading it into a session.",
    body: `${h2('Usage')}<p>Write ${c('<mod>/preview.tsx')} exporting ${c('hooksDir')} and ${c('previews')}, then run:</p>
${code('npx claude-cosmetics preview <mod>/preview.tsx --out <dir> --theme light', { lang: 'powershell' })}
${h2('Preview file')}<p>Each preview calls the mod's own draw function with sample data and the stand-in element table it is handed. Give it the states that matter: empty, busy, error, long names.</p>
${code(read(`${KIT}/example/preview.tsx`), { file: 'preview.tsx' })}
${h2('What it shows')}
<p>Elements become HTML with the same flex props, Svg sources are inlined as they are, and Client modules run once with a stand-in surface: no state, no events. Spacing units are measured approximations, so judge proportions, legibility and collisions, not exact pixels. Every preview on this site was rendered by it.</p>
${table(['Option', 'Default', 'Description'], [[c('--out <dir>'), c('<mod>/.preview'), 'Where the HTML and PNG files go.'], [c('--theme dark|light'), c('dark'), 'Which app theme to draw in.'], [c('CHROME_PATH'), 'Chrome or Edge', 'Browser to screenshot with, if neither is found.']])}`,
  },
  {
    id: 'rules',
    group: 'Getting Started',
    title: 'Engine Rules',
    lead: 'What the engine enforces on what a mod draws. Each one has cost an agent a failed run; read them before drawing.',
    body: `<ul class="rules">${rules.map(r => `<li>${inline(r)}</li>`).join('')}</ul>`,
  },
  {
    id: 'drawn-button',
    group: 'Components',
    title: 'Drawn Button',
    lead: 'A styled control on the desktop: a picture, its lit twin under the pointer, and an invisible Client over both that takes the press.',
    body: `${preview('button-demo', { title: 'Deploy' })}
${install(['drawn.tsx', 'overlay.ts', 'svg.ts', 'measure.ts'])}
${h2('Usage')}
${code(`import { drawnButton, drawnOf } from './drawn'

const drawn = drawnOf(table, variant)
if (drawn !== undefined) {
  return drawnButton(drawn, {
    key: 'drawn-deploy',
    clientKey: 'deploy',
    drawing: buttonArt({ label: 'Deploy', tone: 'primary', isLit: false }),
    litDrawing: buttonArt({ label: 'Deploy', tone: 'primary', isLit: true }),
    alt: 'Deploy',
    message: 'deploy',
  })
}`)}
<p>The picture is yours to draw. These demos share one ${c('art.ts')}, built from the kit's ${c('svgOf')}, ${c('text')} and ${c('segoeWidth')}:</p>
${code(tidy(read(join(HERE, 'stories', 'art.ts'))), { file: 'art.ts' })}
${h2('How it works')}
<ol class="layers"><li><strong>Picture.</strong> An ${c('Svg')} of the control at rest.</li><li><strong>Lit twin.</strong> The same picture lit, in a Box with ${c('display="none"')} and ${c("hover={{ display: 'flex' }}")}, laid over the first.</li><li><strong>Overlay.</strong> ${c('overlay.ts')}, a Client that draws nothing and posts ${c('message')} on a left press, or Enter or Space while focused. Its ${c('module')} path is a string literal, so ${c('overlay.ts')} sits beside ${c('drawn.tsx')}.</li></ol>
${code(read(`${KIT}/kit/overlay.ts`), { file: 'overlay.ts' })}
${h2('Examples')}
${h3('Tones')}${preview('button-tones', { title: 'Tones' })}
${h3('Icon')}${preview('button-icon', { title: 'Toolbar' })}
${h3('Checkbox row')}<p>A whole row can be the control. The label is cut with ${c('fitSegoe')} so it never runs under the next control.</p>${preview('button-checkbox', { title: 'Tasks' })}
${h2('API Reference')}
${h3('drawnButton')}
${table(['Prop', 'Type', 'Description'], [
      [c('key'), c('string?'), "The Box's key. Leave it out when a keyed parent holds several pieces that light together."],
      [c('clientKey'), c('string'), "The overlay Client's key: what a test clicks. Unique among the drawing's Clients."],
      [c('drawing'), c('Drawing'), 'The picture at rest.'],
      [c('litDrawing'), c('Drawing'), 'The same picture lit, shown while the pointer is over it.'],
      [c('alt'), c('string'), 'What a reader that cannot see the picture hears. Tests match on it too.'],
      [c('message'), c('JsonValue'), "Posted to the hooks module's <code>ui.message</code> on a press. Check it there before acting."],
    ])}
${h3('svg')}<p>${c('svg(drawn, drawing, alt)')} draws a ${c('Drawing')} as an ${c('Svg')} element at its own pixel size. Use it for pictures that are not controls.</p>`,
  },
  {
    id: 'svg-text',
    group: 'Components',
    title: 'Svg & Text',
    lead: 'Build drawings with real type: a mod cannot pick its font, so styled text is drawn in an Svg.',
    body: `${preview('svg-demo', { title: 'Deployments' })}
${install(['svg.ts', 'measure.ts'])}
${h2('Usage')}
${code(`import { svgOf, text, UI_FACE } from './svg'

const body = text({ x: 0, centerY: 12, content: 'DEPLOYMENTS', fill: 'var(--dim)', family: UI_FACE, sizePx: 11, weight: 700 })
const drawing = svgOf({ widthPx: 320, heightPx: 24, body, palette: 'app' })`)}
${h2('Examples')}
${h3('Ink centring')}<p>${c('dominant-baseline: central')} centres the em box, so a lower-case word sits low and a capital sits high. ${c('isInkCentered')} centres the glyphs' measured ink instead, so every label sits on the midline.</p>${preview('svg-ink', { title: 'Ink' })}
${h3('Font stacks')}<p>Fonts aren't bundled, so each stack falls back to faces Windows and macOS ship.</p>${preview('svg-fonts', { title: 'Fonts' })}
${h2('API Reference')}
${h3('svgOf')}${table(['Param', 'Type', 'Description'], [[c('widthPx'), c('number'), 'Width of the drawing. Size it from <a href="#units">innerWidthPx</a> so it never scales down.'], [c('heightPx'), c('number'), 'Height of the drawing.'], [c('body'), c('string'), 'SVG markup inside the root element.'], [c('palette'), c("'app' | 'dark'"), 'Which <a href="#palettes">palette</a> the CSS variables resolve to.']])}
<p>Returns a ${c('Drawing')}: ${c('{ source, widthPx, heightPx }')}. A source is capped at 131,072 characters, so split long content into several drawings.</p>
${h3('text')}${table(['Option', 'Type', 'Description'], [[c('x'), c('number'), 'Left edge, or the anchor point with <code>anchor</code>.'], [c('centerY'), c('number'), 'Vertical centre of the line.'], [c('content'), c('string'), 'The text. Escaped for you.'], [c('fill'), c('string'), 'A colour or palette variable, such as <code>var(--dim)</code>.'], [c('family'), c('string?'), 'Font stack. Defaults to <code>MONO</code>.'], [c('sizePx'), c('number?'), 'Defaults to 13.'], [c('weight'), c('number?'), 'Font weight.'], [c('anchor'), c("'end' | 'middle'"), 'Text anchor.'], [c('isInkCentered'), c('boolean?'), 'Segoe UI only: centre the ink, not the em box.']])}
${h3('Font stacks')}${table(['Constant', 'Stack'], [[c('UI_FACE'), c("'Segoe UI Variable Text', 'Segoe UI', system-ui, sans-serif")], [c('MONO'), c("'JetBrains Mono', 'Cascadia Code', Consolas, Menlo, monospace")], [c('SYMBOLS'), c("'Segoe UI Symbol', 'Apple Symbols', sans-serif")]])}`,
  },
  {
    id: 'palettes',
    group: 'Components',
    title: 'Palettes',
    lead: "A drawing's colours are CSS variables, so one source serves both themes. Two palettes: app, which follows the theme, and dark, which never changes.",
    body: `${preview('palette-app', { title: 'App palette', note: 'Switch the site theme to see the same drawing follow it.' })}
${install(['svg.ts'])}
${h2('Usage')}<p>Pick ${c("'app'")} for drawings on the pane's own background. A Box's ${c('backgroundColor')} cannot follow the app theme, so inside a filled Box use ${c("'dark'")} and keep that whole region dark.</p>
${code(`svgOf({ widthPx, heightPx, body, palette: 'app' })  // on the pane background
svgOf({ widthPx, heightPx, body, palette: 'dark' }) // inside a filled Box`)}
${h2('Examples')}${h3('Dark palette in a filled Box')}${preview('palette-dark', { title: 'Build' })}
${h2('Variables')}${table(['Variable', 'app · dark theme', 'app · light theme', 'dark'], Object.keys(appVars).map(k => [c(`--${k}`), swatch(appVars[k]!), swatch(appLight[k] ?? appVars[k]!), swatch(darkVars[k] ?? '')]))}`,
  },
  {
    id: 'text-fitting',
    group: 'Components',
    title: 'Text Fitting',
    lead: "Cut a label to its room before you draw it. An Svg can't wrap or ellipsize, and a drawing wider than its slot is scaled down, text and all.",
    body: `${preview('fit-segoe', { title: 'fitSegoe' })}
${install(['measure.ts'])}
${h2('Usage')}
${code(`import { fitMono, fitSegoe, segoeWidth } from './measure'

fitSegoe(label, { roomPx: 240, sizePx: 13 })         // proportional, from measured advance widths
fitMono(path, { roomPx: 240, advancePx: 12 * 0.6 })  // monospace: 0.6 x the font size
segoeWidth('Deploy', 13)                             // pixels, to size a button to its label`)}
${h2('Examples')}${h3('Monospace')}${preview('fit-mono', { title: 'fitMono' })}
${h2('API Reference')}${table(['Function', 'Returns', 'Description'], [
      [c('fitSegoe(content, { roomPx, sizePx })'), c('string'), 'The content, or as much as fits followed by an ellipsis, measured with Segoe UI advance widths.'],
      [c('fitMono(content, { roomPx, advancePx })'), c('string'), 'The same for a monospace face. Consolas advances 0.55em, most others 0.6em.'],
      [c('segoeWidth(content, sizePx)'), c('number'), 'Width in pixels. Unmeasured characters count wide, so text errs toward cutting early.'],
      [c('inkMiddleEm(content)'), c('number'), 'The middle of the glyphs\' ink in em, which <code>text({ isInkCentered })</code> uses.'],
    ])}`,
  },
  {
    id: 'surface-variants',
    group: 'Components',
    title: 'Surface Variants',
    lead: 'One pure view, drawn three ways: pictures on desktop, engine Buttons on the terminal, and engine Buttons anywhere a Client has failed.',
    body: `${preview('variant-desktop', { title: 'Counter' })}
${install(['drawn.tsx', 'overlay.ts'])}
${h2('Usage')}
${code(`const variant = variantOf({ surface: e.surface, isClientDown })
const drawn = drawnOf(table, variant)
if (drawn === undefined) {
  // client and button: engine Buttons, with a hotkey on the terminal
}`)}
${table(['Surface', 'isClientDown', 'variantOf', 'drawnOf'], [[c('desktop'), c('false'), c("'drawn'"), 'the desktop table'], [c('terminal'), c('false'), c("'client'"), c('undefined')], ['any other', c('false'), c("'button'"), c('undefined')], ['any', c('true'), c("'button'"), c('undefined')]])}
<p>${c('client')} only permits the mod's own Client modules where no engine element fits. A mod with none draws it as ${c('button')}.</p>
${h2('Examples')}
${h3('Terminal')}${preview('variant-terminal', { title: 'Counter' })}
${h3('Clients down')}<p>After a ${c('ui.fault')}, the desktop falls back to the engine's native Buttons for the rest of the session.</p>${preview('variant-down', { title: 'Counter' })}`,
  },
  {
    id: 'units',
    group: 'Components',
    title: 'Units',
    lead: 'The engine gives a pane its size in cells and lines only. These turn them into pixels for drawings, measured in the desktop app.',
    body: `${preview('units-narrow', { title: 'Ruler' })}
${install(['units.ts'])}
${h2('Usage')}
${code(`import { innerWidthPx, paneWidthPx } from './units'

const widthPx = innerWidthPx(paneWidthPx(props.bodyColumns))`)}
<p>Each value errs small, because a drawing wider than its slot is scaled down. If drawings come out scaled on another build or platform, measure again with a drawn ruler like this one.</p>
${h2('Examples')}${h3('Wide pane')}${preview('units-wide', { title: 'Ruler' })}
${h2('API Reference')}${table(['Name', 'Value', 'Description'], [
      [c('CELL_CSS_PX'), c(String(CELL_CSS_PX)), 'One <code>bodyColumns</code> cell across.'],
      [c('LINE_CSS_PX'), c(String(LINE_CSS_PX)), 'One body line down.'],
      [c('XS_CSS_PX'), c(String(XS_CSS_PX)), 'The <code>xs</code> spacing token across.'],
      [c('paneWidthPx(bodyColumns)'), c('number'), "The pane's width, at least 160."],
      [c('innerWidthPx(paneWidth)'), c('number'), 'Less <code>paddingX="sm"</code> on both sides and the border, at least 120.'],
      [c('linesFitting(bodyRows, linePx)'), c('number'), 'Drawn lines of <code>linePx</code> that fill the body.'],
    ])}`,
  },
  {
    id: 'testing',
    group: 'Components',
    title: 'Testing',
    lead: 'Helpers for claude plugin test that press drawn controls and read a drawn pane back as text.',
    body: `${install(['testing.ts'])}
${h2('Usage')}
${code(read(`${KIT}/example/hooks/register.test.tsx`), { file: 'hooks/register.test.tsx' })}
${h2('API Reference')}${table(['Function', 'Description'], [
      [c('click(ui, clientKey)'), 'A left click on an overlay Client. The up is sent only while the Client is still drawn, so a control that removes itself, like a delete, presses cleanly.'],
      [c('alts(ui)'), "Every Svg's alt text in drawing order: the readable account of a drawn pane."],
      [c('isDrawn(ui, pattern)'), "Whether any Svg's source or alt matches: for text drawn inside a picture."],
      [c('keysOf(ui, type, prefix)'), 'Keys of every Client, Button or Box whose key starts with the prefix.'],
    ])}`,
  },
  {
    id: 'counter',
    group: 'Blocks',
    title: 'Counter',
    lead: "The kit's example mod: a count drawn large and two drawn buttons, with engine Buttons on every other surface.",
    body: `${preview('block-counter', { title: 'Counter' })}${h2('Source')}${code(read(`${KIT}/example/hooks/view.tsx`), { file: 'hooks/view.tsx' })}${code(read(`${KIT}/example/hooks/art.ts`), { file: 'hooks/art.ts' })}`,
  },
  {
    id: 'checklist',
    group: 'Blocks',
    title: 'Checklist',
    lead: 'A side pane with an input, drawn checkbox rows with delete controls, and a progress summary. Built by an agent following the kit.',
    body: `${preview('block-checklist', { title: 'Checklist' })}${h2('Source')}${code(read(join(HERE, 'blocks/checklist/view.tsx')), { file: 'hooks/view.tsx' })}${code(read(join(HERE, 'blocks/checklist/art.ts')), { file: 'hooks/art.ts' })}`,
  },
]

// ---- 4. The site ----------------------------------------------------------------------------

const groups = [...new Set(PAGES.map(p => p.group))]
const nav = groups.map(g => `<div class="nav-group"><h4>${g}</h4>${PAGES.filter(p => p.group === g).map(p => `<a href="#${p.id}" data-nav="${p.id}">${p.title}</a>`).join('')}</div>`).join('')
const pages = PAGES.map((p, i) => {
  const prev = PAGES[i - 1]
  const next = PAGES[i + 1]
  return `<article class="page" id="page-${p.id}" data-page="${p.id}" hidden>
<div class="crumbs">Docs <span>›</span> ${p.group} <span>›</span> <b>${p.title}</b></div>
<h1>${p.title}</h1><p class="lead">${p.lead}</p>
${p.body}
<nav class="pager">${prev ? `<a href="#${prev.id}"><small>Previous</small>${prev.title}</a>` : '<span></span>'}${next ? `<a class="next" href="#${next.id}"><small>Next</small>${next.title}</a>` : ''}</nav>
</article>`
}).join('\n')

const shell = read(join(HERE, 'shell.html'))
  .replace('<!--NAV-->', () => nav)
  .replace('<!--PAGES-->', () => pages)
  .replace('/*PAGES_JSON*/', () => JSON.stringify(PAGES.map(p => ({ id: p.id, title: p.title, group: p.group }))))
mkdirSync(SITE, { recursive: true })
writeFileSync(join(SITE, 'index.html'), shell)
console.log(`site: ${join(SITE, 'index.html')} (${PAGES.length} pages, ${STORIES.length} stories x 2 themes)`)
