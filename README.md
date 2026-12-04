# claude-cosmetics

Drawn, styled controls for Claude Code plugins (mods), plus a preview that renders your mod's UI to PNG.

On the desktop app, every `Button` a mod draws comes out as the same native button, and a mod can't pick its font. claude-cosmetics draws controls as Svg pictures, gives each one a lit twin for hover, and lays an invisible Client over it to take the press. On the terminal and other surfaces, the same view falls back to engine Buttons with hotkeys.

## Why you copy files in, not import them

A mod's hooks module only loads files inside the plugin folder, and only through static `import` declarations. It can't reach `node_modules`. So, like shadcn/ui, claude-cosmetics gives you source files that you copy into your mod and own from then on.

## Use

```
npx claude-cosmetics add drawn svg --dir my-mod/hooks
```

This copies `drawn.tsx`, plus `overlay.ts`, `svg.ts` and `measure.ts`, which it depends on. Run `npx claude-cosmetics list` to see every file.

| File | For |
| --- | --- |
| `drawn.tsx` + `overlay.ts` | `drawnButton` (styled controls on desktop), and `variantOf` / `drawnOf` (which surface variant to draw) |
| `svg.ts` | `svgOf`, `text`, the app and dark palettes, font stacks |
| `measure.ts` | `fitSegoe`, `fitMono`, text widths, ink centring |
| `units.ts` | pane cells and lines to pixels |
| `testing.ts` | `click`, `alts`, `isDrawn`, `keysOf` for `claude plugin test` |

Look at what you built:

```
npx claude-cosmetics preview my-mod/preview.tsx --out previews --theme light
```

`preview.tsx` exports `hooksDir` and `previews`, each a sample state drawn with your view. [`example/preview.tsx`](example/preview.tsx) is the template. The script writes HTML and, when Chrome or Edge is installed, a PNG for each state. Set `CHROME_PATH` if neither is found.

## Example

[`example/`](example/) is a complete counter mod built with the kit. It has drawn buttons on desktop, engine Buttons elsewhere, and tests on both surfaces.

```
claude plugin validate example
claude plugin test example
```

Type-checking a mod needs `claude-code.d.ts`, which ships with Claude Code's plugin-authoring skill. This repository doesn't include it.

## Agent skill

[`skill/SKILL.md`](skill/SKILL.md) walks Claude through building a mod with the kit: the steps, the rules the engine enforces, and the preview loop. Copy it into `~/.claude/skills/claude-cosmetics/SKILL.md` so Claude uses it when you ask for a styled mod.

## Compatibility

Tested on Claude Code 2.1.326 and 2.1.334, desktop on Windows. Pixel sizes in `units.ts` were measured there. If your drawings come out scaled or misaligned on macOS or Linux, please open an issue with a screenshot.

claude-cosmetics is an independent project, not made or endorsed by Anthropic. Claude and Claude Code are trademarks of Anthropic.

## License

MIT
