# claude-cosmetics

[![build](https://img.shields.io/github/actions/workflow/status/mattgoespro/claude-cosmetics/ci.yml?branch=main&label=build)](https://github.com/mattgoespro/claude-cosmetics/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/claude-cosmetics?label=npm)](https://www.npmjs.com/package/claude-cosmetics)
[![downloads](https://img.shields.io/npm/dm/claude-cosmetics?label=downloads)](https://www.npmjs.com/package/claude-cosmetics)

Give your Claude Code plugin a custom look. claude-cosmetics adds styled buttons, text and drawings to your plugin's panes in the desktop app, keeps them working in the terminal, and lets you preview your plugin's UI as images before you load it.

![A checklist pane built with claude-cosmetics, with a progress bar, an input, and rows with checkboxes and delete buttons](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/checklist-desktop.png)

## What you can do with it

- **Style your buttons**: design your own buttons, with a hover state, instead of the desktop app's standard ones
- **Use your own typefaces and graphics**: draw text, icons, progress bars and other shapes in your choice of font and colour
- **Match the theme**: use colours that switch with the app's light and dark themes
- **Fit long text**: shorten labels with an ellipsis so they fit the pane
- **Work everywhere**: your plugin shows the styled version in the desktop app and standard controls in the terminal, VS Code and on mobile, from the same code
- **Test it**: click and check your styled controls in your plugin's tests
- **Preview it**: see your plugin's UI as images, in light and dark, without opening Claude Code

## Requirements

- Claude Code, tested on versions 2.1.326 and 2.1.334 on Windows
- Node.js 20 or later

## Installation

From your plugin's folder, run:

```sh
npx github:mattgoespro/claude-cosmetics add --all --dir hooks
```

This copies the kit's files into your plugin's `hooks` folder. They become part of your plugin, so it has no extra dependency to install, and you can change the files to suit your design. Run the command again to update them to the latest version. This overwrites the copied files, including any changes you made to them.

To add only the parts you need, list them instead of `--all`. See what's available with:

```sh
npx github:mattgoespro/claude-cosmetics list
```

## Previewing your UI

```sh
npx github:mattgoespro/claude-cosmetics preview preview.tsx
```

This renders each state listed in your `preview.tsx` to a PNG image in a `.preview` folder, so you can check layout and text before loading the plugin. Add `--theme light` for the light theme. PNGs need Chrome or Edge installed; without either, you get HTML files to open in a browser.

To write `preview.tsx`, start from the [example preview file](https://github.com/mattgoespro/claude-cosmetics/blob/main/example/preview.tsx).

## License

[MIT](https://github.com/mattgoespro/claude-cosmetics/blob/main/LICENSE). claude-cosmetics is an independent project and isn't affiliated with or endorsed by Anthropic.
