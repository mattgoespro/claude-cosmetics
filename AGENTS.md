# AGENTS.md

claude-cosmetics ships source files that users copy into Claude Code mods. `kit/` is the product. Everything else serves it: the CLI copies the files, the example proves they work, the docs show them, and the skill teaches Claude to use them.

## Kit files run inside a mod, not in Node

Each file in `kit/` ends up in some mod's `hooks/` folder and runs in the engine's hooks environment: no DOM, no Node, ES modules only. That gives every kit edit these constraints:

- Import other kit files as `./name`, with no file extension. The plugin-authoring tsconfig recipe that users copy has no `allowImportingTsExtensions`, and `claude plugin validate` warns on extensions.
- Use static `import` declarations only. A module holding `import()` does not load.
- `drawn.tsx` names `./overlay.ts` as a Client `module` string literal, which the engine reads from source before running anything. Keep the two files side by side and the path literal. The CLI copies `overlay.ts` with `drawn.tsx` for this reason, so a new kit file that names a Client module needs the same pairing in `bin/claude-cosmetics.mjs`.
- Line 1 of each kit file is its version header (`// claude-cosmetics <version> · tested on Claude Code ...`). Users diff against it, so bump it with `package.json` `version` on every release.

## A kit change lands in three places

1. Edit the file in `kit/`.
2. Copy it, unchanged, into `example/hooks/`. The example runs the kit as shipped, and its tests are the regression suite.
3. If the change alters a rule, step or API that `skill/SKILL.md` describes, update the skill. The docs site's Engine Rules page is generated from the skill's rules section.

Done when `claude plugin validate example` passes, `claude plugin test example` is green, and `npm run docs` builds. Then open the site with `npm run docs:serve` and look at the stories you touched in both themes. The preview approximates the desktop app, so judge collisions, clipping and legibility, not exact pixels.

## Things that stay out of the repository

- `claude-code.d.ts` is Anthropic's file. It is gitignored under `.claude-plugin/types/` and must never be committed or published.
- `docs/site/` is build output.

## Docs

`docs/stories.ts` lists every demo and the pane size it renders at. A story is a pure function of the stand-in element table, drawn with real kit imports through the `kit/*` path alias. `docs/build.ts` renders each story with `scripts/preview.ts` once per theme, then writes the pages. On the site's code tabs, `kit/` imports are rewritten to `./`, matching how a mod holds the files.
