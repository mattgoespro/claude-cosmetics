<h1 align="center">Claude Cosmetics</h1>

<p align="center">
  Editable UI components you install into your Claude Code plugin<br>to build your own buttons, text and colours in Claude's interface.<br><br>
  <a href="https://github.com/mattgoespro/claude-cosmetics/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/mattgoespro/claude-cosmetics/ci.yml?branch=main&label=build" alt="build"></a>
  <a href="https://www.npmjs.com/package/claude-cosmetics"><img src="https://img.shields.io/npm/v/claude-cosmetics?label=npm" alt="npm"></a>
  <a href="https://www.npmjs.com/package/claude-cosmetics"><img src="https://img.shields.io/npm/dm/claude-cosmetics?label=downloads" alt="downloads"></a>
</p>

<p align="center">
  <a href="#components">Components</a> •
  <a href="#installation">Installation</a> •
  <a href="#previewing-your-ui">Preview</a>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/checklist-desktop.png"><img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/checklist-desktop-light.png" width="375" alt="A checklist pane styled with claude-cosmetics"></picture>
</p>

## Components

<table>
<tr>
<td width="50%" valign="top">
<h3>Buttons</h3>
<p>Buttons in your own style, with a hover state, in place of the desktop app's standard buttons.</p>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/button-tones.png"><img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/button-tones-light.png" alt="Primary, outline, ghost and delete buttons"></picture>
</td>
<td width="50%" valign="top">
<h3>Icon buttons and checkboxes</h3>
<p>Small controls for toolbars and lists.</p>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/button-icon.png"><img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/button-icon-light.png" alt="Icon buttons"></picture><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/button-checkbox.png"><img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/button-checkbox-light.png" alt="Checkbox rows"></picture>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3>Text and fonts</h3>
<p>Headings, labels and code in the typeface, size and weight you pick.</p>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/svg-fonts.png"><img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/svg-fonts-light.png" alt="Text in several fonts and weights"></picture>
</td>
<td width="50%" valign="top">
<h3>Theme colours</h3>
<p>Colours that switch with Claude Code's light and dark themes.</p>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/palette-app.png"><img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/palette-app-light.png" alt="Colour swatches"></picture>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3>Text that fits</h3>
<p>Long labels are shortened with an ellipsis so they fit the pane.</p>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/fit-segoe.png"><img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/fit-segoe-light.png" alt="Labels shortened to fit"></picture>
</td>
<td width="50%" valign="top">
<h3>Every surface</h3>
<p>Styled controls in the desktop app, standard ones in the terminal.</p>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/variant-desktop.png"><img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/variant-desktop-light.png" alt="Counter with styled buttons"></picture><br>
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/variant-terminal.png"><img src="https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/variant-terminal-light.png" alt="Counter with plain buttons"></picture>
</td>
</tr>
</table>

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
