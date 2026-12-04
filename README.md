# claude-cosmetics

[![build](https://img.shields.io/github/actions/workflow/status/mattgoespro/claude-cosmetics/ci.yml?branch=main&label=build)](https://github.com/mattgoespro/claude-cosmetics/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/claude-cosmetics?label=npm)](https://www.npmjs.com/package/claude-cosmetics)
[![downloads](https://img.shields.io/npm/dm/claude-cosmetics?label=downloads)](https://www.npmjs.com/package/claude-cosmetics)

A UI kit for Claude Code plugins. It gives a plugin's panes custom-styled buttons and text in the desktop app, falls back to standard controls in the terminal and other surfaces, and renders previews of your plugin's UI as images.

![A checklist pane built with claude-cosmetics, with a progress bar, an input, and rows with checkboxes and delete buttons](https://raw.githubusercontent.com/mattgoespro/claude-cosmetics/main/docs/images/checklist-desktop.png)

## Components

- **Drawn buttons**: custom-styled buttons with a hover state
- **Drawings and text**: SVG drawing helpers with real typefaces
- **Palettes**: colours that follow the light and dark themes
- **Text fitting**: truncates labels to fit the space available
- **Surface variants**: draws styled controls on desktop and standard controls everywhere else
- **Units**: converts pane columns and rows to pixels
- **Test helpers**: press and inspect drawn controls in plugin tests
- **Preview**: renders your plugin's UI to PNG in both themes

## Installation

Requires Node.js 20 or later.

```sh
npx github:mattgoespro/claude-cosmetics add --all --dir my-plugin/hooks
```

This copies the kit's source files into your plugin's `hooks` folder, where your plugin can import them. The files become part of your plugin, so you can edit them freely. To copy only some files, name them instead of passing `--all` (`list` shows the names); any files they depend on are copied too.

To preview your plugin's UI:

```sh
npx github:mattgoespro/claude-cosmetics preview my-plugin/preview.tsx
```

## License

[MIT](https://github.com/mattgoespro/claude-cosmetics/blob/main/LICENSE). claude-cosmetics is an independent project and isn't affiliated with or endorsed by Anthropic.
