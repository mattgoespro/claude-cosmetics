<h1 align="center">claude-cosmetics</h1>

<p align="center">
  Custom-styled UI for Claude Code plugins<br><br>
  <a href="https://github.com/mattgoespro/claude-cosmetics/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/mattgoespro/claude-cosmetics/ci.yml?branch=main&label=build" alt="build"></a>
  <a href="https://www.npmjs.com/package/claude-cosmetics"><img src="https://img.shields.io/npm/v/claude-cosmetics?label=npm" alt="npm"></a>
  <a href="https://www.npmjs.com/package/claude-cosmetics"><img src="https://img.shields.io/npm/dm/claude-cosmetics?label=downloads" alt="downloads"></a>
</p>

<p align="center">
  <a href="#buttons">Components</a> •
  <a href="#installation">Installation</a> •
  <a href="#previewing-your-ui">Preview</a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/checklist-desktop.png" width="375" alt="A checklist pane styled with claude-cosmetics">
</p>

### Buttons

Buttons in your own style, with a hover state, in place of the desktop app's standard buttons.

![Primary, outline, ghost and delete buttons](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/button-tones.png)

### Icon buttons and checkboxes

Small controls for toolbars and lists.

![Icon buttons](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/button-icon.png)

![Checkbox rows](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/button-checkbox.png)

### Text and fonts

Headings, labels and code in the typeface, size and weight you pick.

![Text in several fonts and weights](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/svg-fonts.png)

### Theme colours

Colours that switch with Claude Code's light and dark themes.

![Colour swatches](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/palette-app.png)

### Text that fits

Long labels are shortened with an ellipsis so they fit the pane.

![Labels shortened to fit](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/fit-segoe.png)

### Every surface

The same plugin draws styled controls in the desktop app and standard ones in the terminal.

| Desktop app | Terminal |
| --- | --- |
| ![Counter with styled buttons](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/variant-desktop.png) | ![Counter with plain buttons](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/variant-terminal.png) |

## Installation

Requires Node.js 20 or later. From your plugin's folder, run:

```sh
npx github:mattgoespro/claude-cosmetics add --all --dir hooks
```

This copies the kit into your plugin's `hooks` folder, where your plugin imports it. The files are yours to edit. Running the command again updates them and overwrites your edits.

## Previewing your UI

```sh
npx github:mattgoespro/claude-cosmetics preview preview.tsx
```

Renders each state in your `preview.tsx` to a PNG, so you can check your UI before loading the plugin. Add `--theme light` for the light theme. Needs Chrome or Edge. To write `preview.tsx`, start from the [example preview file](https://github.com/mattgoespro/claude-cosmetics/blob/main/example/preview.tsx).

## Compatibility

Tested with Claude Code 2.1.326 and 2.1.334 on Windows.

## License

[MIT](https://github.com/mattgoespro/claude-cosmetics/blob/main/LICENSE). claude-cosmetics is an independent project and isn't affiliated with or endorsed by Anthropic.
