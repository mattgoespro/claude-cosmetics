# claude-cosmetics

Styled controls for Claude Code plugins, drawn as SVG and copied into your plugin as source. Includes a preview command that renders your plugin's UI to PNG.

[![build](https://img.shields.io/github/actions/workflow/status/mattgoespro/claude-cosmetics/ci.yml?branch=main&label=build)](https://github.com/mattgoespro/claude-cosmetics/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/claude-cosmetics?label=npm)](https://www.npmjs.com/package/claude-cosmetics)
[![downloads](https://img.shields.io/npm/dm/claude-cosmetics?label=downloads)](https://www.npmjs.com/package/claude-cosmetics)

![A checklist plugin pane drawn with claude-cosmetics, as rendered by its preview command: a progress bar, an input, and four rows with checkboxes and delete buttons](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/checklist-desktop.png)

The Claude Code desktop app draws every `Button` a plugin renders as the same native button, and a plugin can't choose its font. claude-cosmetics gets around both. Each control is an `Svg` picture with a second, highlighted picture shown on hover, and a transparent `Client` laid over the top takes the click. On the terminal, VS Code, and mobile, the same view function draws ordinary `Button`s instead.

## Why use it

A plugin that wants its own look on desktop has two options without this kit:

- **Engine `Button`s**: they work on every surface, and on desktop they all look the same.
- **Your own `Client` module drawing `Box` and `Text`**: you control layout but not fonts, and you write the click handling, keyboard handling, and terminal fallback yourself.

With claude-cosmetics, you write one view function and get drawn controls on desktop, engine `Button`s everywhere else, test helpers for both, and PNGs of the result before you load the plugin. In the one side-by-side build so far, the preview caught a long row label overflowing on the terminal before the plugin ran in Claude Code.

It does not style the terminal UI, and it isn't a runtime library. A plugin's hooks module can only load files from inside the plugin folder, so you copy the source in and own it, the way you would with [shadcn/ui](https://ui.shadcn.com).

## Usage

A view function picks its variant from the surface and draws either a drawn button or an engine `Button`:

```tsx
import { drawnButton, drawnOf, type Table, type Variant } from './drawn'
import { buttonArt } from './art'

export function addButton(table: Table, variant: Variant, onAdd: () => void) {
  const drawn = drawnOf(table, variant)
  if (drawn === undefined) {
    return <table.Button key="add" hotkey="a" label="Add one" onPress={onAdd} />
  }
  return drawnButton(drawn, {
    key: 'drawn-add',
    clientKey: 'add',
    drawing: buttonArt({ label: 'Add one', isPrimary: true, isLit: false }),
    litDrawing: buttonArt({ label: 'Add one', isPrimary: true, isLit: true }),
    alt: 'Add one',
    message: 'add',
  })
}
```

A click on the drawn button posts `'add'` to your hooks module's `ui.message` handler. `buttonArt` is your own drawing, built with `svgOf` and `text` from `svg.ts`. The full version of this pane, including state, the `ui.message` handler, and tests on desktop and terminal, is in [`example/hooks/`](https://github.com/mattgoespro/claude-cosmetics/tree/main/example/hooks).

## Install

claude-cosmetics isn't on npm yet. Until it is, run the CLI from GitHub. You need Node.js 20 or later.

```sh
npx github:mattgoespro/claude-cosmetics add drawn svg --dir my-plugin/hooks
```

This copies `drawn.tsx` and `svg.ts` into `my-plugin/hooks/`, along with `overlay.ts` and `measure.ts`, which they need. Pass `--all` for every file. Each file starts with a version line, so you can tell later which release you copied.

| File | What it gives you |
| --- | --- |
| `drawn.tsx` + `overlay.ts` | `drawnButton`, and `variantOf` / `drawnOf` for choosing between drawn and engine controls |
| `svg.ts` | `svgOf` and `text` for building drawings, light and dark palettes, font stacks |
| `measure.ts` | `fitSegoe` and `fitMono` for truncating text to a width |
| `units.ts` | Pane columns and rows converted to pixels |
| `testing.ts` | `click`, `alts`, `isDrawn`, and `keysOf` for `claude plugin test` |

To type-check your plugin, you need `claude-code.d.ts` from Claude Code's plugin-authoring skill. This repository doesn't ship it.

## Preview

```sh
npx github:mattgoespro/claude-cosmetics preview my-plugin/preview.tsx --out previews
```

`preview.tsx` exports a list of sample states, each one calling your view function with fixed data. Copy [`example/preview.tsx`](https://github.com/mattgoespro/claude-cosmetics/blob/main/example/preview.tsx) to start. Your view has to be a pure function of its props, because the preview runs it outside Claude Code.

The command writes an HTML file per state, plus a PNG when Chrome or Edge is installed. Set `CHROME_PATH` to use another browser, and add `--theme light` for the light theme.

The preview approximates the desktop app. Use it to catch clipping, overlap, and unreadable text, not to check exact pixel positions.

## Status

Version 0.2.0, with one maintainer. Tested on Claude Code 2.1.326 and 2.1.334 in the desktop app on Windows, where the pixel sizes in `units.ts` were measured. macOS and Linux haven't been checked. If drawings come out scaled or misaligned there, [open an issue](https://github.com/mattgoespro/claude-cosmetics/issues) with a screenshot.

Claude Code's plugin UI API is new and may change between releases. CI runs every kit file through the CLI and the preview on each push.

## Docs, example, and agent skill

- [`docs/`](https://github.com/mattgoespro/claude-cosmetics/tree/main/docs): a component gallery with a live preview of each piece in both themes. Build it with `npm install`, then `npm run docs`, then `npm run docs:serve`, and open `http://localhost:4178`.
- [`example/`](https://github.com/mattgoespro/claude-cosmetics/tree/main/example): a complete counter plugin built with the kit, with tests.
- [`skill/SKILL.md`](https://github.com/mattgoespro/claude-cosmetics/blob/main/skill/SKILL.md): instructions for Claude to build a plugin with the kit. Copy it to `~/.claude/skills/claude-cosmetics/SKILL.md` to use it.

claude-cosmetics is an independent project and isn't affiliated with or endorsed by Anthropic. Claude and Claude Code are trademarks of Anthropic.

## License

[MIT](https://github.com/mattgoespro/claude-cosmetics/blob/main/LICENSE)
