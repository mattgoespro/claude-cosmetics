# claude-cosmetics

Drawn, styled controls for Claude Code plugins (mods), plus a preview that renders your mod's UI to PNG.

[![build](https://img.shields.io/github/actions/workflow/status/mattgoespro/claude-cosmetics/ci.yml?branch=main&label=build)](https://github.com/mattgoespro/claude-cosmetics/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/claude-cosmetics?label=npm)](https://www.npmjs.com/package/claude-cosmetics)
[![downloads](https://img.shields.io/npm/dm/claude-cosmetics?label=downloads)](https://www.npmjs.com/package/claude-cosmetics)

On the desktop app, every `Button` a mod draws comes out as the same native button, and a mod can't pick its font. claude-cosmetics draws controls as Svg pictures. Each one gets a lit twin shown on hover, and an invisible Client laid over it takes the press. On the terminal and other surfaces, the same view falls back to engine Buttons with hotkeys.

## Why you copy files in instead of importing them

A mod's hooks module loads only files inside the plugin folder, and only through static `import` declarations. It can't reach `node_modules`. So, like shadcn/ui, claude-cosmetics gives you source files: its CLI copies them into your mod, and you own them from then on. Each copied file keeps a version header, so a later diff shows which release it came from.

## Install

```
npx claude-cosmetics add drawn svg --dir my-mod/hooks
```

This copies `drawn.tsx` and `svg.ts`, plus `overlay.ts` and `measure.ts`, which they depend on. Use `--all` to copy every file, and `npx claude-cosmetics list` to see them.

| File | For |
| --- | --- |
| `drawn.tsx` + `overlay.ts` | `drawnButton` (styled controls on desktop), and `variantOf` / `drawnOf` (which surface variant to draw) |
| `svg.ts` | `svgOf`, `text`, the app and dark palettes, font stacks |
| `measure.ts` | `fitSegoe`, `fitMono`, text widths, ink centring |
| `units.ts` | Pane cells and lines to pixels |
| `testing.ts` | `click`, `alts`, `isDrawn` and `keysOf` for `claude plugin test` |

## Preview

```
npx claude-cosmetics preview my-mod/preview.tsx --out previews --theme light
```

`preview.tsx` exports `hooksDir` and `previews`, each a sample state drawn with your mod's view. [`example/preview.tsx`](example/preview.tsx) is the template. The script writes an HTML file per state and, when Chrome or Edge is installed, a PNG. Set `CHROME_PATH` if neither is found. The view has to be a pure function of its props for the preview to run it outside the engine.

## Example

[`example/`](example/) is a complete counter mod built with the kit. It has drawn buttons on desktop, engine Buttons everywhere else, and tests on both surfaces.

```
claude plugin validate example
claude plugin test example
```

Type-checking a mod needs `claude-code.d.ts`, which comes with Claude Code's plugin-authoring skill. This repository doesn't include it.

## Docs

[`docs/`](docs/) is a component showcase in the style of shadcn/ui. It has a live preview of every piece in both themes, the code behind it, and the install command.

```
npm install
npm run docs
npm run docs:serve
```

Then open http://localhost:4178.

## Agent skill

[`skill/SKILL.md`](skill/SKILL.md) walks Claude through building a mod with the kit: the steps, the rules the engine enforces, and the preview loop. Copy it to `~/.claude/skills/claude-cosmetics/SKILL.md`, and Claude will use it when you ask for a styled mod.

## Compatibility

Tested on Claude Code 2.1.326 and 2.1.334, on the desktop app on Windows. The pixel sizes in `units.ts` were measured there. If drawings come out scaled or misaligned on macOS or Linux, please open an issue with a screenshot.

claude-cosmetics is an independent project, not made or endorsed by Anthropic. Claude and Claude Code are trademarks of Anthropic.

## License

[MIT](LICENSE)
